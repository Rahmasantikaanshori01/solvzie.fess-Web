<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdminAccess
{
    public function handle(Request $request, Closure $next): Response
    {
        if (Auth::guard('admin')->check()) {
            $admin = Auth::guard('admin')->user();
            if (!$admin || !$admin->is_active) {
                return response()->json([
                    'message' => 'Akses ditolak. Akun admin tidak aktif.',
                ], 403);
            }

            return $next($request);
        }

        if (Auth::guard('web')->check()) {
            return response()->json([
                'message' => 'Akses ditolak. Hanya admin yang dapat mengakses resource ini.',
            ], 403);
        }

        return response()->json([
            'message' => 'Unauthenticated.',
        ], 401);
    }
}
