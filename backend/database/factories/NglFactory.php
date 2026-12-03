<?php

namespace Database\Factories;

use App\Models\Ngl;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Ngl>
 */
class NglFactory extends Factory
{
    protected $model = Ngl::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->words(3, true);

        return [
            'user_id' => User::factory(),
            'title' => ucfirst($title),
            'type' => fake()->randomElement(['songfess', 'menfess']),
            'status' => 'active',
            'description' => fake()->sentence(),
            'slug' => Str::slug($title) . '-' . fake()->unique()->numberBetween(1000, 99999),
        ];
    }
}
