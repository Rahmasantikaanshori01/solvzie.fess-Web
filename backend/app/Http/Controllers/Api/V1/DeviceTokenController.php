<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\UserDeviceToken;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Laravel\Sanctum\PersonalAccessToken;

class DeviceTokenController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make(
            $request->all(),
            [
                'fcm_token' => ['required', 'string', 'min:10', 'max:512'],
                'platform' => ['sometimes', 'string', Rule::in(['android', 'ios', 'web'])],
                'device_name' => ['sometimes', 'nullable', 'string', 'max:100'],
            ],
            [
                'fcm_token.required' => 'Token perangkat wajib diisi.',
                'fcm_token.min' => 'Token perangkat tidak valid.',
                'fcm_token.max' => 'Token perangkat terlalu panjang.',
            ],
        );

        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        /** @var User $user */
        $user = $request->user();
        $validated = $validator->validated();
        $fcmToken = trim((string) $validated['fcm_token']);
        $tokenHash = hash('sha256', $fcmToken);
        $platform = mb_strtolower(trim((string) ($validated['platform'] ?? 'android')));
        $deviceName = isset($validated['device_name']) && trim((string) $validated['device_name']) !== ''
            ? trim((string) $validated['device_name'])
            : null;

        $currentAccessToken = $user->currentAccessToken();
        $accessTokenId = $currentAccessToken instanceof PersonalAccessToken
            ? $currentAccessToken->id
            : null;

        // Jika token perangkat ini sebelumnya dipakai akun lain di HP yang sama,
        // alihkan kepemilikannya ke akun yang baru login agar notifikasi tidak salah sasaran.
        $deviceToken = UserDeviceToken::query()->updateOrCreate(
            ['token_hash' => $tokenHash],
            [
                'user_id' => $user->id,
                'fcm_token' => $fcmToken,
                'platform' => $platform,
                'device_name' => $deviceName,
                'personal_access_token_id' => $accessTokenId,
                'is_active' => true,
                'last_used_at' => now(),
            ],
        );

        return response()->json([
            'message' => 'Token perangkat berhasil didaftarkan.',
            'data' => [
                'id' => $deviceToken->id,
                'platform' => $deviceToken->platform,
                'is_active' => $deviceToken->is_active,
            ],
        ]);
    }

    public function destroy(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'fcm_token' => ['sometimes', 'nullable', 'string', 'max:512'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        /** @var User $user */
        $user = $request->user();
        $rawToken = $request->input('fcm_token');
        $fcmToken = is_string($rawToken) ? trim($rawToken) : '';

        $currentAccessToken = $user->currentAccessToken();
        $accessTokenId = $currentAccessToken instanceof PersonalAccessToken
            ? $currentAccessToken->id
            : null;

        $query = UserDeviceToken::query()
            ->where('user_id', $user->id)
            ->where('is_active', true);

        if ($fcmToken !== '') {
            $query->where('token_hash', hash('sha256', $fcmToken));
        } elseif ($accessTokenId !== null) {
            $query->where('personal_access_token_id', $accessTokenId);
        } else {
            return response()->json([
                'message' => 'Token perangkat tidak ditemukan pada permintaan ini.',
            ], 422);
        }

        $deactivated = $query->update(['is_active' => false]);

        return response()->json([
            'message' => 'Token perangkat berhasil dinonaktifkan.',
            'data' => [
                'deactivated_count' => $deactivated,
            ],
        ]);
    }
}

