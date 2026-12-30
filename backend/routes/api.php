<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\DeviceTokenController;
use App\Http\Controllers\Api\V1\MembershipController;
use App\Http\Controllers\Api\V1\MessageController;
use App\Http\Controllers\Api\V1\NglController;
use App\Http\Controllers\Api\V1\PremiumOrderController;
use App\Http\Controllers\Api\V1\ProfileController;
use App\Http\Controllers\Api\V1\PublicNglController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public NGL endpoints (consumed by web/ngl-public)
    Route::prefix('public')->group(function () {
        Route::get('/songs/search', [PublicNglController::class, 'searchSongs'])
            ->middleware('throttle:public-message');
        Route::get('/ngls/{slug}', [PublicNglController::class, 'show']);
        Route::post('/ngls/{slug}/messages', [PublicNglController::class, 'storeMessage'])
            ->middleware('throttle:public-message');
    });

    // Authentication (multi-device Sanctum tokens)
    Route::prefix('auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register'])
            ->middleware('throttle:auth-mobile');
        Route::post('/login', [AuthController::class, 'login'])
            ->middleware('throttle:auth-mobile');
        Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])
            ->middleware('throttle:auth-mobile');

        Route::middleware(['auth:sanctum', 'user.active'])->group(function () {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);
        });
    });

    // Authenticated User endpoints (Mobile Client)
    Route::middleware(['auth:sanctum', 'user.active'])->group(function () {
        // Dashboard sync
        Route::get('/dashboard', [DashboardController::class, 'index']);

        // Profile & Account settings
        Route::get('/profile', [ProfileController::class, 'show']);
        Route::get('/profile/check-availability', [ProfileController::class, 'checkAvailability']);
        Route::patch('/profile', [ProfileController::class, 'update']);
        Route::post('/profile/avatar', [ProfileController::class, 'uploadAvatar']);
        Route::delete('/profile/avatar', [ProfileController::class, 'deleteAvatar']);
        Route::post('/profile/verify-password', [ProfileController::class, 'verifyPassword']);
        Route::patch('/profile/password', [ProfileController::class, 'updatePassword']);
        Route::get('/profile/notifications', [ProfileController::class, 'notifications']);
        Route::patch('/profile/notifications', [ProfileController::class, 'updateNotifications']);

        // FCM Device Tokens (Push Notifications)
        Route::post('/device-tokens', [DeviceTokenController::class, 'store']);
        Route::delete('/device-tokens', [DeviceTokenController::class, 'destroy']);

        // NGL Management & Design Customization
        Route::get('/ngls', [NglController::class, 'index']);
        Route::get('/ngls/check-slug', [NglController::class, 'checkSlug']);
        Route::post('/ngls', [NglController::class, 'store']);
        Route::get('/ngls/{id}', [NglController::class, 'show']);
        Route::patch('/ngls/{id}', [NglController::class, 'update']);
        Route::post('/ngls/{id}/design', [NglController::class, 'updateDesign']);
        Route::patch('/ngls/{id}/design', [NglController::class, 'updateDesign']);
        Route::patch('/ngls/{id}/toggle', [NglController::class, 'toggleStatus']);
        Route::post('/ngls/{id}/shared', [NglController::class, 'recordShare']);
        Route::delete('/ngls/{id}', [NglController::class, 'destroy']);

        // Inbox, Message Detail, Archive & Instagram Story Status
        Route::get('/messages', [MessageController::class, 'index']);
        Route::get('/messages/counts', [MessageController::class, 'counts']);
        Route::get('/messages/{id}', [MessageController::class, 'show']);
        Route::patch('/messages/{id}/read', [MessageController::class, 'markRead']);
        Route::patch('/messages/{id}/archive', [MessageController::class, 'archive']);
        Route::patch('/messages/{id}/restore', [MessageController::class, 'restore']);
        Route::get('/messages/{id}/story', [MessageController::class, 'storyData']);
        Route::post('/messages/{id}/story-published', [MessageController::class, 'markStoryPublished']);

        // Membership & Premium Orders
        Route::get('/membership/plans', [MembershipController::class, 'plans']);
        Route::get('/membership', [MembershipController::class, 'show']);
        Route::get('/premium-orders', [PremiumOrderController::class, 'index']);
        Route::get('/premium-orders/{id}', [PremiumOrderController::class, 'show']);
        Route::post('/premium-orders', [PremiumOrderController::class, 'store']);
        Route::get('/premium-orders/{id}/proof', [PremiumOrderController::class, 'proof']);
    });
});
