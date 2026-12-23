<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\IndexPremiumOrderRequest;
use App\Http\Requests\Admin\RejectPremiumOrderRequest;
use App\Http\Resources\PremiumOrderResource;
use App\Models\Admin;
use App\Models\PremiumOrder;
use App\Services\ActivityLogService;
use App\Services\MembershipService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class PremiumOrderController extends Controller
{
    public function __construct(
        private readonly MembershipService $membershipService,
        private readonly ActivityLogService $activityLogService,
    ) {
    }

    public function index(IndexPremiumOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $perPage = (int) ($validated['per_page'] ?? 10);
        $status = $validated['status'] ?? null;
        $planCode = $validated['plan_code'] ?? null;
        $search = isset($validated['search']) ? trim((string) $validated['search']) : '';

        $query = PremiumOrder::query()->with(['user', 'reviewer']);

        if ($status !== null && $status !== '') {
            $query->where('status', $status);
        }

        if ($planCode !== null && $planCode !== '') {
            $query->where('plan_code', $planCode);
        }

        if ($search !== '') {
            $escaped = str_replace(
                ['\\', '%', '_'],
                ['\\\\', '\\%', '\\_'],
                mb_strtolower($search),
            );
            $pattern = '%' . $escaped . '%';

            $query->where(function ($subQuery) use ($pattern): void {
                $subQuery
                    ->whereRaw("LOWER(order_code) LIKE ? ESCAPE '\\'", [$pattern])
                    ->orWhereHas('user', function ($userQuery) use ($pattern): void {
                        $userQuery
                            ->whereRaw("LOWER(COALESCE(username, name)) LIKE ? ESCAPE '\\'", [$pattern])
                            ->orWhereRaw("LOWER(email) LIKE ? ESCAPE '\\'", [$pattern]);
                    });
            });
        }

        $paginator = $query
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage);

        $items = collect($paginator->items())
            ->map(fn (PremiumOrder $order): array => PremiumOrderResource::make($order)->forAdmin()->resolve($request))
            ->values();

        return response()->json([
            'message' => 'Daftar order premium berhasil diambil.',
            'data' => $items,
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $order = PremiumOrder::query()
            ->with(['user', 'reviewer'])
            ->find($id);

        if (!$order) {
            return response()->json([
                'message' => 'Order premium tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'message' => 'Detail order premium berhasil diambil.',
            'data' => PremiumOrderResource::make($order)->forAdmin()->resolve($request),
        ]);
    }

    public function approve(Request $request, string $id): JsonResponse
    {
        /** @var Admin $admin */
        $admin = Auth::guard('admin')->user();

        try {
            $order = $this->membershipService->approveOrder((int) $id, $admin);
        } catch (NotFoundHttpException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], 404);
        } catch (ConflictHttpException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], 409);
        }

        $username = $order->user?->username ?? $order->user?->name ?? "user#{$order->user_id}";
        $this->activityLogService->recordAdmin(
            $admin,
            'Setujui Order Premium',
            "Menyetujui order {$order->order_code} ({$order->plan_code}) milik @{$username}",
            "PremiumOrder #{$order->id}",
            $request,
        );

        return response()->json([
            'message' => 'Order premium berhasil disetujui dan membership telah diaktifkan.',
            'data' => PremiumOrderResource::make($order)->forAdmin()->resolve($request),
        ]);
    }

    public function reject(RejectPremiumOrderRequest $request, string $id): JsonResponse
    {
        /** @var Admin $admin */
        $admin = Auth::guard('admin')->user();
        $reason = (string) $request->validated('rejection_reason');

        try {
            $order = $this->membershipService->rejectOrder((int) $id, $admin, $reason);
        } catch (NotFoundHttpException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], 404);
        } catch (ConflictHttpException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], 409);
        }

        $username = $order->user?->username ?? $order->user?->name ?? "user#{$order->user_id}";
        $this->activityLogService->recordAdmin(
            $admin,
            'Tolak Order Premium',
            "Menolak order {$order->order_code} ({$order->plan_code}) milik @{$username}: {$order->rejection_reason}",
            "PremiumOrder #{$order->id}",
            $request,
        );

        return response()->json([
            'message' => 'Order premium berhasil ditolak.',
            'data' => PremiumOrderResource::make($order)->forAdmin()->resolve($request),
        ]);
    }

    public function proof(string $id): StreamedResponse|JsonResponse
    {
        $order = PremiumOrder::query()->find($id);

        if (!$order || !$order->payment_proof) {
            return response()->json([
                'message' => 'Bukti pembayaran tidak ditemukan.',
            ], 404);
        }

        $disk = Storage::disk(MembershipService::PROOF_DISK);
        if (!$disk->exists($order->payment_proof)) {
            return response()->json([
                'message' => 'File bukti pembayaran tidak tersedia.',
            ], 404);
        }

        return $disk->response(
            $order->payment_proof,
            basename($order->payment_proof),
            ['Cache-Control' => 'private, max-age=0, must-revalidate'],
        );
    }
}
