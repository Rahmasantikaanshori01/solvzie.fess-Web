<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PlatformSetting extends Model
{
    protected $table = 'platform_settings';

    protected $fillable = [
        'app_name',
        'description',
        'notifications_enabled',
    ];

    protected function casts(): array
    {
        return [
            'notifications_enabled' => 'boolean',
        ];
    }

    public static function current(): self
    {
        $existing = static::query()->orderBy('id')->first();
        if ($existing !== null) {
            return $existing;
        }

        return static::query()->firstOrCreate(
            ['id' => 1],
            [
                'app_name' => 'Solvzie.fess',
                'description' => 'Platform NGL dan pesan anonim.',
                'notifications_enabled' => true,
            ],
        );
    }
}
