<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        RateLimiter::for('auth-mobile', function (Request $request) {
            $identifier = mb_strtolower((string) $request->input('username', $request->input('email', 'guest')));

            return Limit::perMinute(15)->by($identifier . '|' . $request->ip());
        });

        RateLimiter::for('public-message', function (Request $request) {
            $slug = mb_strtolower((string) $request->route('slug', 'unknown'));

            return Limit::perMinute(20)->by($slug . '|' . $request->ip());
        });
    }
}
