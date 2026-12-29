<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string']
        ]);

        $credentials['is_active'] = true;

        if (!Auth::attempt($credentials)) {

            return response()->json([
                'message' => 'Invalid credentials or inactive account.'
            ], 401);
        }

        $request->session()->regenerate();

        $request->session()->put(
            'session_version',
            $request->user()->session_version
        );

        return response()->json([

            'message' => 'Login successful.',

            'user' => $request->user()->only([
                'id',
                'name',
                'email',
                'role',
                'is_active',
                'created_at'
            ])

        ]);
    }

    public function user(Request $request)
    {
        return response()->json(

            $request->user()->only([
                'id',
                'name',
                'email',
                'role',
                'is_active',
                'created_at'
            ])

        );
    }

    public function logout(Request $request)
    {
        Auth::logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Logout successful.'
        ]);
    }
}