<?php

namespace App\Models;

use Database\Factories\NglFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Ngl extends Model
{
    /** @use HasFactory<NglFactory> */
    use HasFactory;

    protected $table = 'ngls';

    protected $fillable = [
        'user_id',
        'title',
        'type',
        'status',
        'description',
        'slug',
    ];

    /**
     * @return BelongsTo<User, $this>
     */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * @return HasMany<Message, $this>
     */
    public function messages(): HasMany
    {
        return $this->hasMany(Message::class, 'ngl_id');
    }

    public function scopeFilterType(Builder $query, ?string $type): Builder
    {
        if ($type === null || $type === '') {
            return $query;
        }

        return $query->where('type', $type);
    }

    public function scopeFilterStatus(Builder $query, ?string $status): Builder
    {
        if ($status === null || $status === '') {
            return $query;
        }

        return $query->where('status', $status);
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
                ->whereRaw("LOWER(title) LIKE ? ESCAPE '\\'", [$pattern])
                ->orWhereHas('owner', function (Builder $ownerQuery) use ($pattern): void {
                    $ownerQuery->whereRaw(
                        "LOWER(COALESCE(username, name)) LIKE ? ESCAPE '\\'",
                        [$pattern],
                    );
                });
        });
    }

    public function scopeLatestFirst(Builder $query): Builder
    {
        return $query->orderByDesc('created_at')->orderByDesc('id');
    }
}
