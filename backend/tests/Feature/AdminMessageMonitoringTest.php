<?php

use App\Models\Admin;
use App\Models\Message;
use App\Models\MessageReport;
use App\Models\Ngl;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;

uses(RefreshDatabase::class);

function createMessageMonitorAdmin(bool $isActive = true): Admin
{
    return Admin::create([
        'username' => 'msg_admin@solvzie.test',
        'password' => Hash::make('secret123'),
        'is_active' => $isActive,
    ]);
}

it('returns 401 when unauthenticated and 403 for non-admin or inactive admin', function () {
    $message = Message::factory()->create();
    $regularUser = User::factory()->create();
    $inactiveAdmin = createMessageMonitorAdmin(false);

    $this->getJson('/api/admin/messages')->assertStatus(401);
    $this->getJson("/api/admin/messages/{$message->id}")->assertStatus(401);
    $this->patchJson("/api/admin/messages/{$message->id}/review")->assertStatus(401);

    $this->actingAs($regularUser, 'web')
        ->getJson('/api/admin/messages')
        ->assertStatus(403);
    $this->actingAs($regularUser, 'web')
        ->patchJson("/api/admin/messages/{$message->id}/review")
        ->assertStatus(403);

    $this->actingAs($inactiveAdmin, 'admin')
        ->getJson('/api/admin/messages')
        ->assertStatus(403);
});

it('lists messages across multiple ngls and owners newest first with exact timestamp and no sensitive fields', function () {
    $admin = createMessageMonitorAdmin();
    $owner1 = User::factory()->create(['username' => 'pemilik_satu']);
    $owner2 = User::factory()->create(['username' => 'pemilik_dua']);
    $ngl1 = Ngl::factory()->create(['user_id' => $owner1->id, 'title' => 'NGL Pertama', 'type' => 'menfess']);
    $ngl2 = Ngl::factory()->create(['user_id' => $owner2->id, 'title' => 'NGL Kedua', 'type' => 'songfess']);

    $olderTime = now()->subHours(3)->startOfSecond();
    $newerTime = now()->subMinutes(10)->startOfSecond();

    $olderMsg = Message::factory()->create([
        'ngl_id' => $ngl1->id,
        'content' => 'Pesan lama',
        'created_at' => $olderTime,
    ]);
    $newerMsg = Message::factory()->create([
        'ngl_id' => $ngl2->id,
        'content' => 'Pesan terbaru',
        'created_at' => $newerTime,
    ]);

    $response = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/messages')
        ->assertOk()
        ->assertJsonStructure([
            'message',
            'data' => [
                '*' => [
                    'id',
                    'content',
                    'ngl' => [
                        'id',
                        'title',
                        'type',
                        'owner' => ['id', 'username'],
                    ],
                    'is_reported',
                    'report_count',
                    'report_status',
                    'report_reason',
                    'reported_at',
                    'reviewed_at',
                    'created_at',
                    'updated_at',
                ],
            ],
            'meta' => ['current_page', 'last_page', 'per_page', 'total'],
        ]);

    $items = $response->json('data');
    expect($items)->toHaveCount(2);
    expect($items[0]['id'])->toBe($newerMsg->id);
    expect($items[0]['ngl']['title'])->toBe('NGL Kedua');
    expect($items[0]['ngl']['owner']['username'])->toBe('pemilik_dua');
    expect($items[0]['created_at'])->toBe($newerTime->toISOString());
    expect($items[1]['id'])->toBe($olderMsg->id);
    expect($items[1]['ngl']['owner']['username'])->toBe('pemilik_satu');
    expect($items[0]['ngl']['owner'])->not->toHaveKey('password');
    expect($items[0]['ngl']['owner'])->not->toHaveKey('email');
});

