<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\Admin;
use App\Models\User;
use Illuminate\Http\Request;

class ActivityLogService
{
    public function record(
        string $actorType,
        ?int $actorId,
        string $actorUsername,
        string $activity,
        ?string $description = null,
        ?string $target = null,
        ?string $ipAddress = null,
    ): ActivityLog {
        return ActivityLog::create([
            'actor_type' => $actorType,
            'actor_id' => $actorId,
            'actor_username' => $actorUsername,
            'activity' => $activity,
            'description' => $description,
            'target' => $target,
            'ip_address' => $ipAddress ?? request()?->ip(),
        ]);
    }

    public function recordAdmin(
        Admin $admin,
        string $activity,
        ?string $description = null,
        ?string $target = null,
        ?Request $request = null,
    ): ActivityLog {
        return $this->record(
            'admin',
            $admin->id,
            $admin->username,
            $activity,
            $description,
            $target,
            $request?->ip(),
        );
    }

    public function recordUser(
        User $user,
        string $activity,
        ?string $description = null,
        ?string $target = null,
        ?Request $request = null,
    ): ActivityLog {
        return $this->record(
            'user',
            $user->id,
            $user->username ?? $user->name,
            $activity,
            $description,
            $target,
            $request?->ip(),
        );
    }
}
