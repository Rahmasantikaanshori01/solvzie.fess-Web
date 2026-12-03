<?php

use App\Models\ActivityLog;
use App\Models\Admin;
use App\Models\Message;
use App\Models\MessageReport;
use App\Models\Ngl;
use App\Models\User;
use App\Services\ActivityLogService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function createActivityAdmin(bool $isActive = true): Admin
{
    return Admin::create([
        'username' => 'activity_admin@solvzie.test',
        'password' => Hash::make('secret123'),
        'is_active' => $isActive,
    ]);
}

it('returns 401 when unauthenticated and 403 for non-admin or inactive admin', function () {
    $regularUser = User::factory()->create();
    $inactiveAdmin = createActivityAdmin(false);

    $this->getJson('/api/admin/activity-logs')->assertStatus(401);

    $this->actingAs($regularUser, 'web')
        ->getJson('/api/admin/activity-logs')
        ->assertStatus(403);

    $this->actingAs($inactiveAdmin, 'admin')
        ->getJson('/api/admin/activity-logs')
        ->assertStatus(403);
});

it('lists activity logs newest first with exact frontend contract fields', function () {
    $admin = createActivityAdmin();

    $older = ActivityLog::factory()->create([
        'actor_type' => 'user',
        'actor_id' => 10,
        'actor_username' => 'sarahwijaya',
        'activity' => 'Membuat NGL',
        'description' => 'Membuat NGL baru',
        'target' => 'NGL #1',
        'ip_address' => '192.168.1.10',
        'created_at' => now()->subHours(2),
    ]);

    $newer = ActivityLog::factory()->create([
        'actor_type' => 'admin',
        'actor_id' => $admin->id,
        'actor_username' => $admin->username,
        'activity' => 'Ubah Status NGL',
        'description' => 'Menonaktifkan NGL',
        'target' => 'NGL #1',
        'ip_address' => '127.0.0.1',
        'created_at' => now(),
    ]);

    $response = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/activity-logs')
        ->assertOk()
        ->assertJsonStructure([
            'message',
            'data' => [
                '*' => [
                    'id',
                    'activity',
                    'description',
                    'actor_type',
                    'actor_id',
                    'actor_username',
                    'actor_role',
                    'target',
                    'ip_address',
                    'occurred_at',
                    'created_at',
                ],
            ],
            'meta' => ['current_page', 'last_page', 'per_page', 'total'],
        ]);

    $items = $response->json('data');
    expect($items)->toHaveCount(2);
    expect($items[0]['id'])->toBe($newer->id);
    expect($items[0]['actor_role'])->toBe('Admin');
    expect($items[1]['id'])->toBe($older->id);
    expect($items[1]['actor_role'])->toBe('User');
});

it('supports search and pagination and validates per_page bounds', function () {
    $admin = createActivityAdmin();

    ActivityLog::factory()->create([
        'actor_type' => 'admin',
        'actor_username' => 'Sarah_Admin',
        'activity' => 'Ubah 100% Status',
        'description' => 'Mengubah status user',
        'ip_address' => '10.0.0.5',
    ]);
    ActivityLog::factory()->count(11)->create([
        'actor_type' => 'user',
        'actor_username' => 'regular_user',
        'activity' => 'Aktivitas Lain',
        'description' => 'Deskripsi biasa',
    ]);

    $page1 = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/activity-logs?page=1&per_page=10')
        ->assertOk();

    expect($page1->json('meta'))->toMatchArray([
        'current_page' => 1,
        'last_page' => 2,
        'per_page' => 10,
        'total' => 12,
    ]);

    $byLiteralPercent = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/activity-logs?search=100%25')
        ->assertOk();
    expect($byLiteralPercent->json('data'))->toHaveCount(1);
    expect($byLiteralPercent->json('data.0.actor_username'))->toBe('Sarah_Admin');

    $byUsername = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/activity-logs?search=sarah_a')
        ->assertOk();
    expect($byUsername->json('data'))->toHaveCount(1);

    $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/activity-logs?per_page=0')
        ->assertStatus(422);

    $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/activity-logs?per_page=101')
        ->assertStatus(422);
});

