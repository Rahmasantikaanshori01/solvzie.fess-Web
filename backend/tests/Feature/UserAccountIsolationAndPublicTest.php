<?php

use App\Models\Message;
use App\Models\Ngl;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('isolates ngls, messages, designs, and archives strictly between different accounts', function () {
    $user12 = User::create([
        'name' => 'kelas12',
        'username' => 'kelas12',
        'email' => 'kelas12@solvzie.fess',
        'password' => 'pass12345',
        'status' => 'active',
    ]);
    $user11 = User::create([
        'name' => 'kelas11',
        'username' => 'kelas11',
        'email' => 'kelas11@solvzie.fess',
        'password' => 'pass12345',
        'status' => 'active',
    ]);

    $ngl12 = Ngl::create([
        'user_id' => $user12->id,
        'title' => 'NGL Kelas 12',
        'type' => 'menfess',
        'status' => 'active',
        'slug' => 'ngl-kelas-12',
    ]);
    $msg12 = Message::create([
        'ngl_id' => $ngl12->id,
        'content' => 'Pesan rahasia kelas 12',
    ]);

    $token11 = $user11->createToken('Device 11')->plainTextToken;

    // Even if kelas11 passes user_id of kelas12 when creating an NGL, backend uses authenticated user11
    $createdBy11 = $this->withToken($token11)->postJson('/api/v1/ngls', [
        'user_id' => $user12->id,
        'title' => 'NGL Kelas 11',
        'slug' => 'ngl-kelas-11',
    ])->assertStatus(201);
    expect($createdBy11->json('data.user_id'))->toBe($user11->id);

    // kelas11 cannot see or mutate kelas12's NGLs or messages
    $this->withToken($token11)->getJson('/api/v1/ngls')->assertOk()->assertJsonCount(1, 'data');
    $this->withToken($token11)->getJson("/api/v1/ngls/{$ngl12->id}")->assertStatus(404);
    $this->withToken($token11)->patchJson("/api/v1/ngls/{$ngl12->id}", ['title' => 'Hack'])->assertStatus(404);
    $this->withToken($token11)->patchJson("/api/v1/ngls/{$ngl12->id}/toggle")->assertStatus(404);
    $this->withToken($token11)->postJson("/api/v1/ngls/{$ngl12->id}/design", [
        'background_type' => 'gradient',
        'gradient_key' => 'mintySky',
    ])->assertStatus(404);
    $this->withToken($token11)->deleteJson("/api/v1/ngls/{$ngl12->id}")->assertStatus(404);

    $this->withToken($token11)->getJson('/api/v1/messages')->assertOk()->assertJsonCount(0, 'data');
    $this->withToken($token11)->getJson("/api/v1/messages/{$msg12->id}")->assertStatus(404);
    $this->withToken($token11)->patchJson("/api/v1/messages/{$msg12->id}/read")->assertStatus(404);
    $this->withToken($token11)->patchJson("/api/v1/messages/{$msg12->id}/archive")->assertStatus(404);
    $this->withToken($token11)->patchJson("/api/v1/messages/{$msg12->id}/restore")->assertStatus(404);
    $this->withToken($token11)->postJson("/api/v1/messages/{$msg12->id}/story-published")->assertStatus(404);

    expect($ngl12->fresh()->title)->toBe('NGL Kelas 12');
    expect($msg12->fresh()->is_read)->toBeFalse();
});

it('rejects public messages for inactive or deleted ngl while keeping prior messages intact', function () {
    $owner = User::create([
        'name' => 'owner',
        'username' => 'owner',
        'email' => 'owner@solvzie.fess',
        'password' => 'pass12345',
        'status' => 'active',
    ]);

    $ngl = Ngl::create([
        'user_id' => $owner->id,
        'title' => 'Public Test NGL',
        'type' => 'songfess',
        'status' => 'active',
        'slug' => 'public-test',
        'background_type' => 'gradient',
        'gradient_key' => 'purplePop',
        'bubble_position' => 'bawah',
    ]);

    // Active public NGL returns design and accepts message
    $this->getJson('/api/v1/public/ngls/public-test')
        ->assertOk()
        ->assertJsonPath('data.slug', 'public-test')
        ->assertJsonPath('data.design.gradient_key', 'purplePop')
        ->assertJsonPath('data.design.bubble_position', 'bawah')
        ->assertJsonMissingPath('data.email');

    $this->postJson('/api/v1/public/ngls/public-test/messages', [
        'content' => 'Lagu favoritku malam ini!',
    ])->assertStatus(201);

    // Deactivate NGL via owner token
    $token = $owner->createToken('Phone')->plainTextToken;
    $this->withToken($token)->patchJson("/api/v1/ngls/{$ngl->id}/toggle")->assertOk();

    // Public endpoints reject inactive NGL with 403
    $this->getJson('/api/v1/public/ngls/public-test')->assertStatus(403);
    $this->postJson('/api/v1/public/ngls/public-test/messages', [
        'content' => 'Harusnya ditolak',
    ])->assertStatus(403);

    // Owner still sees previously saved message
    $this->withToken($token)
        ->getJson('/api/v1/messages')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.content', 'Lagu favoritku malam ini!');
});
