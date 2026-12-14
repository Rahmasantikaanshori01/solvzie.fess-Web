<?php

use App\Models\Message;
use App\Models\Ngl;
use App\Models\User;
use App\Models\UserDeviceToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Http;

uses(RefreshDatabase::class);

function configureFakeFcmCredentials(): void
{
    $clientEmail = 'firebase-adminsdk@solvzie-test-project.iam.gserviceaccount.com';
    $cacheKey = 'fcm_oauth_access_token_' . sha1($clientEmail);

    $configOptions = [
        'private_key_bits' => 2048,
        'private_key_type' => OPENSSL_KEYTYPE_RSA,
    ];
    foreach (['C:/xampp/php/extras/openssl/openssl.cnf', 'C:/xampp/apache/conf/openssl.cnf'] as $cnf) {
        if (is_file($cnf)) {
            $configOptions['config'] = $cnf;
            break;
        }
    }

    $privateKeyPem = '';
    $resource = @openssl_pkey_new($configOptions);
    if ($resource !== false && @openssl_pkey_export($resource, $privateKeyPem, null, $configOptions)) {
        Cache::forget($cacheKey);
    } else {
        // Fallback jika environment PHP lokal tidak memiliki openssl.cnf untuk generate RSA key baru.
        $privateKeyPem = 'placeholder-key-when-cached-oauth-used';
        Cache::put($cacheKey, 'fake-google-oauth-token', 3600);
    }

    Config::set('services.fcm.enabled', true);
    Config::set('services.fcm.project_id', 'solvzie-test-project');
    Config::set('services.fcm.credentials_json', json_encode([
        'type' => 'service_account',
        'project_id' => 'solvzie-test-project',
        'client_email' => $clientEmail,
        'private_key' => $privateKeyPem,
    ]));
}

it('requires authentication for device token endpoints and transfers ownership on same device', function () {
    $this->postJson('/api/v1/device-tokens', [
        'fcm_token' => 'device-token-sample-123456',
    ])->assertStatus(401);

    $this->deleteJson('/api/v1/device-tokens', [
        'fcm_token' => 'device-token-sample-123456',
    ])->assertStatus(401);

    $userA = User::factory()->create(['username' => 'usera', 'status' => 'active']);
    $tokenA = $userA->createToken('hp-a')->plainTextToken;

    // Daftar dua kali dengan token sama -> tidak duplikat.
    $this->withToken($tokenA)
        ->postJson('/api/v1/device-tokens', [
            'fcm_token' => 'shared-phone-fcm-token-123456',
            'platform' => 'android',
            'device_name' => 'Pixel 8',
        ])
        ->assertOk()
        ->assertJsonPath('data.is_active', true);

    $this->withToken($tokenA)
        ->postJson('/api/v1/device-tokens', [
            'fcm_token' => 'shared-phone-fcm-token-123456',
            'platform' => 'android',
        ])
        ->assertOk();

    expect(UserDeviceToken::query()->count())->toBe(1);
    expect(UserDeviceToken::query()->first()->user_id)->toBe($userA->id);

    // User B login di HP yang sama -> kepemilikan token dialihkan ke User B.
    app('auth')->forgetGuards();
    $userB = User::factory()->create(['username' => 'userb', 'status' => 'active']);
    $tokenB = $userB->createToken('hp-a-userb')->plainTextToken;

    $this->withToken($tokenB)
        ->postJson('/api/v1/device-tokens', [
            'fcm_token' => 'shared-phone-fcm-token-123456',
            'platform' => 'android',
        ])
        ->assertOk();

    expect(UserDeviceToken::query()->count())->toBe(1);
    expect(UserDeviceToken::query()->first()->user_id)->toBe($userB->id);
});

