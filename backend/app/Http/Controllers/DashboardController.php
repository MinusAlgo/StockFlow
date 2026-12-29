<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $totalProducts = Product::count();

        $totalCategories = Category::count();

        $totalStock = Product::sum('stock');

        $inventoryValue = Product::selectRaw(
            'COALESCE(SUM(price * stock), 0) as total'
        )->value('total');

        $lowStockCount = Product::whereBetween(
            'stock',
            [1, 5]
        )->count();

        $outOfStockCount = Product::where(
            'stock',
            0
        )->count();

        $inStockCount = Product::where(
            'stock',
            '>',
            5
        )->count();

        $recentProducts = Product::with('category')
            ->latest('id')
            ->limit(5)
            ->get();

        $lowStockProducts = Product::where(
            'stock',
            '<=',
            5
        )
            ->orderBy('stock')
            ->limit(5)
            ->get();

        return response()->json([

            'total_products' => $totalProducts,

            'total_categories' => $totalCategories,

            'total_stock' => (int) $totalStock,

            'inventory_value' => $inventoryValue,

            'low_stock_count' => $lowStockCount,

            'out_of_stock_count' => $outOfStockCount,

            'in_stock_count' => $inStockCount,

            'recent_products' => $recentProducts,

            'low_stock_products' => $lowStockProducts,

        ]);
    }
}
