<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\ProductController;

use App\Http\Controllers\CategoryController;

use App\Http\Controllers\DashboardController;

use App\Http\Controllers\SaleController;

use App\Http\Controllers\AnalyticsController;


Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

//Product Management
Route::apiResource('products', ProductController::class);

//Category Management
Route::apiResource('categories', CategoryController::class);

//Dashboard Controller
Route::get('/dashboard', [
    DashboardController::class,
    'index'
]);

Route::apiResource('sales', SaleController::class)
    ->only(['index', 'store', 'show']);

Route::get('/analytics', [AnalyticsController::class, 'index']);