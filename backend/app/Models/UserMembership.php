<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserMembership extends Model
{
    use HasFactory;

    public const PLAN_FREE = 'FREE';
    public const PLAN_WEEK = 'WEEK';
    public const PLAN_MONTH = 'MONTH';

    protected $fillable = [
        'user_id',
        'plan_code',
        'started_at',
        'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function isPremiumActive(): bool
    {
        if ($this->plan_code === self::PLAN_FREE) {
            return false;
        }

        return $this->expires_at !== null && $this->expires_at->isFuture();
    }

    public function effectivePlanCode(): string
    {
        return $this->isPremiumActive() ? $this->plan_code : self::PLAN_FREE;
    }
}
