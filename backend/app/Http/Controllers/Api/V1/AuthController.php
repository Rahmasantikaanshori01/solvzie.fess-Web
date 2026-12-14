<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\UserProfileResource;
use App\Models\User;
use App\Models\UserDeviceToken;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Validator;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $validator = Validator::make(
            $request->all(),
            [
                'username' => ['required', 'string', 'min:3', 'max:32', 'regex:/^[a-zA-Z0-9._-]+$/'],
                'email' => ['required', 'string', 'email:rfc', 'max:255'],
                'password' => ['required', 'string', 'min:6', 'confirmed'],
                'device_name' => ['sometimes', 'nullable', 'string', 'max:100'],
            ],
            [
                'username.required' => 'Username wajib diisi.',
                'username.min' => 'Username minimal 3 karakter.',
                'username.max' => 'Username maksimal 32 karakter.',
                'username.regex' => 'Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.',
                'email.required' => 'Email wajib diisi.',
                'email.email' => 'Masukkan email yang valid.',
                'password.required' => 'Password wajib diisi.',
                'password.min' => 'Password minimal 6 karakter.',
                'password.confirmed' => 'Konfirmasi password belum sama.',
            ],
        );

        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();
        $username = trim((string) $validated['username']);
        $email = mb_strtolower(trim((string) $validated['email']));

        if (User::query()->whereRaw('LOWER(username) = ?', [mb_strtolower($username)])->exists()) {
            return response()->json([
                'message' => 'Username sudah dipakai.',
                'errors' => ['username' => ['Username sudah dipakai.']],
            ], 422);
        }

        if (User::query()->whereRaw('LOWER(email) = ?', [$email])->exists()) {
            return response()->json([
                'message' => 'Email sudah terdaftar.',
                'errors' => ['email' => ['Email sudah terdaftar.']],
            ], 422);
        }

        $deviceName = trim((string) ($validated['device_name'] ?? 'mobile-app'));
        if ($deviceName === '') {
            $deviceName = 'mobile-app';
        }

        [$user, $token] = DB::transaction(function () use ($username, $email, $validated, $deviceName): array {
            $user = User::create([
                'name' => $username,
                'username' => $username,
                'email' => $email,
                'password' => (string) $validated['password'],
                'status' => 'active',
                'notify_new_message' => true,
                'last_active_at' => now(),
            ]);

            $token = $user->createToken($deviceName)->plainTextToken;

            return [$user, $token];
        });

        return response()->json([
            'message' => 'Akun berhasil dibuat.',
            'data' => [
                'token' => $token,
                'token_type' => 'Bearer',
                'user' => UserProfileResource::make($user)->resolve($request),
            ],
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $validator = Validator::make(
            $request->all(),
            [
                'username' => ['required', 'string'],
                'password' => ['required', 'string'],
                'device_name' => ['sometimes', 'nullable', 'string', 'max:100'],
            ],
            [
                'username.required' => 'Username wajib diisi.',
                'password.required' => 'Password wajib diisi.',
            ],
        );

        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();
        $identifier = mb_strtolower(trim((string) $validated['username']));
        $password = (string) $validated['password'];

        $user = User::query()
            ->where(function ($query) use ($identifier): void {
                $query->whereRaw('LOWER(username) = ?', [$identifier]);
                if (str_contains($identifier, '@')) {
                    $query->orWhereRaw('LOWER(email) = ?', [$identifier]);
                }
            })
            ->first();

        if (!$user || !Hash::check($password, $user->password)) {
            return response()->json([
                'message' => 'Username atau password salah.',
                'errors' => ['username' => ['Username atau password salah.']],
            ], 422);
        }

        if (($user->status ?? 'active') !== 'active') {
            return response()->json([
                'message' => 'Akun kamu sedang dinonaktifkan oleh admin.',
            ], 403);
        }

        $deviceName = trim((string) ($validated['device_name'] ?? 'mobile-app'));
        if ($deviceName === '') {
            $deviceName = 'mobile-app';
        }

        // Multi-device shared account: issue a new token for this device without revoking other devices.
        $token = $user->createToken($deviceName)->plainTextToken;
        $user->forceFill(['last_active_at' => now()])->saveQuietly();

        return response()->json([
            'message' => 'Login berhasil.',
            'data' => [
                'token' => $token,
                'token_type' => 'Bearer',
                'user' => UserProfileResource::make($user)->resolve($request),
            ],
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return response()->json([
            'message' => 'Data akun berhasil diambil.',
            'data' => UserProfileResource::make($user)->resolve($request),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        /** @var User|null $user */
        $user = $request->user();
        $currentToken = $user?->currentAccessToken();

        // Only revoke the token used by this specific device so other devices stay signed in.
        if ($currentToken instanceof PersonalAccessToken) {
            UserDeviceToken::query()
                ->where('user_id', $user->id)
                ->where('personal_access_token_id', $currentToken->id)
                ->update(['is_active' => false]);

            $currentToken->delete();
        }

        $rawFcmToken = $request->input('fcm_token');
        if ($user && is_string($rawFcmToken) && trim($rawFcmToken) !== '') {
            UserDeviceToken::query()
                ->where('user_id', $user->id)
                ->where('token_hash', hash('sha256', trim($rawFcmToken)))
                ->update(['is_active' => false]);
        }

        return response()->json([
            'message' => 'Logout berhasil.',
        ]);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $validator = Validator::make(
            $request->all(),
            [
                'email' => ['required', 'string', 'email:rfc'],
            ],
            [
                'email.required' => 'Email wajib diisi.',
                'email.email' => 'Masukkan email yang valid.',
            ],
        );

        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $email = mb_strtolower(trim((string) $validator->validated()['email']));
        $user = User::query()->whereRaw('LOWER(email) = ?', [$email])->first();

        if ($user && ($user->status ?? 'active') === 'active') {
            Password::broker()->createToken($user);
        }

        // Generic response avoids account enumeration.
        return response()->json([
            'message' => 'Kalau email ini terdaftar, kami sudah menyiapkan tautan reset ke kotak masukmu.',
        ]);
    }
}
