<?php

use App\Models\Admin;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function createActiveAdmin(): Admin
{
    return Admin::create([
        'username' => 'admin@solvzie.test',
        'password' => Hash::make('secret123'),
        'is_active' => true,
    ]);
}

it('returns 401 when unauthenticated for all user management endpoints', function () {
    $user = User::factory()->create();

    $this->getJson('/api/admin/users')->assertStatus(401);
    $this->getJson("/api/admin/users/{$user->id}")->assertStatus(401);
    $this->patchJson("/api/admin/users/{$user->id}/status", ['status' => 'inactive'])
        ->assertStatus(401);
});

it('allows admin to login and access users list without exposing password', function () {
    $admin = createActiveAdmin();
    User::factory()->count(2)->create();

    $csrfResponse = $this->getJson('/api/admin/csrf-token')->assertOk();
    $token = $csrfResponse->json('csrf_token');

    $this->withHeader('X-CSRF-TOKEN', $token)
        ->postJson('/api/admin/login', [
            'username' => $admin->username,
            'password' => 'secret123',
        ])
        ->assertOk()
        ->assertJsonPath('message', 'Login berhasil');

    $response = $this->getJson('/api/admin/users')->assertOk();

    $items = $response->json('data');
    expect($items)->toHaveCount(2);
    expect($items[0])->not->toHaveKey('password');
    expect($items[0])->not->toHaveKey('remember_token');
});

it('locks the exact route paths and response field contract', function () {
    $admin = createActiveAdmin();
    $user = User::factory()->create([
        'name' => 'Fallback Name',
        'username' => null,
        'email' => 'contract@example.com',
        'status' => 'active',
    ]);

    $listResponse = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/users')
        ->assertOk()
        ->assertJsonStructure([
            'message',
            'data' => [
                '*' => [
                    'id',
                    'username',
                    'email',
                    'avatar_url',
                    'status',
                    'ngl_count',
                    'created_at',
                ],
            ],
            'meta' => [
                'current_page',
                'last_page',
                'per_page',
                'total',
            ],
        ]);

    expect($listResponse->json('data.0.username'))->toBe('Fallback Name');
    expect($listResponse->json('data.0.ngl_count'))->toBe(0);

    $this->actingAs($admin, 'admin')
        ->getJson("/api/admin/users/{$user->id}")
        ->assertOk()
        ->assertJsonStructure([
            'message',
            'data' => [
                'id',
                'username',
                'email',
                'avatar_url',
                'status',
                'ngl_count',
                'messages_count',
                'last_active_at',
                'bio',
                'created_at',
            ],
        ]);

    $this->actingAs($admin, 'admin')
        ->patchJson("/api/admin/users/{$user->id}/status", ['status' => 'inactive'])
        ->assertOk()
        ->assertJsonStructure([
            'message',
            'data' => [
                'id',
                'username',
                'email',
                'avatar_url',
                'status',
                'ngl_count',
                'created_at',
            ],
        ]);
});

it('paginates users ordered newest first and validates per_page bounds', function () {
    $admin = createActiveAdmin();

    $oldest = User::factory()->create([
        'username' => 'oldest_user',
        'created_at' => now()->subDays(2),
    ]);
    $middle = User::factory()->create([
        'username' => 'middle_user',
        'created_at' => now()->subDay(),
    ]);
    $newest = User::factory()->create([
        'username' => 'newest_user',
        'created_at' => now(),
    ]);
    User::factory()->count(10)->create([
        'created_at' => now()->subDays(3),
    ]);

    $page1 = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/users?page=1')
        ->assertOk();

    expect($page1->json('meta'))->toMatchArray([
        'current_page' => 1,
        'last_page' => 2,
        'per_page' => 10,
        'total' => 13,
    ]);
    expect($page1->json('data.0.id'))->toBe($newest->id);
    expect($page1->json('data.1.id'))->toBe($middle->id);
    expect($page1->json('data.2.id'))->toBe($oldest->id);

    $page2 = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/users?page=2&per_page=5')
        ->assertOk();

    expect($page2->json('meta'))->toMatchArray([
        'current_page' => 2,
        'last_page' => 3,
        'per_page' => 5,
        'total' => 13,
    ]);
    expect($page2->json('data'))->toHaveCount(5);

    $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/users?per_page=0')
        ->assertStatus(422)
        ->assertJsonPath('message', 'per_page harus antara 1 sampai 100.');

    $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/users?per_page=101')
        ->assertStatus(422)
        ->assertJsonPath('message', 'per_page harus antara 1 sampai 100.');
});

