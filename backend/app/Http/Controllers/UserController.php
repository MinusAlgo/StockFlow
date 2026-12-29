<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index()
    {
        $users = User::select(
            'id',
            'name',
            'email',
            'role',
            'is_active',
            'created_at'
        )
            ->latest('id')
            ->get();

        return response()->json($users);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100'
            ],

            'email' => [
                'required',
                'email',
                'max:255',
                'unique:users,email'
            ],

            'password' => [
                'required',
                'string',
                'min:12',
                'max:72',
                'confirmed'
            ],

            'role' => [
                'required',
                'in:admin,staff'
            ]
        ]);

        $user = new User();

        $user->name = $validated['name'];

        $user->email = $validated['email'];

        $user->password = Hash::make(
            $validated['password']
        );

        $user->role = $validated['role'];

        $user->is_active = true;

        $user->save();

        return response()->json([
            'message' => 'Account created successfully.',

            'data' => $user->only([
                'id',
                'name',
                'email',
                'role',
                'is_active'
            ])
        ], 201);
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'role' => [
                'sometimes',
                'required',
                'in:admin,staff'
            ],

            'is_active' => [
                'sometimes',
                'required',
                'boolean'
            ]
        ]);

        if (empty($validated)) {
            return response()->json([
                'message' => 'No changes provided.'
            ], 422);
        }

        if ($request->user()->id === $user->id) {
            return response()->json([
                'message' => 'You cannot change your own role or status.'
            ], 403);
        }

        return DB::transaction(function () use (
            $request,
            $user,
            $validated
        ) {
            $accounts = User::whereIn('id', [
                $request->user()->id,
                $user->id
            ])
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $admin = $accounts->get(
                $request->user()->id
            );

            $target = $accounts->get($user->id);

            abort_unless(
                $admin &&
                $admin->role === 'admin' &&
                $admin->is_active,
                403
            );

            abort_unless($target, 404);

            if (array_key_exists('role', $validated)) {
                $target->role = $validated['role'];
            }

            if (array_key_exists('is_active', $validated)) {
                $target->is_active = $validated['is_active'];
            }

            if ($target->isDirty(['role', 'is_active'])) {
                $target->session_version++;
            }

            $target->save();

            return response()->json([
                'message' => 'Account updated successfully.',

                'data' => $target->only([
                    'id',
                    'name',
                    'email',
                    'role',
                    'is_active'
                ])
            ]);
        });
    }
}