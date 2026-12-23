<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\StorePremiumOrderRequest;
use App\Http\Resources\PremiumOrderResource;
use App\Models\PremiumOrder;
use App\Models\User;
use App\Services\MembershipService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PremiumOrderController extends Controller
{
    public function __construct(
        private readonly MembershipService $membershipService,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $perPage = min(50, max(1, (int) $request->query('per_page', 15)));

        $paginator = PremiumOrder::query()
            ->where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage);

        return response()->json([
            'message' => 'Riwayat order premium berhasil diambil.',
            'data' => PremiumOrderResource::collection($paginator->items())->resolve($request),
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
        /** @var User $user */
        $user = $request->user();

        $order = PremiumOrder::query()
            ->where('user_id', $user->id)
            ->find($id);

        if (!$order) {
            return response()->json([
                'message' => 'Order premium tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'message' => 'Detail order premium berhasil diambil.',
            'data' => PremiumOrderResource::make($order)->resolve($request),
        ]);
    }

    public function store(StorePremiumOrderRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $validated = $request->validated();

        $order = $this->membershipService->createOrder(
            $user,
            (string) $validated['plan_code'],
            (string) $validated['payment_method'],
            $request->file('payment_proof'),
        );

        return response()->json([
            'message' => 'Order premium berhasil dibuat dan menunggu verifikasi admin.',
            'data' => PremiumOrderResource::make($order)->resolve($request),
        ], 201);
    }

    public function proof(Request $request, string $id): StreamedResponse|JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $order = PremiumOrder::query()
            ->where('user_id', $user->id)
            ->find($id);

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