it('searches username and email case-insensitively and treats % and _ as literal characters', function () {
    $admin = createActiveAdmin();

    User::factory()->create([
        'username' => 'Sarah_Wijaya',
        'email' => 'sarah@example.com',
    ]);
    User::factory()->create([
        'username' => 'sarah100%real',
        'email' => 'percent@example.com',
    ]);
    User::factory()->create([
        'username' => 'sarahXwijaya',
        'email' => 'other@example.com',
    ]);

    $caseInsensitive = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/users?search=SARAH@EXAMPLE')
        ->assertOk();
    expect($caseInsensitive->json('data'))->toHaveCount(1);
    expect($caseInsensitive->json('data.0.username'))->toBe('Sarah_Wijaya');

    $literalUnderscore = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/users?search=sarah_w')
        ->assertOk();
    expect($literalUnderscore->json('data'))->toHaveCount(1);
    expect($literalUnderscore->json('data.0.username'))->toBe('Sarah_Wijaya');

    $literalPercent = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/users?search=100%25')
        ->assertOk();
    expect($literalPercent->json('data'))->toHaveCount(1);
    expect($literalPercent->json('data.0.username'))->toBe('sarah100%real');
});

it('filters by status and combines status filter with search', function () {
    $admin = createActiveAdmin();

    User::factory()->create([
        'username' => 'alpha_active',
        'email' => 'alpha1@example.com',
        'status' => 'active',
    ]);
    User::factory()->create([
        'username' => 'alpha_inactive',
        'email' => 'alpha2@example.com',
        'status' => 'inactive',
    ]);
    User::factory()->create([
        'username' => 'beta_inactive',
        'email' => 'beta@example.com',
        'status' => 'inactive',
    ]);

    $inactiveOnly = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/users?status=inactive')
        ->assertOk();
    expect($inactiveOnly->json('meta.total'))->toBe(2);

    $combined = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/users?status=inactive&search=alpha')
        ->assertOk();
    expect($combined->json('data'))->toHaveCount(1);
    expect($combined->json('data.0.username'))->toBe('alpha_inactive');

    $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/users?status=banned')
        ->assertStatus(422)
        ->assertJsonPath('message', 'Status harus active atau inactive.');
});

it('returns user detail and 404 when user does not exist', function () {
    $admin = createActiveAdmin();
    $user = User::factory()->create([
        'username' => 'detail_user',
        'email' => 'detail@example.com',
        'status' => 'active',
    ]);

    $this->actingAs($admin, 'admin')
        ->getJson("/api/admin/users/{$user->id}")
        ->assertOk()
        ->assertJsonPath('data.id', $user->id)
        ->assertJsonPath('data.username', 'detail_user')
        ->assertJsonPath('data.messages_count', 0)
        ->assertJsonPath('data.last_active_at', null)
        ->assertJsonPath('data.bio', null);

    $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/users/999999')
        ->assertStatus(404)
        ->assertJsonPath('message', 'User tidak ditemukan.');
});

it('updates only user status and rejects invalid status with 422', function () {
    $admin = createActiveAdmin();
    $user = User::factory()->create([
        'name' => 'Original Name',
        'username' => 'orig_user',
        'email' => 'orig@example.com',
        'status' => 'active',
    ]);
    $originalPassword = $user->password;

    $this->actingAs($admin, 'admin')
        ->patchJson("/api/admin/users/{$user->id}/status", [
            'status' => 'inactive',
            'name' => 'Hacked Name',
            'email' => 'hacked@example.com',
        ])
        ->assertOk()
        ->assertJsonPath('message', 'Status user berhasil diperbarui')
        ->assertJsonPath('data.status', 'inactive');

    $user->refresh();
    expect($user->status)->toBe('inactive');
    expect($user->name)->toBe('Original Name');
    expect($user->username)->toBe('orig_user');
    expect($user->email)->toBe('orig@example.com');
    expect($user->password)->toBe($originalPassword);

    $this->actingAs($admin, 'admin')
        ->patchJson("/api/admin/users/{$user->id}/status", [
            'status' => 'suspended',
        ])
        ->assertStatus(422)
        ->assertJsonPath('message', 'Status harus active atau inactive.');

    $this->actingAs($admin, 'admin')
        ->patchJson('/api/admin/users/999999/status', [
            'status' => 'inactive',
        ])
        ->assertStatus(404)
        ->assertJsonPath('message', 'User tidak ditemukan.');
});
