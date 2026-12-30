<?php

namespace App\Models;

use Database\Factories\MessageFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Message extends Model
{
    /** @use HasFactory<MessageFactory> */
    use HasFactory;

    protected $table = 'messages';

    protected $fillable = [
        'ngl_id',
        'content',
        'song_request',
        'sender_hint',
        'is_read',
        'read_at',
        'is_archived',
        'archived_at',
        'story_published_at',
        'story_shared_count',
    ];

    protected function casts(): array
    {
        return [
            'song_request' => 'array',
            'is_read' => 'boolean',
            'read_at' => 'datetime',
            'is_archived' => 'boolean',
            'archived_at' => 'datetime',
            'story_published_at' => 'datetime',
            'story_shared_count' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Ngl, $this>
     */
    public function ngl(): BelongsTo
    {
        return $this->belongsTo(Ngl::class, 'ngl_id')->withTrashed();
    }

    /**
     * @return HasMany<MessageReport, $this>
     */
    public function reports(): HasMany
    {
        return $this->hasMany(MessageReport::class, 'message_id');
    }

    public function scopeForUser(Builder $query, int $userId): Builder
    {
        return $query->whereHas('ngl', function (Builder $nglQuery) use ($userId): void {
            $nglQuery->withTrashed()->where('user_id', $userId);
        });
    }

    public function scopeFilterNgl(Builder $query, ?int $nglId): Builder
    {
        if ($nglId === null) {
            return $query;
        }

        return $query->where('ngl_id', $nglId);
    }

    public function scopeFilterReportStatus(Builder $query, ?string $reportStatus): Builder
    {
        if ($reportStatus === 'reported') {
            return $query->whereHas('reports');
        }

        if ($reportStatus === 'unreported') {
            return $query->whereDoesntHave('reports');
        }

        return $query;
    }

    public function scopeSearchTerm(Builder $query, ?string $search): Builder
    {
        $trimmed = $search !== null ? trim($search) : '';
        if ($trimmed === '') {
            return $query;
        }

        $escaped = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], mb_strtolower($trimmed));
        $pattern = '%' . $escaped . '%';

        return $query->where(function (Builder $subQuery) use ($pattern): void {
            $subQuery
                ->whereRaw("LOWER(content) LIKE ? ESCAPE '\\'", [$pattern])
                ->orWhereHas('ngl', function (Builder $nglQuery) use ($pattern): void {
                    $nglQuery
                        ->withTrashed()
                        ->whereRaw("LOWER(title) LIKE ? ESCAPE '\\'", [$pattern])
                        ->orWhereHas('owner', function (Builder $ownerQuery) use ($pattern): void {
                            $ownerQuery->whereRaw(
                                "LOWER(COALESCE(username, name)) LIKE ? ESCAPE '\\'",
                                [$pattern],
                            );
                        });
                });
        });
    }

    public function scopeLatestFirst(Builder $query): Builder
    {
        return $query->orderByDesc('created_at')->orderByDesc('id');
    }
}
