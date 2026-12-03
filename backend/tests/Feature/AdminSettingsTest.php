<?php

use App\Models\ActivityLog;
use App\Models\Admin;
use App\Models\PlatformSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function createSettingsAdmin(bool $isActive = true): Admin
{
    return Admin::create([
        'username' => 'settings_admin@solvzie.test',
        'password' => Hash::make('secret123'),
        'is_active' => $isActive,
    ]);
}

it('returns 401 when unauthenticated and 403 for non-admin or inactive admin', function () {
    $regularUser = User::factory()->create();
    $inactiveAdmin = createSettingsAdmin(false);

    $this->getJson('/api/admin/settings')->assertStatus(401);
    $this->putJson('/api/admin/settings', [
        'app_name' => 'Solvzie.fess',
        'description' => 'Platform NGL',
        'notifications_enabled' => true,
    ])->assertStatus(401);

    $this->actingAs($regularUser, 'web')
        ->getJson('/api/admin/settings')
        ->assertStatus(403);
    $this->actingAs($regularUser, 'web')
        ->putJson('/api/admin/settings', [
            'app_name' => 'Solvzie.fess',
            'description' => 'Platform NGL',
            'notifications_enabled' => true,
        ])
        ->assertStatus(403);

    $this->actingAs($inactiveAdmin, 'admin')
        ->getJson('/api/admin/settings')
        ->assertStatus(403);
});

it('initializes default platform settings on first GET without duplicating rows', function () {
    $admin = createSettingsAdmin();

    expect(PlatformSetting::count())->toBe(0);

    $first = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/settings')
        ->assertOk()
        ->assertJsonStructure([
            'message',
            'data' => [
                'app_name',
                'description',
                'notifications_enabled',
                'updated_at',
            ],
        ])
        ->assertJsonPath('data.app_name', 'Solvzie.fess')
        ->assertJsonPath('data.description', 'Platform NGL dan pesan anonim.')
        ->assertJsonPath('data.notifications_enabled', true);

    expect($first->json('message'))->toBe('Pengaturan platform berhasil diambil');
    expect(PlatformSetting::count())->toBe(1);

    $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/settings')
        ->assertOk();

    expect(PlatformSetting::count())->toBe(1);
});

it('updates platform settings, records activity log, and validates input', function () {
    $admin = createSettingsAdmin();

    // Invalid input must fail with 422 and must NOT record activity log
    $this->actingAs($admin, 'admin')
        ->putJson('/api/admin/settings', [
            'app_name' => 'A',
            'description' => '',
            'notifications_enabled' => 'not-a-boolean',
        ])
        ->assertStatus(422);

    expect(ActivityLog::where('activity', 'Ubah Pengaturan Platform')->count())->toBe(0);

    // Valid update persists to DB and records activity log
    $response = $this->actingAs($admin, 'admin')
        ->putJson('/api/admin/settings', [
            'app_name' => 'Solvzie Fess v2',
            'description' => 'Platform pesan anonim generasi baru.',
            'notifications_enabled' => false,
        ])
        ->assertOk()
        ->assertJsonPath('message', 'Pengaturan platform berhasil disimpan')
        ->assertJsonPath('data.app_name', 'Solvzie Fess v2')
        ->assertJsonPath('data.description', 'Platform pesan anonim generasi baru.')
        ->assertJsonPath('data.notifications_enabled', false);

    expect(PlatformSetting::count())->toBe(1);
    $setting = PlatformSetting::firstOrFail();
    expect($setting->app_name)->toBe('Solvzie Fess v2');
    expect($setting->description)->toBe('Platform pesan anonim generasi baru.');
    expect($setting->notifications_enabled)->toBeFalse();

    // ActivityLog recorded
    $log = ActivityLog::where('activity', 'Ubah Pengaturan Platform')->first();
    expect($log)->not->toBeNull();
    expect($log->actor_type)->toBe('admin');
    expect($log->actor_id)->toBe($admin->id);
    expect($log->target)->toBe("PlatformSetting #{$setting->id}");
});
