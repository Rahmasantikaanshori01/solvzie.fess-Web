<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Notifications\Notifiable;

class Admin extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $table = "admins";

    protected $fillable = [
        "username",
        "password",
        "is_active",
    ];

    protected $hidden = [
        'password',
        "remember_token",
    ];

    protected function casts(): array
    {
        return[
            'password' => 'hashed',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return HasMany<PremiumOrder, $this>
     */
    public function reviewedPremiumOrders(): HasMany
    {
        return $this->hasMany(PremiumOrder::class, 'reviewed_by');
    }
}
