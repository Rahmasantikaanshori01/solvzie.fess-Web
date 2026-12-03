<?php

namespace Database\Seeders;

use App\Models\Ngl;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class NglSampleSeeder extends Seeder
{
    public function run(): void
    {
        if (!app()->environment('local')) {
            return;
        }

        $owners = User::query()->orderBy('id')->take(4)->get();
        if ($owners->isEmpty()) {
            $fallbackOwners = [
                ['name' => 'Sarah Wijaya', 'username' => 'sarahwijaya123', 'email' => 'sarah@example.com'],
                ['name' => 'Dian Putri', 'username' => 'dianputri', 'email' => 'dian@example.com'],
            ];

            foreach ($fallbackOwners as $ownerData) {
                $owners->push(
                    User::updateOrCreate(
                        ['email' => $ownerData['email']],
                        [
                            'name' => $ownerData['name'],
                            'username' => $ownerData['username'],
                            'password' => Hash::make('password123'),
                            'status' => 'active',
                        ],
                    ),
                );
            }
        }

        $samples = [
            ['title' => 'Lagu untuk Kamu Malam Ini', 'type' => 'songfess', 'status' => 'active', 'slug' => 'lagu-malam-ini', 'description' => 'Kirim lagu yang bikin kamu ingat seseorang.'],
            ['title' => 'Cerita Kampus Hari Ini', 'type' => 'menfess', 'status' => 'active', 'slug' => 'cerita-kampus', 'description' => 'Curhat anonim seputar kegiatan kampus.'],
            ['title' => 'Playlist Galau Tengah Malam', 'type' => 'songfess', 'status' => 'active', 'slug' => 'playlist-galau', 'description' => 'Rekomendasi lagu sedih favoritmu.'],
            ['title' => 'Confess Rahasia Kelas', 'type' => 'menfess', 'status' => 'inactive', 'slug' => 'confess-kelas', 'description' => 'Dinonaktifkan karena mengandung laporan spam.'],
            ['title' => 'Acoustic Vibes Request', 'type' => 'songfess', 'status' => 'active', 'slug' => 'acoustic-vibes', 'description' => 'Kirim link atau judul lagu akustik.'],
            ['title' => 'Tanya Apa Saja Anonim', 'type' => 'menfess', 'status' => 'active', 'slug' => 'tanya-apa-saja', 'description' => 'Tanyakan apa pun secara anonim.'],
            ['title' => 'Soundtrack Patah Hati', 'type' => 'songfess', 'status' => 'inactive', 'slug' => 'soundtrack-patah-hati', 'description' => 'Nonaktif sementara untuk peninjauan.'],
            ['title' => 'Pesan Semangat Ujian', 'type' => 'menfess', 'status' => 'active', 'slug' => 'pesan-semangat-ujian', 'description' => 'Kirim kata penyemangat buat temanmu.'],
            ['title' => 'Lirik Favorit Minggu Ini', 'type' => 'songfess', 'status' => 'active', 'slug' => 'lirik-favorit', 'description' => 'Bagikan potongan lirik lagu kesukaanmu.'],
            ['title' => 'Unpopular Opinion Anak IT', 'type' => 'menfess', 'status' => 'active', 'slug' => 'unpopular-opinion-it', 'description' => 'Pendapat jujur tanpa nama.'],
            ['title' => 'Nostalgia Lagu 2000an', 'type' => 'songfess', 'status' => 'active', 'slug' => 'nostalgia-2000an', 'description' => 'Lagu lawas yang masih enak didengar.'],
            ['title' => 'Catatan Akhir Semester', 'type' => 'menfess', 'status' => 'inactive', 'slug' => 'catatan-akhir-semester', 'description' => 'Arsip menfess semester lalu.'],
        ];

        foreach ($samples as $index => $sample) {
            $owner = $owners[$index % $owners->count()];

            Ngl::updateOrCreate(
                ['slug' => $sample['slug']],
                [
                    'user_id' => $owner->id,
                    'title' => $sample['title'],
                    'type' => $sample['type'],
                    'status' => $sample['status'],
                    'description' => $sample['description'],
                    'created_at' => now()->subMinutes(($index + 1) * 20),
                ],
            );
        }
    }
}
