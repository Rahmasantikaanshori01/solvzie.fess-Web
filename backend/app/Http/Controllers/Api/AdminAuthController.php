<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Services\ActivityLogService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AdminAuthController extends Controller
{
    public function __construct(
        private readonly ActivityLogService $activityLogService,
    ) {
    }
    /**
     * Login Admin
     */
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);

        $credentials['is_active'] = true;

        if (!Auth::guard('admin')->attempt($credentials)) {
            throw ValidationException::withMessages([
                'username' => ['Username atau password salah.'],
            ]);
        }

        $request->session()->regenerate();

        $admin = Auth::guard('admin')->user();
        if ($admin instanceof Admin) {
            $this->activityLogService->recordAdmin(
                $admin,
                'Login Admin',
                'Admin berhasil masuk ke panel admin',
                null,
                $request,
            );
        }

        return response()->json([
            'message' => 'Login berhasil',
            'data' => $admin,
        ]);
    }

    /**
     * Get current Admin
     */
    public function me()
    {
        return response()->json([
            'data' => Auth::guard('admin')->user(),
        ]);
    }

    /**
     * Logout Admin
     */
    public function logout(Request $request)
    {
        $admin = Auth::guard('admin')->user();

        Auth::guard('admin')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        if ($admin instanceof Admin) {
            $this->activityLogService->recordAdmin(
                $admin,
                'Logout Admin',
                'Admin keluar dari panel admin',
                null,
                $request,
            );
        }

        return response()->json([
            'message' => 'Logout Admin berhasil',
        ]);
    }
}
