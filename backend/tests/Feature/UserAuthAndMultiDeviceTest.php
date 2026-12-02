<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

it('registers a user with hashed password and rejects duplicate username or email', function () {
    $response = $this->postJson('/api/v1/auth/register', [
        'username' => 'kelas12',
        'email' => 'Kelas12@Example.com',
        'password' => 'rahasia123',
        'password_confirmation' => 'rahasia123',
        'device_name' => 'Android Pixel',
    ]);

    $response->assertStatus(201)
        ->assertJsonStructure([
            'message',
            'data' => [
                'token',
                'token_type',
                'user' => ['id', 'username', 'email', 'avatar_url', 'notify_new_message', 'status'],
            ],
        ])
        ->assertJsonPath('data.user.username', 'kelas12')
        ->assertJsonPath('data.user.email', 'kelas12@example.com');

    $user = User::where('username', 'kelas12')->firstOrFail();
    expect($user->password)->not->toBe('rahasia123');
    expect(Hash::check('rahasia123', $user->password))->toBeTrue();

    // Reject duplicate username (case-insensitive)
    $this->postJson('/api/v1/auth/register', [
        'username' => 'KELAS12',
        'email' => 'lain@example.com',
        'password' => 'rahasia123',
        'password_confirmation' => 'rahasia123',
    ])->assertStatus(422);

    // Reject duplicate email (case-insensitive)
    $this->postJson('/api/v1/auth/register', [
        'username' => 'kelas12baru',
        'email' => 'kelas12@example.com',
        'password' => 'rahasia123',
        'password_confirmation' => 'rahasia123',
    ])->assertStatus(422);
});

it('supports concurrent multi-device login and single-device logout without kicking other devices', function () {
    User::create([
        'name' => 'kelas12',
        'username' => 'kelas12',
        'email' => 'kelas12@solvzie.fess',
        'password' => 'pass12345',
        'status' => 'active',
    ]);

    $loginA = $this->postJson('/api/v1/auth/login', [
        'username' => 'kelas12',
        'password' => 'pass12345',
        'device_name' => 'Perangkat A',
    ])->assertOk();

    $loginB = $this->postJson('/api/v1/auth/login', [
        'username' => 'kelas12',
        'password' => 'pass12345',
        'device_name' => 'Perangkat B',
    ])->assertOk();

    $tokenA = $loginA->json('data.token');
    $tokenB = $loginB->json('data.token');

    expect($tokenA)->not->toBe($tokenB);

    // Wrong password rejected
    $this->postJson('/api/v1/auth/login', [
        'username' => 'kelas12',
        'password' => 'salah-banget',
    ])->assertStatus(422);

    // Both devices are authenticated
    $this->withToken($tokenA)->getJson('/api/v1/auth/me')->assertOk()->assertJsonPath('data.username', 'kelas12');
    $this->withToken($tokenB)->getJson('/api/v1/auth/me')->assertOk()->assertJsonPath('data.username', 'kelas12');

    // Logout ONLY device A
    $this->withToken($tokenA)->postJson('/api/v1/auth/logout')->assertOk();

    // Clear auth cache between token checks in same test process
    app('auth')->forgetGuards();

    // Device A token is revoked
    $this->withToken($tokenA)->getJson('/api/v1/auth/me')->assertStatus(401);

    // Device B MUST stay logged in
    app('auth')->forgetGuards();
    $this->withToken($tokenB)->getJson('/api/v1/auth/me')->assertOk()->assertJsonPath('data.username', 'kelas12');
});

it('blocks inactive user from logging in or using existing token', function () {
    $user = User::create([
        'name' => 'suspended',
        'username' => 'suspended_user',
        'email' => 'suspended@example.com',
        'password' => 'pass12345',
        'status' => 'active',
    ]);

    $token = $user->createToken('Device A')->plainTextToken;

    $user->status = 'inactive';
    $user->save();

    $this->postJson('/api/v1/auth/login', [
        'username' => 'suspended_user',
        'password' => 'pass12345',
    ])->assertStatus(403);

    $this->withToken($token)->getJson('/api/v1/auth/me')->assertStatus(403);
});

it('returns generic success on forgot password regardless of whether email exists', function () {
    User::create([
        'name' => 'kelas12',
        'username' => 'kelas12',
        'email' => 'kelas12@example.com',
        'password' => 'pass12345',
        'status' => 'active',
    ]);

    $registered = $this->postJson('/api/v1/auth/forgot-password', [
        'email' => 'kelas12@example.com',
    ])->assertOk();

    $unregistered = $this->postJson('/api/v1/auth/forgot-password', [
        'email' => 'tidakada@example.com',
    ])->assertOk();

    expect($registered->json('message'))->toBe($unregistered->json('message'));
});
