<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\ActivityLog
 */
class ActivityLogResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $actorRole = match ($this->actor_type) {
            'admin' => 'Admin',
            'user' => 'User',
            default => 'Sistem',
        };

        return [
            'id' => $this->id,
            'activity' => $this->activity,
            'description' => $this->description,
            'actor_type' => $this->actor_type,
            'actor_id' => $this->actor_id,
            'actor_username' => $this->actor_username,
            'actor_role' => $actorRole,
            'target' => $this->target,
            'ip_address' => $this->ip_address,
            'occurred_at' => $this->created_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
