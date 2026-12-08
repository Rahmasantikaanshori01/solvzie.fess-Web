<?php

use App\Models\Admin;
use App\Models\Message;
use App\Models\Ngl;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function createDashboardTestAdmin(bool $active = true): Admin
{
    return Admin::create([
        'username' => $active ? 'dash-admin@solvzie.test' : 'dash-inactive@solvzie.test',
        'password' => Hash::make('secret123'),
        'is_active' => $active,
    ]);
}

it('returns 401 when unauthenticated and 403 for non-admin or inactive admin', function () {
    $this->getJson('/api/admin/dashboard')->assertStatus(401);

    $user = User::factory()->create();
    $this->actingAs($user, 'web')
        ->getJson('/api/admin/dashboard')
        ->assertStatus(403);

    $inactiveAdmin = createDashboardTestAdmin(false);
    $this->actingAs($inactiveAdmin, 'admin')
        ->getJson('/api/admin/dashboard')
        ->assertStatus(403);
});

it('returns zero counts and empty activities when database has no real user data', function () {
    $admin = createDashboardTestAdmin();

    $response = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/dashboard?period=7d&chart_range=this_month')
        ->assertOk();

    $response
        ->assertJsonPath('data.total_users', 0)
        ->assertJsonPath('data.total_ngl', 0)
        ->assertJsonPath('data.total_messages', 0)
        ->assertJsonPath('data.trend.users', 0)
        ->assertJsonPath('data.trend.ngl', 0)
        ->assertJsonPath('data.trend.messages', 0)
        ->assertJsonPath('data.recent_activities', []);

    $series = $response->json('data.activity_series');
    expect($series)->toHaveCount(6);
    foreach ($series as $point) {
        expect($point['value'])->toBe(0);
    }
});

it('returns exact real database counts, yearly series, and recent activities without dummy values', function () {
    $admin = createDashboardTestAdmin();

    $user = User::factory()->create([
        'username' => 'RahmaSantika',
        'name' => 'RahmaSantika',
    ]);

    $activeNgl = Ngl::factory()->create([
        'user_id' => $user->id,
        'title' => 'Rahma',
        'slug' => 'rahma',
    ]);

    $deletedNgl = Ngl::factory()->create([
        'user_id' => $user->id,
        'title' => 'Deleted',
        'slug' => 'deleted-ngl',
    ]);
    $deletedNgl->delete();

    Message::factory()->create([
        'ngl_id' => $activeNgl->id,
    ]);

    $monthResponse = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/dashboard?period=30d&chart_range=this_month')
        ->assertOk();

    $monthResponse
        ->assertJsonPath('data.total_users', 1)
        ->assertJsonPath('data.total_ngl', 1)
        ->assertJsonPath('data.total_messages', 1)
        ->assertJsonPath('data.trend.users', 100)
        ->assertJsonPath('data.trend.ngl', 100)
        ->assertJsonPath('data.trend.messages', 100);

    $recent = $monthResponse->json('data.recent_activities');
    expect($recent)->toHaveCount(3);
    expect(collect($recent)->pluck('type')->all())
        ->toContain('user', 'ngl', 'message');

    $yearResponse = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/dashboard?period=7d&chart_range=this_year')
        ->assertOk();

    $yearSeries = $yearResponse->json('data.activity_series');
    expect($yearSeries)->toHaveCount(12);
    expect(collect($yearSeries)->sum('value'))->toBe(3);
});

