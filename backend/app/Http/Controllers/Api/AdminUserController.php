<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\Message;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class AdminUserController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLogService,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $validator = Validator::make(
            $request->query(),
            [
                'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
                'status' => ['sometimes', 'nullable', 'string', Rule::in(['active', 'inactive'])],
                'search' => ['sometimes', 'nullable', 'string'],
                'page' => ['sometimes', 'integer', 'min:1'],
            ],
            [
                'per_page.integer' => 'per_page harus antara 1 sampai 100.',
                'per_page.min' => 'per_page harus antara 1 sampai 100.',
                'per_page.max' => 'per_page harus antara 1 sampai 100.',
                'status.in' => 'Status harus active atau inactive.',
            ],
        );

        if ($validator->fails()) {
            return response()->json([
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();
        $perPage = (int) ($validated['per_page'] ?? 10);
        $status = $validated['status'] ?? null;
        $search = isset($validated['search'])
            ? trim((string) $validated['search'])
            : '';

        $query = User::query()->withCount('ngls');

        if ($status !== null && $status !== '') {
            $query->where('status', $status);
        }

        if ($search !== '') {
            $escaped = str_replace(
                ['\\', '%', '_'],
                ['\\\\', '\\%', '\\_'],
                mb_strtolower($search)
            );

            $pattern = '%' . $escaped . '%';

            $query->where(function ($subQuery) use ($pattern) {
                $subQuery
                    ->whereRaw(
                        "LOWER(COALESCE(username, name)) LIKE ? ESCAPE '\\'",
                        [$pattern]
                    )
                    ->orWhereRaw(
                        "LOWER(email) LIKE ? ESCAPE '\\'",
                        [$pattern]
                    );
            });
        }

        $paginator = $query
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage);

        return response()->json([
            'message' => 'Daftar user berhasil diambil',
            'data' => collect($paginator->items())
                ->map(fn (User $user): array => $this->formatUserSummary($user))
                ->values(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function show(string $id): JsonResponse
    {
        $user = User::query()
            ->withCount('ngls')
            ->find($id);

        if (!$user) {
            return response()->json([
                'message' => 'User tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'message' => 'Detail user berhasil diambil',
            'data' => $this->formatUserDetail($user),
        ]);
    }

    public function updateStatus(Request $request, string $id): JsonResponse
    {
        $user = User::query()
            ->withCount('ngls')
            ->find($id);

        if (!$user) {
            return response()->json([
                'message' => 'User tidak ditemukan.',
            ], 404);
        }

        $validator = Validator::make(
            $request->all(),
            [
                'status' => ['required', 'string', Rule::in(['active', 'inactive'])],
            ],
            [
                'status.required' => 'Status harus active atau inactive.',
                'status.string' => 'Status harus active atau inactive.',
                'status.in' => 'Status harus active atau inactive.',
            ],
        );

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Status harus active atau inactive.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        $user->status = $validated['status'];
        $user->save();

        $admin = Auth::guard('admin')->user();

        if ($admin instanceof Admin) {
            $userLabel = $user->username ?? $user->name;

            $this->activityLogService->recordAdmin(
                $admin,
                'Ubah Status User',
                "Mengubah status user @{$userLabel} menjadi {$user->status}",
                "User #{$user->id}",
                $request,
            );
        }

        return response()->json([
            'message' => 'Status user berhasil diperbarui',
            'data' => $this->formatUserSummary($user),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatUserSummary(User $user): array
    {
        return [
            'id' => $user->id,
            'username' => $user->username ?? $user->name,
            'email' => $user->email,
            'avatar_url' => $user->resolveAvatarUrl(),
            'status' => $user->status ?? 'active',
            'ngl_count' => (int) (
                $user->ngls_count ?? $user->ngls()->count()
            ),
            'created_at' => $user->created_at?->toISOString(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function formatUserDetail(User $user): array
    {
        $messagesCount = Message::query()
            ->forUser((int) $user->id)
            ->count();

        return [
            ...$this->formatUserSummary($user),
            'messages_count' => $messagesCount,
            'last_active_at' => $user->last_active_at?->toISOString(),
            'bio' => $user->bio,
        ];
    }
}