it('records successful admin activities and does not record failed actions', function () {
    $admin = createActivityAdmin();
    $user = User::factory()->create(['username' => 'target_user', 'status' => 'active']);
    $ngl = Ngl::factory()->create(['user_id' => $user->id, 'title' => 'Target NGL', 'status' => 'active']);
    $reportedMessage = Message::factory()->create(['ngl_id' => $ngl->id]);
    $unreportedMessage = Message::factory()->create(['ngl_id' => $ngl->id]);
    MessageReport::factory()->create(['message_id' => $reportedMessage->id, 'status' => 'pending']);

    $csrf = $this->getJson('/api/admin/csrf-token')->assertOk()->json('csrf_token');

    // Failed login must NOT create an activity log
    $this->withHeader('X-CSRF-TOKEN', $csrf)
        ->postJson('/api/admin/login', [
            'username' => $admin->username,
            'password' => 'wrong-password',
        ])
        ->assertStatus(422);
    expect(ActivityLog::count())->toBe(0);

    // Successful login creates a log
    $this->withHeader('X-CSRF-TOKEN', $csrf)
        ->postJson('/api/admin/login', [
            'username' => $admin->username,
            'password' => 'secret123',
        ])
        ->assertOk();
    expect(ActivityLog::where('activity', 'Login Admin')->count())->toBe(1);

    // Failed user status update must NOT create a log
    $this->patchJson("/api/admin/users/{$user->id}/status", ['status' => 'invalid'])
        ->assertStatus(422);
    expect(ActivityLog::where('activity', 'Ubah Status User')->count())->toBe(0);

    // Successful user status update creates a log
    $this->patchJson("/api/admin/users/{$user->id}/status", ['status' => 'inactive'])
        ->assertOk();
    expect(ActivityLog::where('activity', 'Ubah Status User')->where('target', "User #{$user->id}")->count())->toBe(1);

    // Successful NGL status update creates a log
    $this->patchJson("/api/admin/ngls/{$ngl->id}/status", ['status' => 'inactive'])
        ->assertOk();
    expect(ActivityLog::where('activity', 'Ubah Status NGL')->where('target', "NGL #{$ngl->id}")->count())->toBe(1);

    // Failed message review (no reports) must NOT create a log
    $this->patchJson("/api/admin/messages/{$unreportedMessage->id}/review")
        ->assertStatus(422);
    expect(ActivityLog::where('activity', 'Tinjau Laporan Pesan')->count())->toBe(0);

    // Successful message review creates a log
    $this->patchJson("/api/admin/messages/{$reportedMessage->id}/review")
        ->assertOk();
    expect(ActivityLog::where('activity', 'Tinjau Laporan Pesan')->where('target', "Message #{$reportedMessage->id}")->count())->toBe(1);

    // Successful logout creates a log
    $csrfAfterLogin = $this->getJson('/api/admin/csrf-token')->assertOk()->json('csrf_token');
    $this->withHeader('X-CSRF-TOKEN', $csrfAfterLogin)
        ->postJson('/api/admin/logout')
        ->assertOk();
    expect(ActivityLog::where('activity', 'Logout Admin')->count())->toBe(1);
});

it('records user activities cleanly via ActivityLogService', function () {
    $user = User::factory()->create(['username' => 'user_biasa']);
    $service = app(ActivityLogService::class);

    $log = $service->recordUser($user, 'Membuat NGL', 'User membuat NGL baru', 'NGL #99');

    expect($log->actor_type)->toBe('user');
    expect($log->actor_id)->toBe($user->id);
    expect($log->actor_username)->toBe('user_biasa');
    expect($log->activity)->toBe('Membuat NGL');
});
