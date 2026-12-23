<?php

use App\Models\ActivityLog;
use App\Models\Admin;
use App\Models\PremiumOrder;
use App\Models\User;
use App\Models\UserMembership;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

function createMembershipAdmin(bool $isActive = true, string $username = 'membership_admin@solvzie.test'): Admin
{
    return Admin::create([
        'username' => $username,
        'password' => Hash::make('secret123'),
        'is_active' => $isActive,
    ]);
}

function createFakeProof(string $name = 'proof.png'): UploadedFile
{
    return UploadedFile::fake()->image($name, 600, 800);
}

it('gives a new user FREE membership status by default', function () {
    $user = User::factory()->create(['status' => 'active']);
    Sanctum::actingAs($user);

    $response = $this->getJson('/api/v1/membership');

    $response->assertOk()
        ->assertJsonPath('data.plan_code', 'FREE')
        ->assertJsonPath('data.is_premium', false)
        ->assertJsonPath('data.is_expired', false)
        ->assertJsonPath('data.expires_at', null);

    expect(UserMembership::where('user_id', $user->id)->count())->toBe(1);
});

it('lists configured membership plans with official prices and durations', function () {
    $user = User::factory()->create(['status' => 'active']);
    Sanctum::actingAs($user);

    $this->getJson('/api/v1/membership/plans')
        ->assertOk()
        ->assertJsonFragment(['code' => 'FREE', 'price' => 0, 'duration_days' => null, 'purchasable' => false])
        ->assertJsonFragment(['code' => 'WEEK', 'price' => 10000, 'duration_days' => 7, 'purchasable' => true])
        ->assertJsonFragment(['code' => 'MONTH', 'price' => 35000, 'duration_days' => 30, 'purchasable' => true]);
});

it('rejects attempts to purchase FREE plan', function () {
    Storage::fake('local');
    $user = User::factory()->create(['status' => 'active']);
    Sanctum::actingAs($user);

    $this->post('/api/v1/premium-orders', [
        'plan_code' => 'FREE',
        'payment_method' => 'qris',
        'payment_proof' => createFakeProof(),
    ], ['Accept' => 'application/json'])->assertStatus(422);

    expect(PremiumOrder::count())->toBe(0);
});

it('ignores tampered amount and duration_days from client input', function () {
    Storage::fake('local');
    $user = User::factory()->create(['status' => 'active']);
    Sanctum::actingAs($user);

    $response = $this->post('/api/v1/premium-orders', [
        'plan_code' => 'WEEK',
        'payment_method' => 'bank',
        'amount' => 1,
        'duration_days' => 999,
        'payment_proof' => createFakeProof('bukti.jpg'),
    ], ['Accept' => 'application/json']);

    $response->assertCreated()
        ->assertJsonPath('data.plan_code', 'WEEK')
        ->assertJsonPath('data.amount', 10000)
        ->assertJsonPath('data.duration_days', 7)
        ->assertJsonPath('data.status', 'pending');

    $order = PremiumOrder::firstOrFail();
    expect($order->amount)->toBe(10000);
    expect($order->duration_days)->toBe(7);
    expect($order->payment_proof)->toStartWith("premium-proofs/{$user->id}/");
    Storage::disk('local')->assertExists($order->payment_proof);

    // Membership remains FREE while order is pending
    $this->getJson('/api/v1/membership')
        ->assertOk()
        ->assertJsonPath('data.plan_code', 'FREE')
        ->assertJsonPath('data.is_premium', false);
});

it('rejects order creation without payment proof', function () {
    Storage::fake('local');
    $user = User::factory()->create(['status' => 'active']);
    Sanctum::actingAs($user);

    $this->postJson('/api/v1/premium-orders', [
        'plan_code' => 'MONTH',
        'payment_method' => 'qris',
    ])->assertStatus(422)
        ->assertJsonValidationErrors(['payment_proof']);

    expect(PremiumOrder::count())->toBe(0);
});

it('prevents users from viewing another user order or payment proof', function () {
    Storage::fake('local');
    $owner = User::factory()->create(['status' => 'active']);
    $other = User::factory()->create(['status' => 'active']);

    Sanctum::actingAs($owner);
    $orderId = $this->post('/api/v1/premium-orders', [
        'plan_code' => 'WEEK',
        'payment_method' => 'qris',
        'payment_proof' => createFakeProof(),
    ], ['Accept' => 'application/json'])->assertCreated()->json('data.id');

    Sanctum::actingAs($other);
    $this->getJson('/api/v1/premium-orders')
        ->assertOk()
        ->assertJsonCount(0, 'data');

    $this->getJson("/api/v1/premium-orders/{$orderId}")->assertNotFound();
    $this->get("/api/v1/premium-orders/{$orderId}/proof")->assertNotFound();
});

