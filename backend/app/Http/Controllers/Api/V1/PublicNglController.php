<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Message;
use App\Models\Ngl;
use App\Models\User;
use App\Models\UserActivity;
use App\Services\FcmNotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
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
            ->with(['owner.membership'])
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
        $isOwnerPremium = $this->isOwnerPremiumActive($owner);
        $bgType = $ngl->background_type ?? 'gradient';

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
                'is_premium' => $isOwnerPremium,
                'song_request_enabled' => $isOwnerPremium,
                'features' => [
                    'song_request' => $isOwnerPremium,
                ],
                'design' => [
                    'background_type' => $bgType,
                    'gradient_key' => $ngl->gradient_key ?? 'candySunset',
                    'pattern_template' => $bgType === 'pattern' ? $ngl->pattern_template : null,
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
            ->with(['owner.membership'])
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

        $rawSong = $request->input('song_request', $request->input('song'));
        $hasSongInput = $rawSong !== null && $rawSong !== '' && $rawSong !== [];
        $songRequestPayload = null;

        if ($hasSongInput) {
            if (!$this->isOwnerPremiumActive($owner)) {
                return response()->json([
                    'message' => 'Fitur Request Lagu hanya tersedia untuk pemilik NGL Premium.',
                    'error_code' => 'PREMIUM_REQUIRED',
                ], 403);
            }

            if (!is_array($rawSong)) {
                return response()->json([
                    'message' => 'Format request lagu tidak valid.',
                    'errors' => ['song_request' => ['Format request lagu tidak valid.']],
                ], 422);
            }

            $songValidator = Validator::make(
                $rawSong,
                [
                    'title' => ['required', 'string', 'min:1', 'max:150'],
                    'artist' => ['sometimes', 'nullable', 'string', 'max:150'],
                    'album' => ['sometimes', 'nullable', 'string', 'max:150'],
                    'duration' => ['sometimes', 'nullable', 'string', 'max:20'],
                    'thumbnail' => ['sometimes', 'nullable', 'url:http,https', 'max:500'],
                    'video_id' => ['sometimes', 'nullable', 'string', 'regex:/^[A-Za-z0-9_-]{6,20}$/'],
                    'youtube_music_url' => ['sometimes', 'nullable', 'url:http,https', 'max:500'],
                    'youtube_url' => ['sometimes', 'nullable', 'url:http,https', 'max:500'],
                ],
                [
                    'title.required' => 'Judul lagu wajib diisi.',
                    'title.max' => 'Judul lagu maksimal 150 karakter.',
                    'artist.max' => 'Nama artis maksimal 150 karakter.',
                    'video_id.regex' => 'ID video lagu tidak valid.',
                    'thumbnail.url' => 'URL thumbnail lagu tidak valid.',
                    'youtube_music_url.url' => 'URL YouTube Music tidak valid.',
                    'youtube_url.url' => 'URL YouTube tidak valid.',
                ],
            );

            if ($songValidator->fails()) {
                return response()->json([
                    'message' => $songValidator->errors()->first(),
                    'errors' => $songValidator->errors(),
                ], 422);
            }

            $validatedSong = $songValidator->validated();
            $title = trim((string) $validatedSong['title']);
            if ($title === '') {
                return response()->json([
                    'message' => 'Judul lagu wajib diisi.',
                    'errors' => ['song_request.title' => ['Judul lagu wajib diisi.']],
                ], 422);
            }

            $songRequestPayload = [
                'title' => $title,
                'artist' => trim((string) ($validatedSong['artist'] ?? '')),
            ];

            foreach (['album', 'duration', 'thumbnail', 'video_id'] as $optionalKey) {
                $val = isset($validatedSong[$optionalKey])
                    ? trim((string) $validatedSong[$optionalKey])
                    : '';
                if ($val !== '') {
                    $songRequestPayload[$optionalKey] = $val;
                }
            }

            $musicUrl = trim((string) ($validatedSong['youtube_music_url'] ?? $validatedSong['youtube_url'] ?? ''));
            if ($musicUrl !== '') {
                $songRequestPayload['youtube_music_url'] = $musicUrl;
            }
        }

        $message = DB::transaction(function () use ($ngl, $trimmed, $songRequestPayload): Message {
            $message = Message::create([
                'ngl_id' => $ngl->id,
                'content' => $trimmed,
                'song_request' => $songRequestPayload,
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
                'song_request' => $message->song_request,
                'created_at' => $message->created_at?->toISOString(),
            ],
        ], 201);
    }

    public function searchSongs(Request $request): JsonResponse
    {
        $query = trim((string) $request->query('q', ''));
        if (mb_strlen($query) < 2) {
            return response()->json([
                'data' => [],
            ]);
        }

        if (mb_strlen($query) > 80) {
            $query = mb_substr($query, 0, 80);
        }

        try {
            $response = Http::acceptJson()
                ->connectTimeout(2)
                ->timeout(4)
                ->get('https://itunes.apple.com/search', [
                    'term' => $query,
                    'entity' => 'song',
                    'limit' => 6,
                    'country' => 'ID',
                ]);

            if (!$response->successful()) {
                return response()->json(['data' => []]);
            }

            $results = $response->json('results');
            if (!is_array($results)) {
                return response()->json(['data' => []]);
            }

            $mapped = [];
            foreach ($results as $track) {
                if (!is_array($track)) {
                    continue;
                }
                $title = trim((string) ($track['trackName'] ?? ''));
                $artist = trim((string) ($track['artistName'] ?? ''));
                if ($title === '') {
                    continue;
                }

                $durationMs = (int) ($track['trackTimeMillis'] ?? 0);
                $durationLabel = null;
                if ($durationMs > 0) {
                    $totalSeconds = (int) round($durationMs / 1000);
                    $minutes = intdiv($totalSeconds, 60);
                    $seconds = $totalSeconds % 60;
                    $durationLabel = sprintf('%d:%02d', $minutes, $seconds);
                }

                $item = [
                    'title' => $title,
                    'artist' => $artist,
                ];

                $album = trim((string) ($track['collectionName'] ?? ''));
                if ($album !== '') {
                    $item['album'] = $album;
                }
                if ($durationLabel !== null) {
                    $item['duration'] = $durationLabel;
                }
                $thumbnail = trim((string) ($track['artworkUrl100'] ?? ''));
                if ($thumbnail !== '') {
                    $item['thumbnail'] = $thumbnail;
                }

                $mapped[] = $item;
            }

            return response()->json([
                'data' => $mapped,
            ]);
        } catch (Throwable $exception) {
            report($exception);

            return response()->json([
                'data' => [],
            ]);
        }
    }

    private function isOwnerPremiumActive(?User $owner): bool
    {
        if (!$owner instanceof User) {
            return false;
        }

        return $owner->membership?->isPremiumActive() ?? false;
    }

    private function normalizeSlug(string $slug): string
    {
        return ltrim(mb_strtolower(trim($slug)), '@');
    }
}
