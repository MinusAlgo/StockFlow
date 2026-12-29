<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\SaleController;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\UserController;

use App\Http\Middleware\AdminMiddleware;
use App\Http\Middleware\EnsureAccountIsActive;

Route::get('/', function () {
    return view('welcome');
});

Route::prefix('api')->group(function () {

    // CSRF

    Route::get('/csrf-cookie', function () {
        return response()->noContent();
    });

    // Login

    Route::post('/login', [
        AuthController::class,
        'login'
    ])->middleware('throttle:5,1');

    // Protected routes

    Route::middleware([
        'auth:web',
        EnsureAccountIsActive::class
    ])->group(function () {

        // Current user

        Route::get('/user', [
            AuthController::class,
            'user'
        ]);

        Route::post('/logout', [
            AuthController::class,
            'logout'
        ]);

        // Dashboard

        Route::get('/dashboard', [
            DashboardController::class,
            'index'
        ]);

        // Analytics

        Route::get('/analytics', [
            AnalyticsController::class,
            'index'
        ]);

        // Products

        Route::apiResource(
            'products',
            ProductController::class
        )->only([
            'index',
            'show'
        ]);

        // Categories

        Route::apiResource(
            'categories',
            CategoryController::class
        )->only([
            'index',
            'show'
        ]);

        // Sales

        Route::apiResource(
            'sales',
            SaleController::class
        )->only([
            'index',
            'store',
            'show'
        ]);

        // Settings

        Route::put('/profile', [
            SettingsController::class,
            'updateProfile'
        ]);

        Route::put('/change-password', [
            SettingsController::class,
            'changePassword'
        ])->middleware('throttle:5,1');

        // Admin Only

        Route::middleware(
            AdminMiddleware::class
        )->group(function () {

            Route::apiResource(
                'products',
                ProductController::class
            )->only([
                'store',
                'update',
                'destroy'
            ]);

            Route::apiResource(
                'categories',
                CategoryController::class
            )->only([
                'store',
                'update',
                'destroy'
            ]);

            // User Management

            Route::apiResource(
                'users',
                UserController::class
            )->only([
                'index',
                'store',
                'update'
            ]);

        });
    });
});