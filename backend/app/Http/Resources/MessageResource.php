<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Message
 */
class MessageResource extends JsonResource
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
        $ngl = $this->ngl;
        $owner = $ngl?->owner;
        $reports = $this->reports->sortByDesc('id')->values();
        $reportCount = $reports->count();
        $isReported = $reportCount > 0;
        $hasPending = $reports->contains('status', 'pending');
        $latestReport = $reports->first();
        $latestReviewed = $reports->firstWhere('status', 'reviewed');

        $data = [
            'id' => $this->id,
            'content' => $this->content,
            'ngl' => [
                'id' => $ngl?->id,
                'title' => $ngl?->title ?? '-',
                'type' => $ngl?->type,
                'owner' => [
                    'id' => $owner?->id,
                    'username' => $owner?->username ?? $owner?->name ?? '-',
                ],
            ],
            'is_reported' => $isReported,
            'report_count' => $reportCount,
            'report_status' => $isReported ? ($hasPending ? 'pending' : 'reviewed') : null,
            'report_reason' => $latestReport?->reason,
            'reported_at' => $latestReport?->created_at?->toISOString(),
            'reviewed_at' => $latestReviewed?->reviewed_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];

        if ($this->withDetail) {
            $data['reasons'] = $reports->pluck('reason')->values()->all();
            $data['sender_hint'] = $this->sender_hint;
        }

        return $data;
    }
}
