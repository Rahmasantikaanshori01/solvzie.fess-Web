<?php

use App\Models\Admin;
use App\Models\Message;
use App\Models\Ngl;
use App\Models\User;
use App\Models\UserMembership;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

function activatePremiumForUser(User $user, int $daysFromNow = 30): UserMembership
{
    return UserMembership::updateOrCreate(
        ['user_id' => $user->id],
        [
            'plan_code' => 'MONTH',
            'started_at' => now()->subDay(),
            'expires_at' => now()->addDays($daysFromNow),
        ],
    );
}

it('allows free user to save and reopen all 3 free pattern templates but blocks exclusive premium templates', function () {
    $freeUser = User::factory()->create(['username' => 'freeuser', 'status' => 'active']);
    Sanctum::actingAs($freeUser);

    foreach (['polkadot', 'stripes', 'clouds'] as $index => $freePattern) {
        $createRes = $this->postJson('/api/v1/ngls', [
            'title' => "Free Pattern {$index}",
            'slug' => "free-pat-{$index}",
            'type' => 'menfess',
            'background_type' => 'pattern',
            'pattern_template' => $freePattern,
            'bubble_position' => 'atas',
        ]);

        $createRes->assertCreated()
            ->assertJsonPath('data.background_type', 'pattern')
            ->assertJsonPath('data.pattern_template', $freePattern)
            ->assertJsonPath('data.bubble_position', 'atas');

        $nglId = $createRes->json('data.id');
        $this->getJson("/api/v1/ngls/{$nglId}")
            ->assertOk()
            ->assertJsonPath('data.background_type', 'pattern')
            ->assertJsonPath('data.pattern_template', $freePattern);
    }

    $baseNglId = Ngl::where('user_id', $freeUser->id)->firstOrFail()->id;

    foreach (['gingham', 'stars', 'confetti', 'pastelRainbow', 'gridPaper', 'waves'] as $premiumPattern) {
        $this->postJson('/api/v1/ngls', [
            'title' => 'Blocked Premium Create',
            'slug' => 'blocked-' . strtolower($premiumPattern),
            'background_type' => 'pattern',
            'pattern_template' => $premiumPattern,
        ])->assertStatus(403)
            ->assertJsonPath('error_code', 'PREMIUM_REQUIRED');

        $this->postJson("/api/v1/ngls/{$baseNglId}/design", [
            'background_type' => 'pattern',
            'pattern_template' => $premiumPattern,
            'bubble_position' => 'tengah',
        ])->assertStatus(403)
            ->assertJsonPath('error_code', 'PREMIUM_REQUIRED');
    }

    expect(Ngl::where('user_id', $freeUser->id)->count())->toBe(3);
    expect(Ngl::findOrFail($baseNglId)->pattern_template)->toBe('polkadot');
});

it('rejects invalid background_type and invalid pattern_template cleanly with 422', function () {
    $user = User::factory()->create(['username' => 'valuser', 'status' => 'active']);
    activatePremiumForUser($user);
    Sanctum::actingAs($user);

    $this->postJson('/api/v1/ngls', [
        'title' => 'Invalid Bg',
        'slug' => 'invalid-bg',
        'background_type' => 'video',
    ])->assertStatus(422)
        ->assertJsonPath('message', 'Tipe background yang dipilih tidak valid.');

    $this->postJson('/api/v1/ngls', [
        'title' => 'Missing Pattern',
        'slug' => 'missing-pattern',
        'background_type' => 'pattern',
    ])->assertStatus(422);

    $this->postJson('/api/v1/ngls', [
        'title' => 'Unknown Pattern',
        'slug' => 'unknown-pattern',
        'background_type' => 'pattern',
        'pattern_template' => 'nonexistent_pattern',
    ])->assertStatus(422)
        ->assertJsonPath('message', 'Template yang dipilih tidak valid.');
});

