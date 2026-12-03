<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'username',
        'email',
        'password',
        'status',
        'avatar_path',
        'notify_new_message',
        'last_active_at',
        'bio',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'notify_new_message' => 'boolean',
            'last_active_at' => 'datetime',
        ];
    }

    /**
     * @return HasMany<Ngl, $this>
     */
    public function ngls(): HasMany
    {
        return $this->hasMany(Ngl::class, 'user_id');
    }

    /**
     * @return HasMany<Ngl, $this>
     */
    public function allNgls(): HasMany
    {
        return $this->hasMany(Ngl::class, 'user_id')->withTrashed();
    }

    /**
     * @return HasMany<UserActivity, $this>
     */
    public function activities(): HasMany
    {
        return $this->hasMany(UserActivity::class, 'user_id');
    }

    public function resolveAvatarUrl(?string $hostBase = null): ?string
    {
        if (!$this->avatar_path) {
            return null;
        }

        $relative = ltrim($this->avatar_path, '/');
        if ($hostBase !== null && $hostBase !== '') {
            return rtrim($hostBase, '/') . '/storage/' . $relative;
        }

        return Storage::disk('public')->url($relative);
    }
}
