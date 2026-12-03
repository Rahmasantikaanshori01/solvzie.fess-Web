<?php

namespace Database\Factories;

use App\Models\Message;
use App\Models\MessageReport;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MessageReport>
 */
class MessageReportFactory extends Factory
{
    protected $model = MessageReport::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'message_id' => Message::factory(),
            'reason' => fake()->sentence(6),
            'status' => 'pending',
            'reviewed_at' => null,
            'reviewed_by' => null,
        ];
    }
}
