<?php

use App\Models\Message;
use App\Models\Ngl;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

it('synchronizes profile, avatar, ngls, design, inbox read state, story published state, and archive across devices', function () {
    Storage::fake('public');

    // Create shared account kelas12 and login from Device A and Device B
    $user = User::create([
        'name' => 'kelas12',
        'username' => 'kelas12',
        'email' => 'kelas12@solvzie.fess',
        'password' => 'shared123',
        'status' => 'active',
    ]);

    $tokenA = $this->postJson('/api/v1/auth/login', [
        'username' => 'kelas12',
        'password' => 'shared123',
        'device_name' => 'Device A',
    ])->assertOk()->json('data.token');

    $tokenB = $this->postJson('/api/v1/auth/login', [
        'username' => 'kelas12',
        'password' => 'shared123',
        'device_name' => 'Device B',
    ])->assertOk()->json('data.token');

    // 1. Device A uploads profile avatar & updates notifications
    $avatarFile = UploadedFile::fake()->image('avatar.jpg', 200, 200);
    $this->withToken($tokenA)
        ->post('/api/v1/profile/avatar', ['avatar' => $avatarFile], ['Accept' => 'application/json'])
        ->assertOk()
        ->assertJsonStructure(['data' => ['avatar_url']]);

    $this->withToken($tokenA)
        ->patchJson('/api/v1/profile/notifications', ['notify_new_message' => false])
        ->assertOk();

    // 2. Device B fetches profile and sees avatar & notification setting
    app('auth')->forgetGuards();
    $profileB = $this->withToken($tokenB)->getJson('/api/v1/profile')->assertOk();
    expect($profileB->json('data.avatar_url'))->not->toBeNull();
    expect($profileB->json('data.notify_new_message'))->toBeFalse();

    // 3. Device A creates an NGL with uploaded photo design
    app('auth')->forgetGuards();
    $designFile = UploadedFile::fake()->image('template.png', 1080, 1920);
    $createNgl = $this->withToken($tokenA)
        ->post('/api/v1/ngls', [
            'title' => 'Fess Kelas 12 IPA',
            'slug' => 'kelas12-ipa',
            'type' => 'menfess',
            'background_type' => 'photo',
            'bubble_position' => 'atas',
            'design_image' => $designFile,
        ], ['Accept' => 'application/json'])
        ->assertStatus(201);

    $nglId = $createNgl->json('data.id');
    expect($createNgl->json('data.background_type'))->toBe('photo');
    expect($createNgl->json('data.bubble_position'))->toBe('atas');
    expect($createNgl->json('data.design_image_url'))->not->toBeNull();

    // 4. Device B sees the exact same NGL
    app('auth')->forgetGuards();
    $this->withToken($tokenB)
        ->getJson('/api/v1/ngls')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.slug', 'kelas12-ipa')
        ->assertJsonPath('data.0.background_type', 'photo');

    // 5. Public visitor sends an anonymous message via NGL Public
    $publicMsg = $this->postJson('/api/v1/public/ngls/kelas12-ipa/messages', [
        'content' => 'Semangat lulus bareng ya!',
    ])->assertStatus(201);
    $messageId = $publicMsg->json('data.id');

    // 6. Device B sees the unread message in Inbox
    app('auth')->forgetGuards();
    $this->withToken($tokenB)
        ->getJson('/api/v1/messages')
        ->assertOk()
        ->assertJsonPath('meta.unread', 1)
        ->assertJsonPath('data.0.id', $messageId)
        ->assertJsonPath('data.0.is_read', false);

    // 7. Device A opens & marks message read
    app('auth')->forgetGuards();
    $this->withToken($tokenA)
        ->patchJson("/api/v1/messages/{$messageId}/read")
        ->assertOk()
        ->assertJsonPath('data.is_read', true);

    // 8. Device B immediately sees read state = true
    app('auth')->forgetGuards();
    $this->withToken($tokenB)
        ->getJson('/api/v1/messages')
        ->assertOk()
        ->assertJsonPath('meta.unread', 0)
        ->assertJsonPath('data.0.is_read', true);

    // 9. Device A confirms Instagram Story published
    app('auth')->forgetGuards();
    $this->withToken($tokenA)
        ->postJson("/api/v1/messages/{$messageId}/story-published")
        ->assertOk()
        ->assertJsonPath('data.story_published', true);

    // 10. Device B sees story_published = true, then archives message
    app('auth')->forgetGuards();
    $this->withToken($tokenB)
        ->getJson("/api/v1/messages/{$messageId}/story")
        ->assertOk()
        ->assertJsonPath('data.message.story_published', true);

    $this->withToken($tokenB)
        ->patchJson("/api/v1/messages/{$messageId}/archive")
        ->assertOk()
        ->assertJsonPath('data.is_archived', true);

    // 11. Device A sees message in Archive, then restores it
    app('auth')->forgetGuards();
    $this->withToken($tokenA)
        ->getJson('/api/v1/messages?tab=archived')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $messageId);

    $this->withToken($tokenA)
        ->patchJson("/api/v1/messages/{$messageId}/restore")
        ->assertOk()
        ->assertJsonPath('data.is_archived', false);

    // 12. Device B sees restored message back in Inbox
    app('auth')->forgetGuards();
    $this->withToken($tokenB)
        ->getJson('/api/v1/messages?tab=inbox')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $messageId);

    // 13. Soft delete NGL preserves messages in Inbox
    app('auth')->forgetGuards();
    $this->withToken($tokenA)->deleteJson("/api/v1/ngls/{$nglId}")->assertOk();

    expect(Ngl::find($nglId))->toBeNull();
    expect(Ngl::withTrashed()->find($nglId))->not->toBeNull();
    expect(Message::find($messageId))->not->toBeNull();

    $this->withToken($tokenB)
        ->getJson('/api/v1/messages')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.ngl_deleted', true);
});
