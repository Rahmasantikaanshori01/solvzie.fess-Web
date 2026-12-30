<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Ngl
 */
class UserNglResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $hostBase = $request->getHost() ? $request->getSchemeAndHttpHost() : null;
        $typeLower = mb_strtolower((string) ($this->type ?? 'menfess'));
        $typeLabel = $typeLower === 'songfess' ? 'Songfess' : 'Menfess';

        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'name' => $this->title,
            'title' => $this->title,
            'type' => $typeLower,
            'type_label' => $typeLabel,
            'slug' => $this->slug,
            'link' => $this->publicLink(),
            'status' => $this->status ?? 'active',
            'active' => ($this->status ?? 'active') === 'active' && $this->deleted_at === null,
            'deleted' => $this->deleted_at !== null,
            'description' => $this->description,
            'background_type' => $this->background_type ?? 'gradient',
            'gradient_key' => $this->gradient_key ?? 'candySunset',
            'pattern_template' => ($this->background_type ?? 'gradient') === 'pattern'
                ? $this->pattern_template
                : null,
            'design_image_url' => $this->resolveDesignImageUrl($hostBase),
            'bubble_position' => $this->bubble_position ?? 'tengah',
            'message_count' => (int) ($this->messages_count ?? 0),
            'new_message_count' => (int) ($this->new_messages_count ?? 0),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
