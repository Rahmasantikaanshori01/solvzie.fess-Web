<?php

namespace Database\Seeders;

use App\Models\Admin;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Admin::updateOrCreate(
            [
                "username" => "solvzie@admin.com",
            ],
            [
                "password" => Hash::make("codbiawak"),
                "is_active" => true,
            ]
        );
    }
}
