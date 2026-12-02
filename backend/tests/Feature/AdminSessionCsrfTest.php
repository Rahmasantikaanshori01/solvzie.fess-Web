<?php

use App\Models\Admin;
use App\Models\Ngl;
use App\Models\User;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Session\TokenMismatchException;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function createCsrfTestAdmin(): Admin
{
    return Admin::create([
        'username' => 'csrf_admin@solvzie.test',
        'password' => Hash::make('secret123'),
        'is_active' => true,
    ]);
}

it('authenticates admin via session, fetches csrf token, updates user and ngl status, and logs out cleanly', function () {
    $admin = createCsrfTestAdmin();
    $user = User::factory()->create(['status' => 'active']);
    $ngl = Ngl::factory()->create(['user_id' => $user->id, 'status' => 'active']);

    $csrf1 = $this->getJson('/api/admin/csrf-token')->assertOk()->json('csrf_token');
    expect($csrf1)->toBeString()->not->toBeEmpty();

    $this->withHeader('X-CSRF-TOKEN', $csrf1)
        ->postJson('/api/admin/login', [
            'username' => $admin->username,
            'password' => 'secret123',
        ])
        ->assertOk()
        ->assertJsonPath('message', 'Login berhasil');

    $this->getJson('/api/admin/me')
        ->assertOk()
        ->assertJsonPath('data.username', $admin->username);

    $csrfAfterLogin = $this->getJson('/api/admin/csrf-token')->assertOk()->json('csrf_token');
    expect($csrfAfterLogin)->toBe(session()->token());

    $this->withHeader('X-CSRF-TOKEN', $csrfAfterLogin)
        ->patchJson("/api/admin/users/{$user->id}/status", ['status' => 'inactive'])
        ->assertOk()
        ->assertJsonPath('data.status', 'inactive');

    $this->withHeader('X-CSRF-TOKEN', $csrfAfterLogin)
        ->patchJson("/api/admin/ngls/{$ngl->id}/status", ['status' => 'inactive'])
        ->assertOk()
        ->assertJsonPath('data.status', 'inactive');

    expect($user->fresh()->status)->toBe('inactive');
    expect($ngl->fresh()->status)->toBe('inactive');

    $this->withHeader('X-CSRF-TOKEN', $csrfAfterLogin)
        ->postJson('/api/admin/logout')
        ->assertOk()
        ->assertJsonPath('message', 'Logout Admin berhasil');

    $this->getJson('/api/admin/me')->assertStatus(401);
    $this->patchJson("/api/admin/users/{$user->id}/status", ['status' => 'active'])->assertStatus(401);
    $this->patchJson("/api/admin/ngls/{$ngl->id}/status", ['status' => 'active'])->assertStatus(401);
});

it('rejects invalid csrf token without changing user or ngl status', function () {
    $admin = createCsrfTestAdmin();
    $user = User::factory()->create(['status' => 'active']);
    $ngl = Ngl::factory()->create(['user_id' => $user->id, 'status' => 'active']);

    $this->actingAs($admin, 'admin');
    $request = \Illuminate\Http\Request::create(
        "/api/admin/users/{$user->id}/status",
        'PATCH',
        ['status' => 'inactive'],
    );
    $request->setLaravelSession(app('session.store'));
    $request->headers->set('X-CSRF-TOKEN', 'invalid-csrf-token');

    $middleware = new class(app(), app(\Illuminate\Contracts\Encryption\Encrypter::class)) extends ValidateCsrfToken {
        protected function runningUnitTests(): bool
        {
            return false;
        }
    };

    expect(fn () => $middleware->handle($request, fn () => response()->noContent()))
        ->toThrow(TokenMismatchException::class);

    expect($user->fresh()->status)->toBe('active');
    expect($ngl->fresh()->status)->toBe('active');
});
