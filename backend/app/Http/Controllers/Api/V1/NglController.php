<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\UserNglResource;
use App\Models\Ngl;
use App\Models\User;
use App\Models\UserActivity;
use App\Services\MembershipService;
use Cloudinary\Cloudinary;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Throwable;

class NglController extends Controller
{
    private const RESERVED_SLUGS = [
        'solvzie',
        'admin',
        'api',
        'login',
        'register',
        'angkatan',
    ];

    public function __construct(
        private readonly MembershipService $membershipService,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $ngls = $user->ngls()
            ->withCount([
                'messages',
                'messages as new_messages_count' => fn ($query) => $query
                    ->where('is_read', false)
                    ->where('is_archived', false),
            ])
            ->latestFirst()
            ->get();

        return response()->json([
            'message' => 'Daftar NGL berhasil diambil.',
            'data' => UserNglResource::collection($ngls)->resolve($request),
        ]);
    }

    public function checkSlug(Request $request): JsonResponse
    {
        $rawSlug = (string) $request->query('slug', '');
        $slug = mb_strtolower(trim($rawSlug));
        $excludeId = $request->query('exclude_id');

        if ($slug === '' || !preg_match('/^[a-z0-9._-]{3,24}$/', $slug)) {
            return response()->json([
                'data' => [
                    'slug' => $slug,
                    'available' => false,
                    'reason' => 'Format link tidak valid (3-24 karakter).',
                ],
            ]);
        }

        if ($this->isSlugReservedOrTaken(
            $slug,
            $excludeId !== null ? (int) $excludeId : null
        )) {
            return response()->json([
                'data' => [
                    'slug' => $slug,
                    'available' => false,
                    'reason' => 'Link sudah dipakai',
                ],
            ]);
        }

        return response()->json([
            'data' => [
                'slug' => $slug,
                'available' => true,
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $input = $request->all();

        if (!isset($input['title']) && isset($input['name'])) {
            $input['title'] = $input['name'];
        }

        if (isset($input['type']) && is_string($input['type'])) {
            $input['type'] = mb_strtolower(trim($input['type']));
        }

        if (isset($input['slug']) && is_string($input['slug'])) {
            $input['slug'] = mb_strtolower(trim($input['slug']));
        }

        $validator = Validator::make(
            $input,
            [
                'title' => ['required', 'string', 'min:1', 'max:120'],
                'slug' => ['required', 'string', 'regex:/^[a-z0-9._-]{3,24}$/'],
                'type' => ['sometimes', 'string', Rule::in(['menfess', 'songfess'])],
                'description' => ['sometimes', 'nullable', 'string', 'max:500'],
                'background_type' => ['sometimes', 'string', Rule::in(['gradient', 'photo', 'pattern'])],
                'gradient_key' => ['sometimes', 'string', Rule::in(['candySunset', 'purplePop', 'mintySky'])],
                'pattern_template' => ['sometimes', 'nullable', 'string', 'max:40'],
                'bubble_position' => ['sometimes', 'string', Rule::in(['atas', 'tengah', 'bawah'])],
                'design_image' => ['sometimes', 'nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            ],
            [
                'title.required' => 'Nama NGL wajib diisi.',
                'slug.required' => 'Link NGL wajib diisi.',
                'slug.regex' => 'Format link tidak valid (3-24 karakter).',
                'background_type.in' => 'Tipe background yang dipilih tidak valid.',
                'design_image.image' => 'File desain harus berupa gambar.',
                'design_image.mimes' => 'Format gambar desain harus JPG, PNG, atau WEBP.',
                'design_image.max' => 'Ukuran gambar maksimal 5 MB.',
            ],
        );

        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();
        $slug = (string) $validated['slug'];

        if ($this->isSlugReservedOrTaken($slug)) {
            return response()->json([
                'message' => 'Link sudah dipakai',
                'errors' => ['slug' => ['Link sudah dipakai']],
            ], 422);
        }

        $backgroundType = (string) ($validated['background_type'] ?? 'gradient');
        $patternTemplate = null;

        if ($backgroundType === 'pattern') {
            $resolvedPattern = $this->validateAndAuthorizePatternTemplate(
                $user,
                $validated['pattern_template'] ?? null,
            );
            if ($resolvedPattern instanceof JsonResponse) {
                return $resolvedPattern;
            }
            $patternTemplate = $resolvedPattern;
        }

        $imageUrl = null;
        $imagePublicId = null;

        if ($backgroundType !== 'pattern' && $request->hasFile('design_image')) {
            try {
                $uploaded = $this->uploadDesignImage(
                    $request->file('design_image')
                );

                $imageUrl = $uploaded['url'];
                $imagePublicId = $uploaded['public_id'];
                $backgroundType = 'photo';
            } catch (Throwable $exception) {
                report($exception);

                return response()->json([
                    'message' => 'Gagal mengunggah gambar desain ke Cloudinary.',
                ], 502);
            }
        } elseif ($backgroundType === 'photo') {
            return response()->json([
                'message' => 'Gambar template wajib diunggah jika memilih tipe foto.',
                'errors' => [
                    'design_image' => ['Gambar template wajib diunggah.'],
                ],
            ], 422);
        }

        try {
            $ngl = DB::transaction(function () use (
                $user,
                $validated,
                $slug,
                $backgroundType,
                $patternTemplate,
                $imageUrl,
                $imagePublicId
            ): Ngl {
                $ngl = Ngl::create([
                    'user_id' => $user->id,
                    'title' => trim((string) $validated['title']),
                    'type' => (string) ($validated['type'] ?? 'menfess'),
                    'status' => 'active',
                    'description' => isset($validated['description'])
                        ? trim((string) $validated['description'])
                        : null,
                    'slug' => $slug,
                    'background_type' => $backgroundType,
                    'gradient_key' => (string) ($validated['gradient_key'] ?? 'candySunset'),
                    'pattern_template' => $backgroundType === 'pattern' ? $patternTemplate : null,
                    'design_image_path' => null,
                    'design_image_url' => $imageUrl,
                    'design_image_public_id' => $imagePublicId,
                    'bubble_position' => (string) ($validated['bubble_position'] ?? 'tengah'),
                ]);

                UserActivity::create([
                    'user_id' => $user->id,
                    'ngl_id' => $ngl->id,
                    'kind' => 'linkCreated',
                    'title' => 'Link NGL dibuat',
                    'subtitle' => $ngl->title,
                ]);

                return $ngl;
            });
        } catch (Throwable $exception) {
            if ($imagePublicId) {
                $this->deleteCloudinaryImage($imagePublicId);
            }

            report($exception);

            return response()->json([
                'message' => 'Gagal menyimpan data NGL.',
            ], 500);
        }

        $ngl->loadCount([
            'messages',
            'messages as new_messages_count' => fn ($q) => $q
                ->where('is_read', false)
                ->where('is_archived', false),
        ]);

        return response()->json([
            'message' => 'NGL berhasil dibuat.',
            'data' => UserNglResource::make($ngl)->resolve($request),
        ], 201);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $ngl = $this->findOwnedNgl($request->user(), $id);

        if (!$ngl) {
            return response()->json([
                'message' => 'NGL tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'message' => 'Detail NGL berhasil diambil.',
            'data' => UserNglResource::make($ngl)->resolve($request),
        ]);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $ngl = $this->findOwnedNgl($request->user(), $id);

        if (!$ngl) {
            return response()->json([
                'message' => 'NGL tidak ditemukan.',
            ], 404);
        }

        $input = $request->all();

        if (!isset($input['title']) && isset($input['name'])) {
            $input['title'] = $input['name'];
        }

        if (isset($input['type']) && is_string($input['type'])) {
            $input['type'] = mb_strtolower(trim($input['type']));
        }

        if (isset($input['slug']) && is_string($input['slug'])) {
            $input['slug'] = mb_strtolower(trim($input['slug']));
        }

        $validator = Validator::make(
            $input,
            [
                'title' => ['sometimes', 'required', 'string', 'min:1', 'max:120'],
                'slug' => ['sometimes', 'required', 'string', 'regex:/^[a-z0-9._-]{3,24}$/'],
                'type' => ['sometimes', 'string', Rule::in(['menfess', 'songfess'])],
                'description' => ['sometimes', 'nullable', 'string', 'max:500'],
            ],
            [
                'title.required' => 'Nama NGL wajib diisi.',
                'slug.required' => 'Link NGL wajib diisi.',
                'slug.regex' => 'Format link tidak valid (3-24 karakter).',
            ],
        );

        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        if (isset($validated['slug'])) {
            $newSlug = (string) $validated['slug'];

            if ($this->isSlugReservedOrTaken($newSlug, (int) $ngl->id)) {
                return response()->json([
                    'message' => 'Link sudah dipakai',
                    'errors' => ['slug' => ['Link sudah dipakai']],
                ], 422);
            }

            $ngl->slug = $newSlug;
        }

        if (isset($validated['title'])) {
            $ngl->title = trim((string) $validated['title']);
        }

        if (isset($validated['type'])) {
            $ngl->type = (string) $validated['type'];
        }

        if (array_key_exists('description', $validated)) {
            $ngl->description = $validated['description'] !== null
                ? trim((string) $validated['description'])
                : null;
        }

        $ngl->save();

        return response()->json([
            'message' => 'Link diperbarui',
            'data' => UserNglResource::make($ngl)->resolve($request),
        ]);
    }

    public function updateDesign(Request $request, string $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $ngl = $this->findOwnedNgl($user, $id);

        if (!$ngl) {
            return response()->json([
                'message' => 'NGL tidak ditemukan.',
            ], 404);
        }

        $validator = Validator::make(
            $request->all(),
            [
                'background_type' => ['required', 'string', Rule::in(['gradient', 'photo', 'pattern'])],
                'gradient_key' => ['sometimes', 'string', Rule::in(['candySunset', 'purplePop', 'mintySky'])],
                'pattern_template' => ['sometimes', 'nullable', 'string', 'max:40'],
                'bubble_position' => ['sometimes', 'string', Rule::in(['atas', 'tengah', 'bawah'])],
                'design_image' => ['sometimes', 'nullable', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            ],
            [
                'background_type.required' => 'Tipe background wajib diisi.',
                'background_type.in' => 'Tipe background yang dipilih tidak valid.',
                'design_image.image' => 'File desain harus berupa gambar.',
                'design_image.mimes' => 'Format gambar desain harus JPG, PNG, atau WEBP.',
                'design_image.max' => 'Ukuran gambar maksimal 5 MB.',
            ],
        );

        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();
        $bgType = (string) $validated['background_type'];

        $patternTemplate = null;
        if ($bgType === 'pattern') {
            $resolvedPattern = $this->validateAndAuthorizePatternTemplate(
                $user,
                $validated['pattern_template'] ?? null,
            );
            if ($resolvedPattern instanceof JsonResponse) {
                return $resolvedPattern;
            }
            $patternTemplate = $resolvedPattern;
        }

        if (isset($validated['gradient_key'])) {
            $ngl->gradient_key = (string) $validated['gradient_key'];
        }

        if (isset($validated['bubble_position'])) {
            $ngl->bubble_position = (string) $validated['bubble_position'];
        }

        $oldPublicId = $ngl->design_image_public_id;
        $oldLocalPath = $ngl->design_image_path;

        if ($bgType === 'gradient' || $bgType === 'pattern') {
            $ngl->background_type = $bgType;
            $ngl->pattern_template = $bgType === 'pattern' ? $patternTemplate : null;
            $ngl->design_image_path = null;
            $ngl->design_image_url = null;
            $ngl->design_image_public_id = null;

            try {
                $ngl->save();
            } catch (Throwable $exception) {
                report($exception);

                return response()->json([
                    'message' => 'Gagal memperbarui desain NGL.',
                ], 500);
            }

            if ($oldPublicId) {
                $this->deleteCloudinaryImage($oldPublicId);
            }

            if ($oldLocalPath) {
                Storage::disk('public')->delete($oldLocalPath);
            }
        } else {
            $ngl->pattern_template = null;
            if ($request->hasFile('design_image')) {
                try {
                    $uploaded = $this->uploadDesignImage(
                        $request->file('design_image')
                    );
                } catch (Throwable $exception) {
                    report($exception);

                    return response()->json([
                        'message' => 'Gagal mengunggah gambar desain ke Cloudinary.',
                    ], 502);
                }

                $ngl->background_type = 'photo';
                $ngl->design_image_path = null;
                $ngl->design_image_url = $uploaded['url'];
                $ngl->design_image_public_id = $uploaded['public_id'];

                try {
                    $ngl->save();
                } catch (Throwable $exception) {
                    $this->deleteCloudinaryImage($uploaded['public_id']);
                    report($exception);

                    return response()->json([
                        'message' => 'Gagal menyimpan perubahan desain NGL.',
                    ], 500);
                }

                if (
                    $oldPublicId &&
                    $oldPublicId !== $uploaded['public_id']
                ) {
                    $this->deleteCloudinaryImage($oldPublicId);
                }

                if ($oldLocalPath) {
                    Storage::disk('public')->delete($oldLocalPath);
                }
            } else {
                if (!$ngl->design_image_url && !$ngl->design_image_path) {
                    return response()->json([
                        'message' => 'Gambar template wajib diunggah jika memilih tipe foto.',
                        'errors' => [
                            'design_image' => ['Gambar template wajib diunggah.'],
                        ],
                    ], 422);
                }

                $ngl->background_type = 'photo';

                try {
                    $ngl->save();
                } catch (Throwable $exception) {
                    report($exception);

                    return response()->json([
                        'message' => 'Gagal memperbarui desain NGL.',
                    ], 500);
                }
            }
        }

        return response()->json([
            'message' => 'Desain diperbarui',
            'data' => UserNglResource::make($ngl)->resolve($request),
        ]);
    }

    public function toggleStatus(Request $request, string $id): JsonResponse
    {
        $ngl = $this->findOwnedNgl($request->user(), $id);

        if (!$ngl) {
            return response()->json([
                'message' => 'NGL tidak ditemukan.',
            ], 404);
        }

        if ($request->has('active')) {
            $ngl->status = $request->boolean('active') ? 'active' : 'inactive';
        } elseif (
            $request->has('status') &&
            in_array($request->input('status'), ['active', 'inactive'], true)
        ) {
            $ngl->status = (string) $request->input('status');
        } else {
            $ngl->status = $ngl->status === 'active' ? 'inactive' : 'active';
        }

        $ngl->save();

        return response()->json([
            'message' => $ngl->status === 'active'
                ? 'NGL diaktifkan.'
                : 'NGL dinonaktifkan.',
            'data' => UserNglResource::make($ngl)->resolve($request),
        ]);
    }

    public function recordShare(Request $request, string $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        $ngl = $this->findOwnedNgl($user, $id);

        if (!$ngl) {
            return response()->json([
                'message' => 'NGL tidak ditemukan.',
            ], 404);
        }

        UserActivity::create([
            'user_id' => $user->id,
            'ngl_id' => $ngl->id,
            'kind' => 'linkShared',
            'title' => 'Link dibagikan',
            'subtitle' => $ngl->title,
        ]);

        return response()->json([
            'message' => 'Aktivitas berbagi link dicatat.',
        ]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $ngl = $this->findOwnedNgl($request->user(), $id);

        if (!$ngl) {
            return response()->json([
                'message' => 'NGL tidak ditemukan.',
            ], 404);
        }

        // Soft delete preserves the NGL row and existing messages.
        DB::transaction(function () use ($ngl): void {
            $ngl->status = 'inactive';
            $ngl->save();
            $ngl->delete();
        });

        return response()->json([
            'message' => 'NGL berhasil dihapus. Riwayat pesan tetap tersimpan.',
        ]);
    }

    private function uploadDesignImage(UploadedFile $file): array
    {
        $cloudinary = $this->cloudinaryClient();

        $result = $cloudinary->uploadApi()->upload(
            $file->getRealPath(),
            [
                'folder' => 'solvzie/ngl-designs',
                'public_id' => 'ngl_' . now()->timestamp . '_' . bin2hex(random_bytes(4)),
                'overwrite' => false,
                'resource_type' => 'image',
            ],
        );

        $url = $result['secure_url'] ?? null;
        $publicId = $result['public_id'] ?? null;

        if (!$url || !$publicId) {
            throw new \RuntimeException(
                'Cloudinary tidak memberikan URL gambar yang valid.'
            );
        }

        return [
            'url' => $url,
            'public_id' => $publicId,
        ];
    }

    private function deleteCloudinaryImage(?string $publicId): void
    {
        if (!$publicId) {
            return;
        }

        try {
            $cloudinary = $this->cloudinaryClient();
            $cloudinary->uploadApi()->destroy($publicId);
        } catch (Throwable $exception) {
            report($exception);
        }
    }

    private function cloudinaryClient(): Cloudinary
    {
        $cloudName = config('cloudinary.cloud_name');
        $apiKey = config('cloudinary.api_key');
        $apiSecret = config('cloudinary.api_secret');

        if (!$cloudName || !$apiKey || !$apiSecret) {
            throw new \RuntimeException(
                'Konfigurasi Cloudinary belum tersedia.'
            );
        }

        return new Cloudinary([
            'cloud' => [
                'cloud_name' => $cloudName,
                'api_key' => $apiKey,
                'api_secret' => $apiSecret,
            ],
        ]);
    }

    private function validateAndAuthorizePatternTemplate(
        User $user,
        mixed $rawTemplate,
    ): string|JsonResponse {
        $text = is_string($rawTemplate) ? trim($rawTemplate) : '';
        if ($text === '') {
            return response()->json([
                'message' => 'Pilih template terlebih dahulu.',
                'errors' => [
                    'pattern_template' => ['Pilih template terlebih dahulu.'],
                ],
            ], 422);
        }

        $canonical = Ngl::normalizePatternTemplate($text);
        if ($canonical === null) {
            return response()->json([
                'message' => 'Template yang dipilih tidak valid.',
                'errors' => [
                    'pattern_template' => ['Template yang dipilih tidak valid.'],
                ],
            ], 422);
        }

        if (Ngl::isPremiumPatternTemplate($canonical)) {
            $status = $this->membershipService->getStatus($user);
            if (!($status['is_premium'] ?? false)) {
                return response()->json([
                    'message' => 'Template eksklusif ini khusus pengguna Premium. Aktifkan membership Premium untuk menggunakannya.',
                    'error_code' => 'PREMIUM_REQUIRED',
                    'errors' => [
                        'pattern_template' => ['Template eksklusif ini khusus pengguna Premium.'],
                    ],
                ], 403);
            }
        }

        return $canonical;
    }

    private function findOwnedNgl(?User $user, string $id): ?Ngl
    {
        if (!$user || !ctype_digit($id)) {
            return null;
        }

        return $user->ngls()
            ->withCount([
                'messages',
                'messages as new_messages_count' => fn ($query) => $query
                    ->where('is_read', false)
                    ->where('is_archived', false),
            ])
            ->where('id', (int) $id)
            ->first();
    }

    private function isSlugReservedOrTaken(
        string $slug,
        ?int $excludeNglId = null
    ): bool {
        $normalized = mb_strtolower(trim($slug));

        if (in_array($normalized, self::RESERVED_SLUGS, true)) {
            return true;
        }

        return Ngl::withTrashed()
            ->whereRaw('LOWER(slug) = ?', [$normalized])
            ->when(
                $excludeNglId !== null,
                fn ($q) => $q->where('id', '!=', $excludeNglId)
            )
            ->exists();
    }
}
