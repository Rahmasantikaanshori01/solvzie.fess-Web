<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSampleSeeder extends Seeder
{
    public function run(): void
    {
        if (!app()->environment('local')) {
            return;
        }

        $samples = [
            ['name' => 'Sarah Wijaya', 'username' => 'sarahwijaya123', 'email' => 'sarah@example.com', 'status' => 'active'],
            ['name' => 'Dian Putri', 'username' => 'dianputri', 'email' => 'dian@example.com', 'status' => 'active'],
            ['name' => 'Rizky Pratama', 'username' => 'rizkycool', 'email' => 'rizky@example.com', 'status' => 'active'],
            ['name' => 'Fahmi Ramadhan', 'username' => 'fahmi_07', 'email' => 'fahmi@example.com', 'status' => 'inactive'],
            ['name' => 'Nadia Kusuma', 'username' => 'nadiakusuma', 'email' => 'nadia@example.com', 'status' => 'active'],
            ['name' => 'Bagas Saputra', 'username' => 'bagas_sap', 'email' => 'bagas@example.com', 'status' => 'active'],
            ['name' => 'Aulia Zahra', 'username' => 'auliazahra', 'email' => 'aulia@example.com', 'status' => 'inactive'],
            ['name' => 'Kevin Santoso', 'username' => 'kevinsantoso', 'email' => 'kevin@example.com', 'status' => 'active'],
            ['name' => 'Tari Melati', 'username' => 'tarimelati', 'email' => 'tari@example.com', 'status' => 'active'],
            ['name' => 'Ilham Mahendra', 'username' => 'ilhammahendra', 'email' => 'ilham@example.com', 'status' => 'inactive'],
            ['name' => 'Citra Lestari', 'username' => 'citralestari', 'email' => 'citra@example.com', 'status' => 'active'],
            ['name' => 'Dimas Nugroho', 'username' => 'dimasnugroho', 'email' => 'dimas@example.com', 'status' => 'inactive'],
        ];

        $password = Hash::make('password123');

        foreach ($samples as $index => $sample) {
            User::updateOrCreate(
                ['email' => $sample['email']],
                [
                    'name' => $sample['name'],
                    'username' => $sample['username'],
                    'password' => $password,
                    'status' => $sample['status'],
                    'created_at' => now()->subMinutes(($index + 1) * 15),
                ],
            );
        }
    }
}
