<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\IndexMessageRequest;
use App\Http\Resources\MessageResource;
use App\Models\Admin;
use App\Models\Message;
use App\Services\ActivityLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class MessageController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLogService,
    ) {
    }
    public function index(IndexMessageRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $perPage = (int) ($validated['per_page'] ?? 10);
        $nglId = isset($validated['ngl_id']) ? (int) $validated['ngl_id'] : null;

        $paginator = Message::query()
            ->with(['ngl.owner', 'reports'])
            ->filterNgl($nglId)
            ->filterReportStatus($validated['report_status'] ?? null)
            ->searchTerm($validated['search'] ?? null)
            ->latestFirst()
            ->paginate($perPage);

        return response()->json([
            'message' => 'Daftar message berhasil diambil',
            'data' => MessageResource::collection($paginator->items())->resolve($request),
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
        $message = Message::query()
            ->with(['ngl.owner', 'reports'])
            ->find($id);

        if (!$message) {
            return response()->json([
                'message' => 'Message tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'message' => 'Detail message berhasil diambil',
            'data' => MessageResource::make($message)->asDetail()->resolve($request),
        ]);
    }

    public function review(Request $request, string $id): JsonResponse
    {
        $message = Message::query()
            ->with(['ngl.owner', 'reports'])
            ->find($id);

        if (!$message) {
            return response()->json([
                'message' => 'Message tidak ditemukan.',
            ], 404);
        }

        if ($message->reports->isEmpty()) {
            return response()->json([
                'message' => 'Pesan ini tidak memiliki laporan.',
            ], 422);
        }

        $adminId = Auth::guard('admin')->id();
        $reviewedAt = now();

        $message->reports()
            ->where('status', 'pending')
            ->update([
                'status' => 'reviewed',
                'reviewed_at' => $reviewedAt,
                'reviewed_by' => $adminId,
            ]);

        $message->load('reports');

        $admin = Auth::guard('admin')->user();
        if ($admin instanceof Admin) {
            $this->activityLogService->recordAdmin(
                $admin,
                'Tinjau Laporan Pesan',
                "Menandai laporan pada pesan #{$message->id} sebagai sudah ditinjau",
                "Message #{$message->id}",
                $request,
            );
        }

        return response()->json([
            'message' => 'Laporan pesan berhasil ditandai sudah ditinjau',
            'data' => MessageResource::make($message)->asDetail()->resolve($request),
        ]);
    }
}
