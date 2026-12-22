<?php
namespace App\Http\Controllers\Api\V1;
use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\UserProfileResource;
use App\Models\User;
use Cloudinary\Cloudinary;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Throwable;
class ProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        return response()->json([
            'message' => 'Profil berhasil diambil.',
            'data' => UserProfileResource::make($user)->resolve($request),
        ]);
    }
    public function checkAvailability(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $username = $request->query('username');
        $email = $request->query('email');
        $usernameAvailable = true;
        if (is_string($username) && trim($username) !== '') {
            $usernameAvailable = !User::query()
                ->where('id', '!=', $user->id)
                ->whereRaw('LOWER(username) = ?', [mb_strtolower(trim($username))])
                ->exists();
        }
        $emailAvailable = true;
        if (is_string($email) && trim($email) !== '') {
            $emailAvailable = !User::query()
                ->where('id', '!=', $user->id)
                ->whereRaw('LOWER(email) = ?', [mb_strtolower(trim($email))])
                ->exists();
        }
        return response()->json([
            'data' => [
                'username_available' => $usernameAvailable,
                'email_available' => $emailAvailable,
            ],
        ]);
    }
    public function update(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $validator = Validator::make(
            $request->all(),
            [
                'username' => ['required', 'string', 'min:3', 'max:32', 'regex:/^[a-zA-Z0-9._-]+$/'],
                'email' => ['required', 'string', 'email:rfc', 'max:255'],
                'bio' => ['sometimes', 'nullable', 'string', 'max:255'],
            ],
            [
                'username.required' => 'Username wajib diisi.',
                'username.min' => 'Minimal 3 karakter, ya.',
                'username.max' => 'Username maksimal 32 karakter.',
                'username.regex' => 'Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.',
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
        $validated = $validator->validated();
        $newUsername = trim((string) $validated['username']);
        $newEmail = mb_strtolower(trim((string) $validated['email']));
        $usernameTaken = User::query()
            ->where('id', '!=', $user->id)
            ->whereRaw('LOWER(username) = ?', [mb_strtolower($newUsername)])
            ->exists();
        if ($usernameTaken) {
            return response()->json([
                'message' => 'Username sudah dipakai',
                'errors' => ['username' => ['Username sudah dipakai']],
            ], 422);
        }
        $emailTaken = User::query()
            ->where('id', '!=', $user->id)
            ->whereRaw('LOWER(email) = ?', [$newEmail])
            ->exists();
        if ($emailTaken) {
            return response()->json([
                'message' => 'Email sudah dipakai',
                'errors' => ['email' => ['Email sudah dipakai']],
            ], 422);
        }
        $oldUsername = $user->username;
        $user->username = $newUsername;
        if ($user->name === '' || $user->name === $oldUsername) {
            $user->name = $newUsername;
        }
        $user->email = $newEmail;
        if (array_key_exists('bio', $validated)) {
            $user->bio = $validated['bio'] !== null
                ? trim((string) $validated['bio'])
                : null;
        }
        $user->save();
        return response()->json([
            'message' => 'Profil diperbarui',
            'data' => UserProfileResource::make($user)->resolve($request),
        ]);
    }
    public function uploadAvatar(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $validator = Validator::make(
            $request->all(),
            [
                'avatar' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            ],
            [
                'avatar.required' => 'File foto profil wajib dipilih.',
                'avatar.image' => 'File harus berupa gambar yang valid.',
                'avatar.mimes' => 'Format foto harus JPG, PNG, atau WEBP.',
                'avatar.max' => 'Ukuran foto maksimal 5 MB.',
            ],
        );
        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }
        $cloudName = config('cloudinary.cloud_name');
        $apiKey = config('cloudinary.api_key');
        $apiSecret = config('cloudinary.api_secret');
        if (!$cloudName || !$apiKey || !$apiSecret) {
            return response()->json([
                'message' => 'Konfigurasi penyimpanan foto belum tersedia.',
            ], 503);
        }
        $file = $request->file('avatar');
        try {
            $cloudinary = new Cloudinary([
                'cloud' => [
                    'cloud_name' => $cloudName,
                    'api_key' => $apiKey,
                    'api_secret' => $apiSecret,
                ],
            ]);
            $uploadResult = $cloudinary->uploadApi()->upload(
                $file->getRealPath(),
                [
                    'folder' => 'solvzie/avatars',
                    'public_id' => 'user_' . $user->id . '_' . now()->timestamp . '_' . bin2hex(random_bytes(4)),
                    'overwrite' => false,
                    'resource_type' => 'image',
                ],
            );
            $newAvatarUrl = $uploadResult['secure_url'] ?? null;
            $newPublicId = $uploadResult['public_id'] ?? null;
            if (!$newAvatarUrl || !$newPublicId) {
                return response()->json([
                    'message' => 'Cloudinary tidak memberikan alamat foto yang valid.',
                ], 502);
            }
        } catch (Throwable $exception) {
            report($exception);
            return response()->json([
                'message' => 'Upload foto profil gagal. Silakan coba lagi.',
            ], 502);
        }
        $oldPublicId = $user->avatar_public_id;
        $oldAvatarPath = $user->avatar_path;
        try {
            $user->avatar_url = $newAvatarUrl;
            $user->avatar_public_id = $newPublicId;
            $user->avatar_path = null;
            $user->save();
        } catch (Throwable $exception) {
            report($exception);
            try {
                $cloudinary->uploadApi()->destroy($newPublicId);
            } catch (Throwable $cleanupException) {
                report($cleanupException);
            }
            return response()->json([
                'message' => 'Foto berhasil diunggah, tetapi gagal disimpan ke profil.',
            ], 500);
        }
        if ($oldPublicId) {
            try {
                $cloudinary->uploadApi()->destroy($oldPublicId);
            } catch (Throwable $exception) {
                report($exception);
            }
        }
        if ($oldAvatarPath) {
            Storage::disk('public')->delete($oldAvatarPath);
        }
        return response()->json([
            'message' => 'Foto profil diperbarui',
            'data' => UserProfileResource::make($user)->resolve($request),
        ]);
    }
    public function deleteAvatar(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $oldPublicId = $user->avatar_public_id;
        $oldAvatarPath = $user->avatar_path;
        $user->avatar_url = null;
        $user->avatar_public_id = null;
        $user->avatar_path = null;
        try {
            $user->save();
        } catch (Throwable $exception) {
            report($exception);
            return response()->json([
                'message' => 'Foto profil gagal dihapus dari database.',
            ], 500);
        }
        if ($oldPublicId && config('cloudinary.cloud_name') && config('cloudinary.api_key') && config('cloudinary.api_secret')) {
            try {
                $cloudinary = new Cloudinary([
                    'cloud' => [
                        'cloud_name' => config('cloudinary.cloud_name'),
                        'api_key' => config('cloudinary.api_key'),
                        'api_secret' => config('cloudinary.api_secret'),
                    ],
                ]);
                $cloudinary->uploadApi()->destroy($oldPublicId);
            } catch (Throwable $exception) {
                report($exception);
            }
        }
        if ($oldAvatarPath) {
            Storage::disk('public')->delete($oldAvatarPath);
        }
        return response()->json([
            'message' => 'Foto profil dihapus',
            'data' => UserProfileResource::make($user)->resolve($request),
        ]);
    }
    public function verifyPassword(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $validator = Validator::make($request->all(), [
            'password' => ['required', 'string'],
        ]);
        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first(),
                'data' => ['valid' => false],
            ], 422);
        }
        $valid = Hash::check((string) $validator->validated()['password'], $user->password);
        return response()->json([
            'data' => ['valid' => $valid],
        ]);
    }
    public function updatePassword(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $rules = [
            'old_password' => ['required', 'string'],
            'new_password' => ['required', 'string', 'min:6'],
        ];
        if ($request->has('new_password_confirmation')) {
            $rules['new_password'][] = 'confirmed';
        }
        $validator = Validator::make(
            $request->all(),
            $rules,
            [
                'old_password.required' => 'Password lama wajib diisi.',
                'new_password.required' => 'Password baru wajib diisi.',
                'new_password.min' => 'Password minimal 6 karakter.',
                'new_password.confirmed' => 'Konfirmasi password baru belum sama.',
            ],
        );
        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }
        $validated = $validator->validated();
        $oldPassword = (string) $validated['old_password'];
        $newPassword = (string) $validated['new_password'];
        if (!Hash::check($oldPassword, $user->password)) {
            return response()->json([
                'message' => 'Password lama salah',
                'errors' => ['old_password' => ['Password lama salah']],
            ], 422);
        }
        if (Hash::check($newPassword, $user->password)) {
            return response()->json([
                'message' => 'Password baru harus beda dari yang lama',
                'errors' => ['new_password' => ['Password baru harus beda dari yang lama']],
            ], 422);
        }
        $user->password = $newPassword;
        $user->save();
        return response()->json([
            'message' => 'Password berhasil diubah',
        ]);
    }
    public function notifications(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        return response()->json([
            'data' => [
                'notify_new_message' => (bool) ($user->notify_new_message ?? true),
            ],
        ]);
    }
    public function updateNotifications(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $validator = Validator::make($request->all(), [
            'notify_new_message' => ['required', 'boolean'],
        ]);
        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }
        $enabled = (bool) $validator->validated()['notify_new_message'];
        $user->notify_new_message = $enabled;
        $user->save();
        return response()->json([
            'message' => $enabled ? 'Notifikasi aktif' : 'Notifikasi dimatikan',
            'data' => [
                'notify_new_message' => $enabled,
            ],
        ]);
    }
}
