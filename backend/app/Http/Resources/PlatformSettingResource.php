<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\PlatformSetting
 */
class PlatformSettingResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'app_name' => $this->app_name,
            'description' => $this->description,
            'notifications_enabled' => (bool) $this->notifications_enabled,
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
