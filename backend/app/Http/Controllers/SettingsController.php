<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class SettingsController extends Controller
{
    public function updateProfile(Request $request)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100'
            ],
        ]);

        $user = $request->user();

        $user->name = $validated['name'];

        $user->save();

        return response()->json([
            'message' => 'Profile updated successfully.',
            'user' => $user->only([
                'id',
                'name',
                'email',
                'role',
                'created_at'
            ])
        ]);
    }

    public function changePassword(Request $request)
    {
        $validated = $request->validate([
            'current_password' => [
                'required',
                'current_password'
            ],

            'password' => [
                'required',
                'string',
                'min:12',
                'max:72',
                'different:current_password',
                'confirmed'
            ]
        ]);

        $user = $request->user();

        $user->password = Hash::make(
            $validated['password']
        );

        $user->save();

        $request->session()->regenerate();

        return response()->json([
            'message' => 'Password changed successfully.'
        ]);
    }
}