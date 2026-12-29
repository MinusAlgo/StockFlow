<?php

namespace App\Http\Controllers;

use App\Models\Sale;
use App\Models\SaleItem;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function index()
    {
        $today = CarbonImmutable::now('Asia/Yangon')
            ->startOfDay();

        $tomorrow = $today->addDay();

        $monthStart = $today->startOfMonth();

        $todayRevenue = Sale::where(
            'created_at', '>=', $today->utc()
        )->where(
            'created_at', '<', $tomorrow->utc()
        )->sum('total');

        $monthlyRevenue = Sale::where(
            'created_at', '>=', $monthStart->utc()
        )->where(
            'created_at', '<', $tomorrow->utc()
        )->sum('total');

        $totalTransactions = Sale::count();

        $totalRevenue = Sale::sum('total');

        $salesChart = [];

        for ($i = 6; $i >= 0; $i--) {

            $date = $today->subDays($i);

            $revenue = Sale::where(
                'created_at', '>=', $date->utc()
            )->where(
                'created_at', '<', $date->addDay()->utc()
            )->sum('total');

            $salesChart[] = [
                'date' => $date->format('d M'),
                'revenue' => (float) $revenue
            ];
        }

        $topProducts = SaleItem::select(
            'product_id',
            DB::raw('MAX(product_name) as product_name'),
            DB::raw('SUM(quantity) as total_sold'),
            DB::raw('SUM(subtotal) as total_amount')
        )
            ->groupBy('product_id')
            ->orderByDesc('total_sold')
            ->limit(5)
            ->get();

        $recentSales = Sale::latest('id')
            ->limit(5)
            ->get();

        return response()->json([
            'today_revenue' => (float) $todayRevenue,
            'monthly_revenue' => (float) $monthlyRevenue,
            'total_revenue' => (float) $totalRevenue,
            'total_transactions' => $totalTransactions,
            'sales_chart' => $salesChart,
            'top_products' => $topProducts,
            'recent_sales' => $recentSales
        ]);
    }
}