<?php
namespace App\Models;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\HasApiTokens;
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;
    protected $fillable = [
        'name',
        'username',
        'email',
        'password',
        'status',
        'avatar_path',
        'avatar_url',
        'avatar_public_id',
        'notify_new_message',
        'last_active_at',
        'bio',
    ];
    protected $hidden = [
        'password',
        'remember_token',
    ];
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

    /**
     * @return HasMany<UserDeviceToken, $this>
     */
    public function deviceTokens(): HasMany
    {
        return $this->hasMany(UserDeviceToken::class, 'user_id');
    }

    /**
     * @return HasMany<PremiumOrder, $this>
     */
    public function premiumOrders(): HasMany
    {
        return $this->hasMany(PremiumOrder::class, 'user_id');
    }

    /**
     * @return HasOne<UserMembership, $this>
     */
    public function membership(): HasOne
    {
        return $this->hasOne(UserMembership::class, 'user_id');
    }
    public function resolveAvatarUrl(?string $hostBase = null): ?string
    {
        if ($this->avatar_url) {
            return $this->avatar_url;
        }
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