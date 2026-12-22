<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\Ngl;
use App\Models\UserActivity;
use App\Services\FcmNotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Throwable;

class PublicNglController extends Controller
{
    public function __construct(
        private readonly FcmNotificationService $fcmNotificationService,
    ) {
    }
    public function show(Request $request, string $slug): JsonResponse
    {
        $normalized = $this->normalizeSlug($slug);
        if ($normalized === '') {
            return response()->json(['message' => 'NGL tidak ditemukan.'], 404);
        }

        $ngl = Ngl::query()
            ->with('owner')
            ->whereRaw('LOWER(slug) = ?', [$normalized])
            ->first();

        if (!$ngl) {
            return response()->json(['message' => 'NGL tidak ditemukan.'], 404);
        }

        $owner = $ngl->owner;
        $isActive = ($ngl->status === 'active') && (($owner?->status ?? 'active') === 'active');

        if (!$isActive) {
            return response()->json([
                'message' => 'Link NGL ini sedang tidak aktif dan tidak menerima pesan baru.',
                'data' => [
                    'slug' => $ngl->slug,
                    'title' => $ngl->title,
                    'active' => false,
                ],
            ], 403);
        }

        $hostBase = $request->getHost() ? $request->getSchemeAndHttpHost() : null;

        return response()->json([
            'message' => 'Profil NGL berhasil diambil.',
            'data' => [
                'id' => $ngl->id,
                'slug' => $ngl->slug,
                'name' => $ngl->title,
                'title' => $ngl->title,
                'type' => mb_strtolower((string) ($ngl->type ?? 'menfess')),
                'description' => $ngl->description,
                'active' => true,
                'avatar_url' => $owner?->resolveAvatarUrl($hostBase),
                'owner_username' => $owner?->username ?? $owner?->name ?? $ngl->slug,
                'design' => [
                    'background_type' => $ngl->background_type ?? 'gradient',
                    'gradient_key' => $ngl->gradient_key ?? 'candySunset',
                    'design_image_url' => $ngl->resolveDesignImageUrl($hostBase),
                    'bubble_position' => $ngl->bubble_position ?? 'tengah',
                ],
            ],
        ]);
    }

    public function storeMessage(Request $request, string $slug): JsonResponse
    {
        $normalized = $this->normalizeSlug($slug);
        if ($normalized === '') {
            return response()->json(['message' => 'NGL tidak ditemukan.'], 404);
        }

        $ngl = Ngl::query()
            ->with('owner')
            ->whereRaw('LOWER(slug) = ?', [$normalized])
            ->first();

        if (!$ngl) {
            return response()->json(['message' => 'NGL tidak ditemukan.'], 404);
        }

        $owner = $ngl->owner;
        if (($ngl->status !== 'active') || (($owner?->status ?? 'active') !== 'active')) {
            return response()->json([
                'message' => 'Link NGL ini sedang nonaktif dan tidak menerima pesan baru.',
            ], 403);
        }

        $rawContent = $request->input('content', $request->input('message', $request->input('text')));
        $trimmed = is_string($rawContent) ? trim($rawContent) : '';

        $validator = Validator::make(
            ['content' => $trimmed],
            [
                'content' => ['required', 'string', 'min:1', 'max:500'],
            ],
            [
                'content.required' => 'Pesan tidak boleh kosong.',
                'content.min' => 'Pesan tidak boleh kosong.',
                'content.max' => 'Pesan maksimal 500 karakter.',
            ],
        );

        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $message = DB::transaction(function () use ($ngl, $trimmed): Message {
            $message = Message::create([
                'ngl_id' => $ngl->id,
                'content' => $trimmed,
                'sender_hint' => null,
                'is_read' => false,
                'is_archived' => false,
            ]);

            UserActivity::create([
                'user_id' => $ngl->user_id,
                'ngl_id' => $ngl->id,
                'message_id' => $message->id,
                'kind' => 'newMessage',
                'title' => 'Pesan baru masuk',
                'subtitle' => $ngl->title,
            ]);

            return $message;
        });

        try {
            $this->fcmNotificationService->sendNewMessageNotification($ngl, $message);
        } catch (Throwable $exception) {
            report($exception);
        }

        return response()->json([
            'message' => 'Pesan berhasil dikirim!',
            'data' => [
                'id' => $message->id,
                'created_at' => $message->created_at?->toISOString(),
            ],
        ], 201);
    }

    private function normalizeSlug(string $slug): string
    {
        return ltrim(mb_strtolower(trim($slug)), '@');
    }
}
