<?php

use App\Models\Admin;
use App\Models\Ngl;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function createNglAdmin(bool $isActive = true): Admin
{
    return Admin::create([
        'username' => 'admin_ngl@solvzie.test',
        'password' => Hash::make('secret123'),
        'is_active' => $isActive,
    ]);
}

it('returns 401 when unauthenticated for all ngl management endpoints', function () {
    $ngl = Ngl::factory()->create();

    $this->getJson('/api/admin/ngls')->assertStatus(401);
    $this->getJson("/api/admin/ngls/{$ngl->id}")->assertStatus(401);
    $this->patchJson("/api/admin/ngls/{$ngl->id}/status", ['status' => 'inactive'])
        ->assertStatus(401);
});

it('returns 403 when authenticated as non-admin user or inactive admin', function () {
    $regularUser = User::factory()->create();
    $ngl = Ngl::factory()->create();

    $this->actingAs($regularUser, 'web')
        ->getJson('/api/admin/ngls')
        ->assertStatus(403);
    $this->actingAs($regularUser, 'web')
        ->getJson("/api/admin/ngls/{$ngl->id}")
        ->assertStatus(403);
    $this->actingAs($regularUser, 'web')
        ->patchJson("/api/admin/ngls/{$ngl->id}/status", ['status' => 'inactive'])
        ->assertStatus(403);

    $inactiveAdmin = createNglAdmin(false);
    $this->actingAs($inactiveAdmin, 'admin')
        ->getJson('/api/admin/ngls')
        ->assertStatus(403);
});

it('lists ngls ordered newest first without exposing sensitive owner data', function () {
    $admin = createNglAdmin();
    $owner = User::factory()->create(['username' => 'owner_satu']);

    $oldest = Ngl::factory()->create([
        'user_id' => $owner->id,
        'title' => 'Oldest NGL',
        'created_at' => now()->subDays(2),
    ]);
    $newest = Ngl::factory()->create([
        'user_id' => $owner->id,
        'title' => 'Newest NGL',
        'created_at' => now(),
    ]);

    $response = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/ngls')
        ->assertOk();

    $items = $response->json('data');
    expect($items)->toHaveCount(2);
    expect($items[0]['id'])->toBe($newest->id);
    expect($items[1]['id'])->toBe($oldest->id);
    expect($items[0]['owner'])->not->toHaveKey('password');
    expect($items[0]['owner'])->not->toHaveKey('remember_token');
    expect($items[0]['owner'])->not->toHaveKey('email');
});

it('paginates ngls and validates per_page bounds', function () {
    $admin = createNglAdmin();
    Ngl::factory()->count(13)->create();

    $page1 = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/ngls?page=1')
        ->assertOk();

    expect($page1->json('meta'))->toMatchArray([
        'current_page' => 1,
        'last_page' => 2,
        'per_page' => 10,
        'total' => 13,
    ]);
    expect($page1->json('data'))->toHaveCount(10);

    $page2 = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/ngls?page=2&per_page=5')
        ->assertOk();

    expect($page2->json('meta'))->toMatchArray([
        'current_page' => 2,
        'last_page' => 3,
        'per_page' => 5,
        'total' => 13,
    ]);
    expect($page2->json('data'))->toHaveCount(5);

    $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/ngls?per_page=0')
        ->assertStatus(422);

    $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/ngls?per_page=101')
        ->assertStatus(422);
});

it('searches ngls by title and owner username case-insensitively with literal wildcards', function () {
    $admin = createNglAdmin();
    $owner1 = User::factory()->create(['username' => 'Nadia_Kusuma']);
    $owner2 = User::factory()->create(['username' => 'budi_santoso']);

    Ngl::factory()->create([
        'user_id' => $owner1->id,
        'title' => 'Lagu 100% Galau',
    ]);
    Ngl::factory()->create([
        'user_id' => $owner2->id,
        'title' => 'Lagu 1000 Cerita',
    ]);

    $byTitle = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/ngls?search=100%25%20GALAU')
        ->assertOk();
    expect($byTitle->json('data'))->toHaveCount(1);
    expect($byTitle->json('data.0.title'))->toBe('Lagu 100% Galau');

    $byOwner = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/ngls?search=nadia_k')
        ->assertOk();
    expect($byOwner->json('data'))->toHaveCount(1);
    expect($byOwner->json('data.0.owner.username'))->toBe('Nadia_Kusuma');
});

it('filters ngls by type, status, and combined criteria', function () {
    $admin = createNglAdmin();
    $owner = User::factory()->create(['username' => 'filter_owner']);

    Ngl::factory()->create([
        'user_id' => $owner->id,
        'title' => 'Song Active',
        'type' => 'songfess',
        'status' => 'active',
    ]);
    Ngl::factory()->create([
        'user_id' => $owner->id,
        'title' => 'Song Inactive',
        'type' => 'songfess',
        'status' => 'inactive',
    ]);
    Ngl::factory()->create([
        'user_id' => $owner->id,
        'title' => 'Menfess Inactive',
        'type' => 'menfess',
        'status' => 'inactive',
    ]);

    $songfessOnly = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/ngls?type=songfess')
        ->assertOk();
    expect($songfessOnly->json('meta.total'))->toBe(2);

    $inactiveOnly = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/ngls?status=inactive')
        ->assertOk();
    expect($inactiveOnly->json('meta.total'))->toBe(2);

    $combined = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/ngls?type=songfess&status=inactive&search=Song')
        ->assertOk();
    expect($combined->json('data'))->toHaveCount(1);
    expect($combined->json('data.0.title'))->toBe('Song Inactive');

    $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/ngls?type=unknown')
        ->assertStatus(422);

    $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/ngls?status=deleted')
        ->assertStatus(422);
});

