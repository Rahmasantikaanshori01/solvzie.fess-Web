<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\UserMessageResource;
use App\Http\Resources\Api\V1\UserNglResource;
use App\Models\Message;
use App\Models\User;
use App\Models\UserActivity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MessageController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $tab = $request->query('tab');
        $nglId = $request->query('ngl_id');

        $query = Message::query()
            ->with('ngl')
            ->forUser((int) $user->id)
            ->latestFirst();

        if ($nglId !== null && ctype_digit((string) $nglId)) {
            $query->where('ngl_id', (int) $nglId);
        }

        if ($tab === 'unread') {
            $query->where('is_archived', false)->where('is_read', false);
        } elseif ($tab === 'archived') {
            $query->where('is_archived', true);
        } elseif ($tab === 'inbox') {
            $query->where('is_archived', false);
        }

        $messages = $query->get();

        return response()->json([
            'message' => 'Daftar pesan berhasil diambil.',
            'data' => UserMessageResource::collection($messages)->resolve($request),
            'meta' => $this->buildCounts((int) $user->id),
        ]);
    }

    public function counts(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return response()->json([
            'data' => $this->buildCounts((int) $user->id),
        ]);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $message = $this->findOwnedMessage($user, $id);

        if (!$message) {
            return response()->json(['message' => 'Pesan tidak ditemukan.'], 404);
        }

        if ($request->boolean('mark_read') && !$message->is_read) {
            $message->is_read = true;
            $message->read_at = $message->read_at ?? now();
            $message->save();
        }

        return response()->json([
            'message' => 'Detail pesan berhasil diambil.',
            'data' => UserMessageResource::make($message)->resolve($request),
        ]);
    }

    public function markRead(Request $request, string $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $message = $this->findOwnedMessage($user, $id);

        if (!$message) {
            return response()->json(['message' => 'Pesan tidak ditemukan.'], 404);
        }

        if (!$message->is_read) {
            $message->is_read = true;
            $message->read_at = $message->read_at ?? now();
            $message->save();
        }

        return response()->json([
            'message' => 'Pesan ditandai sudah dibaca.',
            'data' => UserMessageResource::make($message)->resolve($request),
        ]);
    }

    public function archive(Request $request, string $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $message = $this->findOwnedMessage($user, $id);

        if (!$message) {
            return response()->json(['message' => 'Pesan tidak ditemukan.'], 404);
        }

        if (!$message->is_archived || !$message->is_read) {
            $message->is_archived = true;
            $message->archived_at = $message->archived_at ?? now();
            $message->is_read = true;
            $message->read_at = $message->read_at ?? now();
            $message->save();
        }

        return response()->json([
            'message' => 'Pesan dipindahkan ke Arsip.',
            'data' => UserMessageResource::make($message)->resolve($request),
        ]);
    }

    public function restore(Request $request, string $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $message = $this->findOwnedMessage($user, $id);

        if (!$message) {
            return response()->json(['message' => 'Pesan tidak ditemukan.'], 404);
        }

        $message->is_archived = false;
        $message->archived_at = null;
        $message->is_read = true;
        $message->read_at = $message->read_at ?? now();
        $message->save();

        return response()->json([
            'message' => 'Dikembalikan ke Inbox',
            'data' => UserMessageResource::make($message)->resolve($request),
        ]);
    }

    public function storyData(Request $request, string $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $message = $this->findOwnedMessage($user, $id);

        if (!$message) {
            return response()->json(['message' => 'Pesan tidak ditemukan.'], 404);
        }

        return response()->json([
            'message' => 'Data story berhasil diambil.',
            'data' => [
                'message' => UserMessageResource::make($message)->resolve($request),
                'ngl' => $message->ngl ? UserNglResource::make($message->ngl)->resolve($request) : null,
            ],
        ]);
    }

    public function markStoryPublished(Request $request, string $id): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();
        $message = $this->findOwnedMessage($user, $id);

        if (!$message) {
            return response()->json(['message' => 'Pesan tidak ditemukan.'], 404);
        }

        $shouldArchive = $request->boolean('archive', false);

        DB::transaction(function () use ($user, $message, $shouldArchive): void {
            $message->story_published_at = $message->story_published_at ?? now();
            $message->story_shared_count = (int) $message->story_shared_count + 1;
            $message->is_read = true;
            $message->read_at = $message->read_at ?? now();

            if ($shouldArchive) {
                $message->is_archived = true;
                $message->archived_at = $message->archived_at ?? now();
            }

            $message->save();

            UserActivity::create([
                'user_id' => $user->id,
                'ngl_id' => $message->ngl_id,
                'message_id' => $message->id,
                'kind' => 'storyCreated',
                'title' => 'Story berhasil dibuat',
                'subtitle' => $message->ngl?->title ?? 'solvzie.fess',
            ]);
        });

        $message->refresh();

        return response()->json([
            'message' => 'Status publikasi story berhasil disimpan.',
            'data' => UserMessageResource::make($message)->resolve($request),
        ]);
    }

    private function findOwnedMessage(User $user, string $id): ?Message
    {
        if (!ctype_digit($id)) {
            return null;
        }

        return Message::query()
            ->with('ngl')
            ->forUser((int) $user->id)
            ->where('id', (int) $id)
            ->first();
    }

    /**
     * @return array<string, int>
     */
    private function buildCounts(int $userId): array
    {
        $base = Message::query()->forUser($userId);

        return [
            'inbox_total' => (clone $base)->where('is_archived', false)->count(),
            'unread' => (clone $base)->where('is_archived', false)->where('is_read', false)->count(),
            'archived' => (clone $base)->where('is_archived', true)->count(),
        ];
    }
}
