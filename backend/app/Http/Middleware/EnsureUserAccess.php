<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserAccess
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'message' => 'Unauthenticated.',
            ], 401);
        }

        if (!$user instanceof User) {
            return response()->json([
                'message' => 'Akses ditolak. Endpoint ini khusus akun user.',
            ], 403);
        }

        if (($user->status ?? 'active') !== 'active') {
            return response()->json([
                'message' => 'Akun kamu sedang dinonaktifkan oleh admin.',
            ], 403);
        }

        if ($user->last_active_at === null || $user->last_active_at->lt(now()->subMinute())) {
            $user->forceFill(['last_active_at' => now()])->saveQuietly();
        }

        return $next($request);
    }
}
