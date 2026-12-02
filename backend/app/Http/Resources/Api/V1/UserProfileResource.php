<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\User
 */
class UserProfileResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $hostBase = $request->getHost() ? $request->getSchemeAndHttpHost() : null;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'username' => $this->username ?? $this->name,
            'email' => $this->email,
            'avatar_url' => $this->resolveAvatarUrl($hostBase),
            'notify_new_message' => (bool) ($this->notify_new_message ?? true),
            'status' => $this->status ?? 'active',
            'bio' => $this->bio,
            'last_active_at' => $this->last_active_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