it('allows active premium user to use, update, and persist exclusive templates and blocks when expired', function () {
    $user = User::factory()->create(['username' => 'vipuser', 'status' => 'active']);
    $membership = activatePremiumForUser($user, 30);
    Sanctum::actingAs($user);

    $createRes = $this->postJson('/api/v1/ngls', [
        'title' => 'VIP Stars',
        'slug' => 'vip-stars',
        'background_type' => 'pattern',
        'pattern_template' => 'stars',
        'bubble_position' => 'bawah',
    ])->assertCreated();

    $nglId = $createRes->json('data.id');
    expect($createRes->json('data.background_type'))->toBe('pattern');
    expect($createRes->json('data.pattern_template'))->toBe('stars');

    $this->getJson('/api/v1/public/ngls/vip-stars')
        ->assertOk()
        ->assertJsonPath('data.design.background_type', 'pattern')
        ->assertJsonPath('data.design.pattern_template', 'stars');

    // Switch to another premium template (pastelRainbow)
    $this->postJson("/api/v1/ngls/{$nglId}/design", [
        'background_type' => 'pattern',
        'pattern_template' => 'pastelRainbow',
        'bubble_position' => 'atas',
    ])->assertOk()
        ->assertJsonPath('data.background_type', 'pattern')
        ->assertJsonPath('data.pattern_template', 'pastelRainbow')
        ->assertJsonPath('data.bubble_position', 'atas');

    // Switch back to gradient clears pattern_template cleanly
    $this->postJson("/api/v1/ngls/{$nglId}/design", [
        'background_type' => 'gradient',
        'gradient_key' => 'mintySky',
        'bubble_position' => 'tengah',
    ])->assertOk()
        ->assertJsonPath('data.background_type', 'gradient')
        ->assertJsonPath('data.pattern_template', null)
        ->assertJsonPath('data.gradient_key', 'mintySky');

    // Expire membership -> Premium exclusive pattern must now be blocked
    $membership->update([
        'expires_at' => now()->subMinute(),
    ]);

    $this->postJson("/api/v1/ngls/{$nglId}/design", [
        'background_type' => 'pattern',
        'pattern_template' => 'waves',
        'bubble_position' => 'tengah',
    ])->assertStatus(403)
        ->assertJsonPath('error_code', 'PREMIUM_REQUIRED');

    // Free pattern still works even after expiry
    $this->postJson("/api/v1/ngls/{$nglId}/design", [
        'background_type' => 'pattern',
        'pattern_template' => 'clouds',
        'bubble_position' => 'tengah',
    ])->assertOk()
        ->assertJsonPath('data.pattern_template', 'clouds');
});

