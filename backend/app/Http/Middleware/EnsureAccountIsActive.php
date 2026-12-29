<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureAccountIsActive
{
    public function handle(
        Request $request,
        Closure $next
    ): Response {

        $user = $request->user();

        $sessionVersion = $request->session()
            ->get('session_version');

        if (
            !$user ||
            !$user->is_active ||
            (int) $sessionVersion !== (int) $user->session_version
        ) {

            Auth::logout();

            $request->session()->invalidate();

            $request->session()->regenerateToken();

            return response()->json([
                'message' => 'Session expired or account disabled.'
            ], 401);
        }

        return $next($request);
    }
}