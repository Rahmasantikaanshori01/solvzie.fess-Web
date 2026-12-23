<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\MembershipService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MembershipController extends Controller
{
    public function __construct(
        private readonly MembershipService $membershipService,
    ) {
    }

    public function plans(): JsonResponse
    {
        return response()->json([
            'message' => 'Daftar paket membership berhasil diambil.',
            'data' => $this->membershipService->getPlans(),
        ]);
    }

    public function show(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return response()->json([
            'message' => 'Status membership berhasil diambil.',
            'data' => $this->membershipService->getStatus($user),
        ]);
    }
}
