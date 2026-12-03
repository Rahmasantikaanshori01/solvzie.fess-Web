<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Ngl
 */
class NglResource extends JsonResource
{
    private bool $withDetail = false;

    public function asDetail(): static
    {
        $this->withDetail = true;

        return $this;
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $owner = $this->owner;

        $ownerData = [
            'id' => $owner?->id,
            'username' => $owner?->username ?? $owner?->name ?? '-',
        ];

        if ($this->withDetail) {
            $ownerData['email'] = $owner?->email;
        }

        $data = [
            'id' => $this->id,
            'title' => $this->title,
            'type' => $this->type,
            'status' => $this->status,
            'owner' => $ownerData,
            'messages_count' => (int) ($this->messages_count ?? 0),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];

        if ($this->withDetail) {
            $data['description'] = $this->description;
            $data['slug'] = $this->slug;
        }

        return $data;
    }
}
