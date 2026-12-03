<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\Api\V1\UserActivityResource;
use App\Http\Resources\Api\V1\UserNglResource;
use App\Http\Resources\Api\V1\UserProfileResource;
use App\Models\Message;
use App\Models\User;
use App\Models\UserActivity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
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

        $activeNglCount = $ngls->where('status', 'active')->count();

        $inboxMessageCount = Message::query()
            ->forUser((int) $user->id)
            ->where('is_archived', false)
            ->count();

        $unreadMessageCount = Message::query()
            ->forUser((int) $user->id)
            ->where('is_read', false)
            ->where('is_archived', false)
            ->count();

        $archivedMessageCount = Message::query()
            ->forUser((int) $user->id)
            ->where('is_archived', true)
            ->count();

        $activities = UserActivity::query()
            ->where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(15)
            ->get();

        return response()->json([
            'message' => 'Dashboard berhasil diambil.',
            'data' => [
                'user' => UserProfileResource::make($user)->resolve($request),
                'stats' => [
                    'active_ngl_count' => $activeNglCount,
                    'total_ngl_count' => $ngls->count(),
                    'inbox_message_count' => $inboxMessageCount,
                    'unread_message_count' => $unreadMessageCount,
                    'archived_message_count' => $archivedMessageCount,
                ],
                'recent_ngls' => UserNglResource::collection($ngls->take(2))->resolve($request),
                'activities' => UserActivityResource::collection($activities)->resolve($request),
            ],
        ]);
    }
}
