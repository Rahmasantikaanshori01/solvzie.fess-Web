<?php

namespace App\Models;

use Database\Factories\ActivityLogFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ActivityLog extends Model
{
    /** @use HasFactory<ActivityLogFactory> */
    use HasFactory;

    protected $table = 'activity_logs';

    protected $fillable = [
        'actor_type',
        'actor_id',
        'actor_username',
        'activity',
        'description',
        'target',
        'ip_address',
    ];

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
                ->whereRaw("LOWER(activity) LIKE ? ESCAPE '\\'", [$pattern])
                ->orWhereRaw("LOWER(actor_username) LIKE ? ESCAPE '\\'", [$pattern])
                ->orWhereRaw("LOWER(COALESCE(description, '')) LIKE ? ESCAPE '\\'", [$pattern])
                ->orWhereRaw("LOWER(COALESCE(target, '')) LIKE ? ESCAPE '\\'", [$pattern])
                ->orWhereRaw("LOWER(COALESCE(ip_address, '')) LIKE ? ESCAPE '\\'", [$pattern]);
        });
    }

    public function scopeLatestFirst(Builder $query): Builder
    {
        return $query->orderByDesc('created_at')->orderByDesc('id');
    }
}
