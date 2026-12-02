<?php

namespace Database\Factories;

use App\Models\Message;
use App\Models\Ngl;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Message>
 */
class MessageFactory extends Factory
{
    protected $model = Message::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'ngl_id' => Ngl::factory(),
            'content' => fake()->sentence(10),
            'sender_hint' => null,
        ];
    }
}
