
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Admin\ActivityLogController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\MessageController;
use App\Http\Controllers\Admin\NglController;
use App\Http\Controllers\Admin\PremiumOrderController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\Api\AdminAuthController;
use App\Http\Controllers\Api\AdminUserController;
use App\Http\Middleware\EnsureAdminAccess;

Route::get('/', function () {
    return view('welcome');
});

// Admin Authentication
Route::prefix('api/admin')->group(function () {

    // CSRF Token
    Route::get('/csrf-token', function () {
        return response()->json([
            'csrf_token' => csrf_token(),
        ]);
    });

    // Login Admin
    Route::post('/login', [AdminAuthController::class, 'login']);

    // Route khusus Admin yang sudah login
    Route::middleware('auth:admin')->group(function () {
        Route::get('/me', [AdminAuthController::class, 'me']);
        Route::post('/logout', [AdminAuthController::class, 'logout']);
    });

    // Route Admin terproteksi (401 jika belum login, 403 jika bukan admin aktif)
    Route::middleware(EnsureAdminAccess::class)->group(function () {
        Route::get('/users', [AdminUserController::class, 'index']);
        Route::get('/users/{id}', [AdminUserController::class, 'show']);
        Route::patch('/users/{id}/status', [AdminUserController::class, 'updateStatus']);

        Route::get('/dashboard', [DashboardController::class, 'index']);

        Route::get('/ngls', [NglController::class, 'index']);
        Route::get('/ngls/{id}', [NglController::class, 'show']);
        Route::patch('/ngls/{id}/status', [NglController::class, 'updateStatus']);

        Route::get('/messages', [MessageController::class, 'index']);
        Route::get('/messages/{id}', [MessageController::class, 'show']);
        Route::patch('/messages/{id}/review', [MessageController::class, 'review']);

        Route::get('/premium-orders', [PremiumOrderController::class, 'index']);
        Route::get('/premium-orders/{id}', [PremiumOrderController::class, 'show']);
        Route::patch('/premium-orders/{id}/approve', [PremiumOrderController::class, 'approve']);
        Route::patch('/premium-orders/{id}/reject', [PremiumOrderController::class, 'reject']);
        Route::get('/premium-orders/{id}/proof', [PremiumOrderController::class, 'proof']);

        Route::get('/activity-logs', [ActivityLogController::class, 'index']);

        Route::get('/settings', [SettingController::class, 'show']);
        Route::put('/settings', [SettingController::class, 'update']);
    });

});
