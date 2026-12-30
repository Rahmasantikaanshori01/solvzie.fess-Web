<?php

namespace App\Http\Resources\Api\V1;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Message
 */
class UserMessageResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $ngl = $this->ngl;

        return [
            'id' => $this->id,
            'ngl_id' => $this->ngl_id,
            'ngl_name' => $ngl?->title ?? '-',
            'ngl_slug' => $ngl?->slug,
            'ngl_type' => $ngl?->type ?? 'menfess',
            'ngl_active' => $ngl !== null && ($ngl->status ?? 'active') === 'active' && $ngl->deleted_at === null,
            'ngl_deleted' => $ngl?->deleted_at !== null,
            'text' => $this->content,
            'content' => $this->content,
            'song_request' => $this->song_request,
            'is_read' => (bool) $this->is_read,
            'read_at' => $this->read_at?->toISOString(),
            'is_archived' => (bool) $this->is_archived,
            'archived_at' => $this->archived_at?->toISOString(),
            'story_published' => $this->story_published_at !== null,
            'story_published_at' => $this->story_published_at?->toISOString(),
            'story_shared_count' => (int) ($this->story_shared_count ?? 0),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
