<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\IndexNglRequest;
use App\Http\Requests\Admin\UpdateNglStatusRequest;
use App\Http\Resources\NglResource;
use App\Models\Ngl;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NglController extends Controller
{
    public function index(IndexNglRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $perPage = (int) ($validated['per_page'] ?? 10);

        $paginator = Ngl::query()
            ->with('owner')
            ->filterType($validated['type'] ?? null)
            ->filterStatus($validated['status'] ?? null)
            ->searchTerm($validated['search'] ?? null)
            ->latestFirst()
            ->paginate($perPage);

        return response()->json([
            'message' => 'Daftar NGL berhasil diambil',
            'data' => NglResource::collection($paginator->items())->resolve($request),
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
        $ngl = Ngl::query()->with('owner')->find($id);

        if (!$ngl) {
            return response()->json([
                'message' => 'NGL tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'message' => 'Detail NGL berhasil diambil',
            'data' => NglResource::make($ngl)->asDetail()->resolve($request),
        ]);
    }

    public function updateStatus(UpdateNglStatusRequest $request, string $id): JsonResponse
    {
        $ngl = Ngl::query()->with('owner')->find($id);

        if (!$ngl) {
            return response()->json([
                'message' => 'NGL tidak ditemukan.',
            ], 404);
        }

        $ngl->status = $request->validated('status');
        $ngl->save();

        return response()->json([
            'message' => 'Status NGL berhasil diperbarui',
            'data' => NglResource::make($ngl)->resolve($request),
        ]);
    }
}
