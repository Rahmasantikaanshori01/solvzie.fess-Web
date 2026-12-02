<?php

namespace Database\Factories;

use App\Models\ActivityLog;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ActivityLog>
 */
class ActivityLogFactory extends Factory
{
    protected $model = ActivityLog::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'actor_type' => fake()->randomElement(['admin', 'user']),
            'actor_id' => fake()->numberBetween(1, 50),
            'actor_username' => fake()->userName(),
            'activity' => fake()->randomElement([
                'Login Admin',
                'Ubah Status User',
                'Ubah Status NGL',
                'Tinjau Laporan Pesan',
            ]),
            'description' => fake()->sentence(),
            'target' => null,
            'ip_address' => fake()->ipv4(),
        ];
    }
}