it('allows active admin to view pending orders and approve an order', function () {
    Storage::fake('local');
    $user = User::factory()->create(['status' => 'active']);
    $admin = createMembershipAdmin(true);

    Sanctum::actingAs($user);
    $orderId = $this->post('/api/v1/premium-orders', [
        'plan_code' => 'WEEK',
        'payment_method' => 'bank',
        'payment_proof' => createFakeProof(),
    ], ['Accept' => 'application/json'])->assertCreated()->json('data.id');

    $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/premium-orders?status=pending')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $orderId);

    $this->actingAs($admin, 'admin')
        ->get("/api/admin/premium-orders/{$orderId}/proof")
        ->assertOk();

    $this->actingAs($admin, 'admin')
        ->patchJson("/api/admin/premium-orders/{$orderId}/approve")
        ->assertOk()
        ->assertJsonPath('data.status', 'approved');

    $order = PremiumOrder::findOrFail($orderId);
    expect($order->reviewed_by)->toBe($admin->id);
    expect($order->activated_at)->not->toBeNull();
    expect($order->expires_at)->not->toBeNull();

    $membership = UserMembership::where('user_id', $user->id)->firstOrFail();
    expect($membership->plan_code)->toBe('WEEK');
    expect($membership->isPremiumActive())->toBeTrue();

    expect(ActivityLog::where('activity', 'Setujui Order Premium')->count())->toBe(1);
});

it('requires rejection_reason when admin rejects an order', function () {
    Storage::fake('local');
    $user = User::factory()->create(['status' => 'active']);
    $admin = createMembershipAdmin(true);

    Sanctum::actingAs($user);
    $orderId = $this->post('/api/v1/premium-orders', [
        'plan_code' => 'MONTH',
        'payment_method' => 'qris',
        'payment_proof' => createFakeProof(),
    ], ['Accept' => 'application/json'])->assertCreated()->json('data.id');

    $this->actingAs($admin, 'admin')
        ->patchJson("/api/admin/premium-orders/{$orderId}/reject", [])
        ->assertStatus(422)
        ->assertJsonValidationErrors(['rejection_reason']);

    $this->actingAs($admin, 'admin')
        ->patchJson("/api/admin/premium-orders/{$orderId}/reject", [
            'rejection_reason' => 'Bukti transfer buram.',
        ])
        ->assertOk()
        ->assertJsonPath('data.status', 'rejected')
        ->assertJsonPath('data.rejection_reason', 'Bukti transfer buram.');

    expect(ActivityLog::where('activity', 'Tolak Order Premium')->count())->toBe(1);
});

it('prevents reprocessing an already approved or rejected order', function () {
    Storage::fake('local');
    $user = User::factory()->create(['status' => 'active']);
    $admin = createMembershipAdmin(true);

    Sanctum::actingAs($user);
    $orderId = $this->post('/api/v1/premium-orders', [
        'plan_code' => 'WEEK',
        'payment_method' => 'qris',
        'payment_proof' => createFakeProof(),
    ], ['Accept' => 'application/json'])->assertCreated()->json('data.id');

    $this->actingAs($admin, 'admin')
        ->patchJson("/api/admin/premium-orders/{$orderId}/approve")
        ->assertOk();

    $this->actingAs($admin, 'admin')
        ->patchJson("/api/admin/premium-orders/{$orderId}/approve")
        ->assertStatus(409);

    $this->actingAs($admin, 'admin')
        ->patchJson("/api/admin/premium-orders/{$orderId}/reject", [
            'rejection_reason' => 'Sudah disetujui sebelumnya.',
        ])
        ->assertStatus(409);
});

it('extends active premium duration from previous expires_at', function () {
    Storage::fake('local');
    $user = User::factory()->create(['status' => 'active']);
    $admin = createMembershipAdmin(true);

    $initialExpiry = now()->addDays(5)->startOfSecond();
    UserMembership::create([
        'user_id' => $user->id,
        'plan_code' => 'WEEK',
        'started_at' => now()->subDays(2),
        'expires_at' => $initialExpiry,
    ]);

    Sanctum::actingAs($user);
    $orderId = $this->post('/api/v1/premium-orders', [
        'plan_code' => 'MONTH',
        'payment_method' => 'bank',
        'payment_proof' => createFakeProof(),
    ], ['Accept' => 'application/json'])->assertCreated()->json('data.id');

    $this->actingAs($admin, 'admin')
        ->patchJson("/api/admin/premium-orders/{$orderId}/approve")
        ->assertOk();

    $membership = UserMembership::where('user_id', $user->id)->firstOrFail();
    expect($membership->plan_code)->toBe('MONTH');
    expect($membership->expires_at?->toDateTimeString())->toBe($initialExpiry->copy()->addDays(30)->toDateTimeString());
});

it('returns effective FREE status when premium membership is expired', function () {
    $user = User::factory()->create(['status' => 'active']);
    UserMembership::create([
        'user_id' => $user->id,
        'plan_code' => 'WEEK',
        'started_at' => now()->subDays(10),
        'expires_at' => now()->subDays(3),
    ]);

    Sanctum::actingAs($user);
    $this->getJson('/api/v1/membership')
        ->assertOk()
        ->assertJsonPath('data.plan_code', 'FREE')
        ->assertJsonPath('data.is_premium', false)
        ->assertJsonPath('data.is_expired', true)
        ->assertJsonPath('data.remaining_days', 0);
});

it('blocks inactive user and inactive admin from protected endpoints', function () {
    $inactiveUser = User::factory()->create(['status' => 'inactive']);
    Sanctum::actingAs($inactiveUser);

    $this->getJson('/api/v1/membership')->assertStatus(403);
    $this->getJson('/api/v1/premium-orders')->assertStatus(403);

    $inactiveAdmin = createMembershipAdmin(false, 'inactive_admin@solvzie.test');
    $this->actingAs($inactiveAdmin, 'admin')
        ->getJson('/api/admin/premium-orders')
        ->assertStatus(403);

    $this->actingAs($inactiveAdmin, 'admin')
        ->getJson('/api/admin/users')
        ->assertStatus(403);
});