it('supports pagination, search, ngl filter, report status filter, and rejects invalid params', function () {
    $admin = createMessageMonitorAdmin();
    $owner1 = User::factory()->create(['username' => 'Sarah_Wijaya']);
    $owner2 = User::factory()->create(['username' => 'budi_santoso']);
    $ngl1 = Ngl::factory()->create(['user_id' => $owner1->id, 'title' => 'Curhat 100% Kampus']);
    $ngl2 = Ngl::factory()->create(['user_id' => $owner2->id, 'title' => 'Lagu Malam']);

    $reportedMsg = Message::factory()->create([
        'ngl_id' => $ngl1->id,
        'content' => 'Pesan mengandung kata_terlarang 100%',
    ]);
    MessageReport::factory()->count(2)->create([
        'message_id' => $reportedMsg->id,
        'reason' => 'Spam berulang',
    ]);

    Message::factory()->count(11)->create([
        'ngl_id' => $ngl2->id,
        'content' => 'Pesan normal lainnya',
    ]);

    $page1 = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/messages?page=1&per_page=10')
        ->assertOk();
    expect($page1->json('meta'))->toMatchArray([
        'current_page' => 1,
        'last_page' => 2,
        'per_page' => 10,
        'total' => 12,
    ]);

    $byLiteralPercent = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/messages?search=100%25')
        ->assertOk();
    expect($byLiteralPercent->json('data'))->toHaveCount(1);
    expect($byLiteralPercent->json('data.0.id'))->toBe($reportedMsg->id);

    $byOwnerAndNgl = $this->actingAs($admin, 'admin')
        ->getJson("/api/admin/messages?ngl_id={$ngl1->id}&report_status=reported&search=sarah_w")
        ->assertOk();
    expect($byOwnerAndNgl->json('data'))->toHaveCount(1);
    expect($byOwnerAndNgl->json('data.0.is_reported'))->toBeTrue();
    expect($byOwnerAndNgl->json('data.0.report_count'))->toBe(2);
    expect($byOwnerAndNgl->json('data.0.report_status'))->toBe('pending');

    $unreportedOnly = $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/messages?report_status=unreported')
        ->assertOk();
    expect($unreportedOnly->json('meta.total'))->toBe(11);

    $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/messages?per_page=101')
        ->assertStatus(422);

    $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/messages?report_status=archived')
        ->assertStatus(422);
});

it('returns message detail with multiple report reasons and 404 when not found', function () {
    $admin = createMessageMonitorAdmin();
    $owner = User::factory()->create(['username' => 'detail_owner', 'status' => 'active']);
    $ngl = Ngl::factory()->create(['user_id' => $owner->id, 'title' => 'Detail NGL', 'status' => 'active']);
    $message = Message::factory()->create([
        'ngl_id' => $ngl->id,
        'content' => 'Isi lengkap pesan yang dilaporkan',
    ]);
    MessageReport::factory()->create(['message_id' => $message->id, 'reason' => 'Ujaran kebencian']);
    MessageReport::factory()->create(['message_id' => $message->id, 'reason' => 'Spam']);

    $detail = $this->actingAs($admin, 'admin')
        ->getJson("/api/admin/messages/{$message->id}")
        ->assertOk()
        ->assertJsonPath('data.id', $message->id)
        ->assertJsonPath('data.is_reported', true)
        ->assertJsonPath('data.report_count', 2)
        ->assertJsonPath('data.report_status', 'pending');

    expect($detail->json('data.reasons'))->toHaveCount(2);

    $this->actingAs($admin, 'admin')
        ->getJson('/api/admin/messages/999999')
        ->assertStatus(404)
        ->assertJsonPath('message', 'Message tidak ditemukan.');
});

it('marks pending message reports as reviewed without deleting message or deactivating ngl or owner', function () {
    $admin = createMessageMonitorAdmin();
    $owner = User::factory()->create(['status' => 'active']);
    $ngl = Ngl::factory()->create(['user_id' => $owner->id, 'status' => 'active']);
    $reportedMessage = Message::factory()->create(['ngl_id' => $ngl->id, 'content' => 'Dilaporkan']);
    $unreportedMessage = Message::factory()->create(['ngl_id' => $ngl->id, 'content' => 'Normal']);

    $report1 = MessageReport::factory()->create(['message_id' => $reportedMessage->id, 'status' => 'pending']);
    $report2 = MessageReport::factory()->create(['message_id' => $reportedMessage->id, 'status' => 'pending']);

    $response = $this->actingAs($admin, 'admin')
        ->patchJson("/api/admin/messages/{$reportedMessage->id}/review")
        ->assertOk()
        ->assertJsonPath('message', 'Laporan pesan berhasil ditandai sudah ditinjau')
        ->assertJsonPath('data.report_status', 'reviewed')
        ->assertJsonPath('data.is_reported', true);

    expect($response->json('data.reviewed_at'))->not->toBeNull();

    $report1->refresh();
    $report2->refresh();
    expect($report1->status)->toBe('reviewed');
    expect($report1->reviewed_at)->not->toBeNull();
    expect($report1->reviewed_by)->toBe($admin->id);
    expect($report2->status)->toBe('reviewed');

    // Pesan asli, NGL, dan pemilik tidak dihapus atau dinonaktifkan
    expect(Message::find($reportedMessage->id))->not->toBeNull();
    expect($ngl->fresh()->status)->toBe('active');
    expect($owner->fresh()->status)->toBe('active');

    $this->actingAs($admin, 'admin')
        ->patchJson("/api/admin/messages/{$unreportedMessage->id}/review")
        ->assertStatus(422)
        ->assertJsonPath('message', 'Pesan ini tidak memiliki laporan.');

    $this->actingAs($admin, 'admin')
        ->patchJson('/api/admin/messages/999999/review')
        ->assertStatus(404)
        ->assertJsonPath('message', 'Message tidak ditemukan.');
});
