<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdatePlatformSettingRequest;
use App\Http\Resources\PlatformSettingResource;
use App\Models\Admin;
use App\Models\PlatformSetting;
use App\Services\ActivityLogService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SettingController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLogService,
    ) {
    }

    public function show(Request $request): JsonResponse
    {
        $setting = PlatformSetting::current();

        return response()->json([
            'message' => 'Pengaturan platform berhasil diambil',
            'data' => PlatformSettingResource::make($setting)->resolve($request),
        ]);
    }

    public function update(UpdatePlatformSettingRequest $request): JsonResponse
    {
        $setting = PlatformSetting::current();
        $setting->fill($request->validated());
        $setting->save();

        $admin = Auth::guard('admin')->user();
        if ($admin instanceof Admin) {
            $this->activityLogService->recordAdmin(
                $admin,
                'Ubah Pengaturan Platform',
                "Memperbarui pengaturan aplikasi ({$setting->app_name})",
                "PlatformSetting #{$setting->id}",
                $request,
            );
        }

        return response()->json([
            'message' => 'Pengaturan platform berhasil disimpan',
            'data' => PlatformSettingResource::make($setting)->resolve($request),
        ]);
    }
}