it('sends fcm push notification to all active owner devices without leaking message body and handles logout isolation', function () {
    configureFakeFcmCredentials();

    Http::fake([
        'https://oauth2.googleapis.com/token' => Http::response([
            'access_token' => 'fake-google-oauth-token',
            'expires_in' => 3600,
        ], 200),
        'https://fcm.googleapis.com/v1/projects/solvzie-test-project/messages:send' => Http::response([
            'name' => 'projects/solvzie-test-project/messages/1',
        ], 200),
    ]);

    $owner = User::factory()->create(['username' => 'rahma', 'status' => 'active', 'notify_new_message' => true]);
    $otherUser = User::factory()->create(['username' => 'other', 'status' => 'active']);

    $ownerSessionA = $owner->createToken('hp-a')->plainTextToken;
    $ownerSessionB = $owner->createToken('hp-b')->plainTextToken;
    $otherSession = $otherUser->createToken('hp-other')->plainTextToken;

    $this->withToken($ownerSessionA)->postJson('/api/v1/device-tokens', [
        'fcm_token' => 'fcm-token-owner-device-a-111',
        'platform' => 'android',
    ])->assertOk();

    app('auth')->forgetGuards();
    $this->withToken($ownerSessionB)->postJson('/api/v1/device-tokens', [
        'fcm_token' => 'fcm-token-owner-device-b-222',
        'platform' => 'android',
    ])->assertOk();

    app('auth')->forgetGuards();
    $this->withToken($otherSession)->postJson('/api/v1/device-tokens', [
        'fcm_token' => 'fcm-token-other-user-333',
        'platform' => 'android',
    ])->assertOk();

    $ngl = Ngl::factory()->create([
        'user_id' => $owner->id,
        'title' => 'Tanya Rahma',
        'slug' => 'rahma',
        'status' => 'active',
    ]);

    $secretText = 'Ini rahasia banget dari pengirim anonim';
    $this->postJson('/api/v1/public/ngls/rahma/messages', [
        'text' => $secretText,
    ])->assertCreated();

    expect(Message::query()->where('ngl_id', $ngl->id)->count())->toBe(1);

    // 2 FCM calls untuk owner (device A & device B), bukan untuk otherUser.
    $fcmRequests = Http::recorded(
        fn (ClientRequest $request): bool => str_contains($request->url(), 'fcm.googleapis.com'),
    );
    expect($fcmRequests)->toHaveCount(2);

    $sentTokens = $fcmRequests
        ->map(fn (array $pair): ?string => $pair[0]->data()['message']['token'] ?? null)
        ->all();
    expect($sentTokens)->toContain('fcm-token-owner-device-a-111', 'fcm-token-owner-device-b-222');
    expect($sentTokens)->not->toContain('fcm-token-other-user-333');

    Http::assertSent(function (ClientRequest $request) use ($secretText): bool {
        if (!str_contains($request->url(), 'fcm.googleapis.com')) {
            return false;
        }
        $payload = $request->data();
        $title = $payload['message']['notification']['title'] ?? '';
        $body = $payload['message']['notification']['body'] ?? '';
        $targetToken = $payload['message']['token'] ?? '';

        return $title === 'Pesan Baru! 💌'
            && $body === 'Kamu mendapatkan pesan baru di Solvzie.fess.'
            && !str_contains($body, $secretText)
            && ($payload['message']['data']['route'] ?? null) === 'inbox'
            && $targetToken !== 'fcm-token-other-user-333';
    });

    // Logout Device A hanya menonaktifkan token Device A; Device B tetap aktif.
    app('auth')->forgetGuards();
    $this->withToken($ownerSessionA)
        ->postJson('/api/v1/auth/logout')
        ->assertOk();

    expect(UserDeviceToken::query()->where('token_hash', hash('sha256', 'fcm-token-owner-device-a-111'))->first()->is_active)->toBeFalse();
    expect(UserDeviceToken::query()->where('token_hash', hash('sha256', 'fcm-token-owner-device-b-222'))->first()->is_active)->toBeTrue();
});

it('does not send notification on validation failure or inactive ngl or disabled notification preference', function () {
    configureFakeFcmCredentials();
    Http::fake();

    $owner = User::factory()->create(['username' => 'kelas12', 'status' => 'active', 'notify_new_message' => true]);
    $session = $owner->createToken('hp')->plainTextToken;
    $this->withToken($session)->postJson('/api/v1/device-tokens', [
        'fcm_token' => 'fcm-token-kelas12-999999',
    ])->assertOk();

    Ngl::factory()->create([
        'user_id' => $owner->id,
        'slug' => 'kelas12-aktif',
        'status' => 'active',
    ]);
    Ngl::factory()->create([
        'user_id' => $owner->id,
        'slug' => 'kelas12-nonaktif',
        'status' => 'inactive',
    ]);

    // Pesan kosong -> 422 -> tidak ada FCM terkirim.
    $this->postJson('/api/v1/public/ngls/kelas12-aktif/messages', ['text' => '   '])
        ->assertStatus(422);

    // NGL nonaktif -> 403 -> tidak ada FCM terkirim.
    $this->postJson('/api/v1/public/ngls/kelas12-nonaktif/messages', ['text' => 'Halo'])
        ->assertStatus(403);

    // Pemilik mematikan notifikasi pesan baru -> pesan tersimpan 201, tapi FCM tidak dikirim.
    $owner->update(['notify_new_message' => false]);
    $this->postJson('/api/v1/public/ngls/kelas12-aktif/messages', ['text' => 'Pesan tanpa notif'])
        ->assertCreated();

    expect(Message::query()->count())->toBe(1);
    Http::assertNothingSent();
});

it('keeps message saved when fcm fails and deactivates unregistered fcm token', function () {
    configureFakeFcmCredentials();

    Http::fake([
        'https://oauth2.googleapis.com/token' => Http::response([
            'access_token' => 'fake-google-oauth-token',
            'expires_in' => 3600,
        ], 200),
        'https://fcm.googleapis.com/v1/projects/solvzie-test-project/messages:send' => Http::sequence()
            ->push([
                'error' => [
                    'code' => 404,
                    'status' => 'NOT_FOUND',
                    'message' => 'Requested entity was not found.',
                    'details' => [
                        ['errorCode' => 'UNREGISTERED'],
                    ],
                ],
            ], 404)
            ->push(['error' => ['message' => 'Internal server error']], 500),
    ]);

    $owner = User::factory()->create(['username' => 'sari', 'status' => 'active']);
    $session = $owner->createToken('hp')->plainTextToken;

    $this->withToken($session)->postJson('/api/v1/device-tokens', [
        'fcm_token' => 'dead-unregistered-token-111',
    ])->assertOk();
    $this->withToken($session)->postJson('/api/v1/device-tokens', [
        'fcm_token' => 'valid-token-server-500-222',
    ])->assertOk();

    $ngl = Ngl::factory()->create([
        'user_id' => $owner->id,
        'slug' => 'sari',
        'status' => 'active',
    ]);

    $this->postJson('/api/v1/public/ngls/sari/messages', [
        'text' => 'Tetap tersimpan walau FCM error',
    ])->assertCreated();

    expect(Message::query()->where('ngl_id', $ngl->id)->count())->toBe(1);
    expect(UserDeviceToken::query()->where('token_hash', hash('sha256', 'dead-unregistered-token-111'))->first()->is_active)->toBeFalse();
    expect(UserDeviceToken::query()->where('token_hash', hash('sha256', 'valid-token-server-500-222'))->first()->is_active)->toBeTrue();
});

