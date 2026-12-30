<?php

namespace App\Models;

use Database\Factories\NglFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;

class Ngl extends Model
{
    /** @use HasFactory<NglFactory> */
    use HasFactory, SoftDeletes;

    protected $table = 'ngls';

    protected $fillable = [
        'user_id',
        'title',
        'type',
        'status',
        'description',
        'slug',
        'background_type',
        'gradient_key',
        'pattern_template',
        'design_image_path',
        'design_image_url',
        'design_image_public_id',
        'bubble_position',
    ];

    /**
     * @return list<string>
     */
    public static function freePatternTemplates(): array
    {
        return array_values(config('membership.templates.free_patterns', [
            'polkadot',
            'stripes',
            'clouds',
        ]));
    }

    /**
     * @return list<string>
     */
    public static function premiumPatternTemplates(): array
    {
        return array_values(config('membership.templates.premium_patterns', [
            'gingham',
            'stars',
            'confetti',
            'pastelRainbow',
            'gridPaper',
            'waves',
        ]));
    }

    /**
     * @return list<string>
     */
    public static function allPatternTemplates(): array
    {
        return array_values(array_merge(
            self::freePatternTemplates(),
            self::premiumPatternTemplates(),
        ));
    }

    public static function normalizePatternTemplate(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $trimmed = trim($value);
        if ($trimmed === '') {
            return null;
        }

        $lower = mb_strtolower($trimmed);
        foreach (self::allPatternTemplates() as $canonical) {
            if (mb_strtolower($canonical) === $lower) {
                return $canonical;
            }
        }

        return null;
    }

    public static function isPremiumPatternTemplate(?string $value): bool
    {
        $canonical = self::normalizePatternTemplate($value);
        if ($canonical === null) {
            return false;
        }

        return in_array($canonical, self::premiumPatternTemplates(), true);
    }

    protected function casts(): array
    {
        return [
            'deleted_at' => 'datetime',
        ];
    }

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

    public function publicLink(): string
    {
        $base = rtrim((string) config('app.ngl_public_url', 'https://solvzie.fess'), '/');

        return $base . '/@' . $this->slug;
    }

    public function resolveDesignImageUrl(?string $hostBase = null): ?string
    {
        if ($this->design_image_url) {
            return $this->design_image_url;
        }

        if (!$this->design_image_path) {
            return null;
        }

        $relative = ltrim($this->design_image_path, '/');

        if ($hostBase !== null && $hostBase !== '') {
            return rtrim($hostBase, '/') . '/storage/' . $relative;
        }

        return Storage::disk('public')->url($relative);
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