it('returns ngl detail and 404 when ngl does not exist', function () {
    $admin = createNglAdmin();
    $owner = User::factory()->create([
        'username' => 'detail_owner',
        'email' => 'detail_owner@example.com',
    ]);
    $ngl = Ngl::factory()->create([
        'user_id' => $owner->id,
        'title' => 'Detail NGL',
        'type' => 'menfess',
        'status' => 'active',
        'description' => 'Deskripsi lengkap NGL',
        'slug' => 'detail-ngl-slug',
    ]);

    $this->actingAs($admin, 'admin')
        ->getJson("/api/admin/ngls/{$ngl->id}")
        ->assertOk()
        ->assertJsonPath('data.id', $ngl->id)
        ->assertJsonPath('data.title', 'Detail NGL')
        ->assertJsonPath('data.description', 'Deskripsi lengkap NGL')
        ->assertJsonPath('data.slug', 'detail-ngl-slug')
        ->assertJsonPath('data.owner.username', 'detail_owner')
        ->assertJsonPath('data.owner.email', 'detail_owner@example.com');

    $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/ngls/999999')
        ->assertStatus(404)
        ->assertJsonPath('message', 'NGL tidak ditemukan.');
});

it('updates only ngl status and rejects invalid status with 422', function () {
    $admin = createNglAdmin();
    $ngl = Ngl::factory()->create([
        'title' => 'Original NGL Title',
        'type' => 'songfess',
        'status' => 'active',
        'description' => 'Original Description',
        'slug' => 'original-slug',
    ]);

    $this->actingAs($admin, 'admin')
        ->patchJson("/api/admin/ngls/{$ngl->id}/status", [
            'status' => 'inactive',
            'title' => 'Tampered Title',
            'type' => 'menfess',
        ])
        ->assertOk()
        ->assertJsonPath('message', 'Status NGL berhasil diperbarui')
        ->assertJsonPath('data.status', 'inactive');

    $ngl->refresh();
    expect($ngl->status)->toBe('inactive');
    expect($ngl->title)->toBe('Original NGL Title');
    expect($ngl->type)->toBe('songfess');
    expect($ngl->description)->toBe('Original Description');
    expect($ngl->slug)->toBe('original-slug');

    $this->actingAs($admin, 'admin')
        ->patchJson("/api/admin/ngls/{$ngl->id}/status", [
            'status' => 'banned',
        ])
        ->assertStatus(422)
        ->assertJsonPath('message', 'Status harus active atau inactive.');

    $this->actingAs($admin, 'admin')
        ->patchJson('/api/admin/ngls/999999/status', [
            'status' => 'inactive',
        ])
        ->assertStatus(404)
        ->assertJsonPath('message', 'NGL tidak ditemukan.');
});

it('locks the exact frontend contract paths and response field names', function () {
    $admin = createNglAdmin();
    $owner = User::factory()->create([
        'name' => 'Fallback Owner',
        'username' => null,
        'email' => 'owner@example.com',
    ]);
    $ngl = Ngl::factory()->create([
        'user_id' => $owner->id,
        'title' => 'Contract NGL',
        'type' => 'songfess',
        'status' => 'active',
    ]);

    $list = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/ngls')
        ->assertOk()
        ->assertJsonStructure([
            'message',
            'data' => [
                '*' => [
                    'id',
                    'title',
                    'type',
                    'status',
                    'owner' => ['id', 'username'],
                    'messages_count',
                    'created_at',
                    'updated_at',
                ],
            ],
            'meta' => [
                'current_page',
                'last_page',
                'per_page',
                'total',
            ],
        ]);

    expect($list->json('data.0.owner.username'))->toBe('Fallback Owner');
    expect($list->json('data.0.messages_count'))->toBe(0);

    $this->actingAs($admin, 'admin')
        ->getJson("/api/admin/ngls/{$ngl->id}")
        ->assertOk()
        ->assertJsonStructure([
            'message',
            'data' => [
                'id',
                'title',
                'type',
                'status',
                'owner' => ['id', 'username', 'email'],
                'messages_count',
                'description',
                'slug',
                'created_at',
                'updated_at',
            ],
        ]);

    $this->actingAs($admin, 'admin')
        ->patchJson("/api/admin/ngls/{$ngl->id}/status", ['status' => 'inactive'])
        ->assertOk()
        ->assertJsonStructure([
            'message',
            'data' => [
                'id',
                'title',
                'type',
                'status',
                'owner' => ['id', 'username'],
                'messages_count',
                'created_at',
                'updated_at',
            ],
        ]);
});