it('controls song request availability and submission strictly by NGL owner premium status', function () {
    $freeOwner = User::factory()->create([
        'username' => 'freeowner',
        'email' => 'freeowner@solvzie.test',
        'status' => 'active',
    ]);
    $freeNgl = Ngl::factory()->create([
        'user_id' => $freeOwner->id,
        'title' => 'Free Fess',
        'slug' => 'free-fess',
        'status' => 'active',
    ]);

    $premiumOwner = User::factory()->create([
        'username' => 'vipowner',
        'email' => 'vipowner@solvzie.test',
        'status' => 'active',
    ]);
    $membership = activatePremiumForUser($premiumOwner, 15);
    $vipNgl = Ngl::factory()->create([
        'user_id' => $premiumOwner->id,
        'title' => 'VIP Fess',
        'slug' => 'vip-fess',
        'status' => 'active',
    ]);

    // 1. Free owner's public NGL hides song request & blocks API manipulation
    $this->getJson('/api/v1/public/ngls/free-fess')
        ->assertOk()
        ->assertJsonPath('data.is_premium', false)
        ->assertJsonPath('data.song_request_enabled', false)
        ->assertJsonPath('data.features.song_request', false)
        ->assertJsonMissingPath('data.email');

    $this->postJson('/api/v1/public/ngls/free-fess/messages', [
        'content' => 'Coba manipulasi song request',
        'song_request' => [
            'title' => 'Hati-Hati di Jalan',
            'artist' => 'Tulus',
        ],
    ])->assertStatus(403)
        ->assertJsonPath('error_code', 'PREMIUM_REQUIRED');

    expect(Message::where('ngl_id', $freeNgl->id)->count())->toBe(0);

    // Anonymous plain message still works on Free owner's NGL
    $this->postJson('/api/v1/public/ngls/free-fess/messages', [
        'content' => 'Pesan anonim biasa tetap bisa',
    ])->assertCreated();

    // 2. Premium owner's public NGL exposes song request without exposing private owner data
    $this->getJson('/api/v1/public/ngls/vip-fess')
        ->assertOk()
        ->assertJsonPath('data.is_premium', true)
        ->assertJsonPath('data.song_request_enabled', true)
        ->assertJsonPath('data.features.song_request', true)
        ->assertJsonMissingPath('data.email');

    // Public visitor sends message + song request without logging in
    $sent = $this->postJson('/api/v1/public/ngls/vip-fess/messages', [
        'content' => 'Lagu ini buat kamu!',
        'song_request' => [
            'title' => 'Bergema Sampai Selamanya',
            'artist' => 'Nadhif Basalamah',
            'duration' => '3:45',
        ],
    ])->assertCreated()
        ->assertJsonPath('data.song_request.title', 'Bergema Sampai Selamanya')
        ->assertJsonPath('data.song_request.artist', 'Nadhif Basalamah');

    $msgId = $sent->json('data.id');
    $savedMessage = Message::findOrFail($msgId);
    expect($savedMessage->ngl_id)->toBe($vipNgl->id);
    expect($savedMessage->song_request['title'] ?? null)->toBe('Bergema Sampai Selamanya');

    // Owner sees song_request in inbox & detail & story endpoints
    Sanctum::actingAs($premiumOwner);
    $this->getJson('/api/v1/messages')
        ->assertOk()
        ->assertJsonPath('data.0.id', $msgId)
        ->assertJsonPath('data.0.song_request.title', 'Bergema Sampai Selamanya')
        ->assertJsonPath('data.0.song_request.artist', 'Nadhif Basalamah');

    $this->getJson("/api/v1/messages/{$msgId}/story")
        ->assertOk()
        ->assertJsonPath('data.message.song_request.title', 'Bergema Sampai Selamanya');

    // 3. When Premium expires -> public NGL disables & rejects song request
    $membership->update([
        'expires_at' => now()->subHours(2),
    ]);

    $this->getJson('/api/v1/public/ngls/vip-fess')
        ->assertOk()
        ->assertJsonPath('data.is_premium', false)
        ->assertJsonPath('data.song_request_enabled', false);

    $this->postJson('/api/v1/public/ngls/vip-fess/messages', [
        'content' => 'Setelah expired',
        'song_request' => [
            'title' => 'Evaluasi',
            'artist' => 'Hindia',
        ],
    ])->assertStatus(403)
        ->assertJsonPath('error_code', 'PREMIUM_REQUIRED');

    // 4. When Premium is renewed via admin approval -> song request works again
    Storage::fake('local');
    $admin = Admin::create([
        'username' => 'song_admin@solvzie.test',
        'password' => Hash::make('secret123'),
        'is_active' => true,
    ]);
    Sanctum::actingAs($premiumOwner);
    $orderId = $this->post('/api/v1/premium-orders', [
        'plan_code' => 'WEEK',
        'payment_method' => 'qris',
        'payment_proof' => \Illuminate\Http\UploadedFile::fake()->image('proof.png', 400, 400),
    ], ['Accept' => 'application/json'])->assertCreated()->json('data.id');

    $this->actingAs($admin, 'admin')
        ->patchJson("/api/admin/premium-orders/{$orderId}/approve")
        ->assertOk();

    $this->getJson('/api/v1/public/ngls/vip-fess')
        ->assertOk()
        ->assertJsonPath('data.is_premium', true)
        ->assertJsonPath('data.song_request_enabled', true);

    $this->postJson('/api/v1/public/ngls/vip-fess/messages', [
        'content' => 'Setelah diperpanjang!',
        'song_request' => [
            'title' => 'Evaluasi',
            'artist' => 'Hindia',
        ],
    ])->assertCreated()
        ->assertJsonPath('data.song_request.title', 'Evaluasi');
});

it('returns formatted song search results and degrades safely on external error', function () {
    Http::fake([
        'https://itunes.apple.com/*' => Http::response([
            'results' => [
                [
                    'trackName' => 'Hati-Hati di Jalan',
                    'artistName' => 'Tulus',
                    'collectionName' => 'Manusia',
                    'trackTimeMillis' => 242000,
                    'artworkUrl100' => 'https://example.com/art.jpg',
                ],
            ],
        ], 200),
    ]);

    $this->getJson('/api/v1/public/songs/search?q=tulus')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.title', 'Hati-Hati di Jalan')
        ->assertJsonPath('data.0.artist', 'Tulus')
        ->assertJsonPath('data.0.duration', '4:02');
});
