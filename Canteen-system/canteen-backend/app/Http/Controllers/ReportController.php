<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\MenuItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ReportController extends Controller
{
    public function sales(Request $request)
    {
        $period    = $request->get('period', 'daily');   // daily|weekly|monthly
        $startDate = $request->get('start', now()->subDays(30)->toDateString());
        $endDate   = $request->get('end', now()->toDateString());

        $groupBy = match ($period) {
            'weekly'  => DB::raw('YEARWEEK(created_at, 1)'),
            'monthly' => DB::raw('DATE_FORMAT(created_at, "%Y-%m")'),
            default   => DB::raw('DATE(created_at)'),
        };

        $label = match ($period) {
            'weekly'  => DB::raw('MIN(DATE(created_at)) as label'),
            'monthly' => DB::raw('DATE_FORMAT(created_at, "%Y-%m") as label'),
            default   => DB::raw('DATE(created_at) as label'),
        };

        $sales = Order::select(
                $label,
                DB::raw('SUM(total_amount) as revenue'),
                DB::raw('COUNT(*) as order_count')
            )
            ->where('status', 'completed')
            ->whereBetween(DB::raw('DATE(created_at)'), [$startDate, $endDate])
            ->groupBy($groupBy)
            ->orderBy('label')
            ->get();

        return response()->json($sales);
    }

    public function bestSellers(Request $request)
    {
        $limit = $request->get('limit', 10);
        $start = $request->get('start', now()->subDays(30)->toDateString());
        $end   = $request->get('end', now()->toDateString());

        $items = OrderItem::select(
                'menu_item_id',
                DB::raw('SUM(quantity) as total_quantity'),
                DB::raw('SUM(subtotal) as total_revenue')
            )
            ->whereHas('order', fn($q) => $q->where('status', 'completed')
                ->whereBetween(DB::raw('DATE(created_at)'), [$start, $end]))
            ->with('menuItem:id,name,price,image_url')
            ->groupBy('menu_item_id')
            ->orderByDesc('total_revenue')
            ->limit($limit)
            ->get();

        return response()->json($items);
    }

    public function orderTrends(Request $request)
    {
        $start = $request->get('start', now()->subDays(30)->toDateString());
        $end   = $request->get('end', now()->toDateString());

        $trends = Order::select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('COUNT(*) as total_orders'),
                DB::raw('SUM(CASE WHEN status="completed" THEN 1 ELSE 0 END) as completed'),
                DB::raw('SUM(CASE WHEN status="cancelled" THEN 1 ELSE 0 END) as cancelled')
            )
            ->whereBetween(DB::raw('DATE(created_at)'), [$start, $end])
            ->groupBy(DB::raw('DATE(created_at)'))
            ->orderBy('date')
            ->get();

        return response()->json($trends);
    }

    public function categoryBreakdown(Request $request)
    {
        $start = $request->get('start', now()->subDays(30)->toDateString());
        $end   = $request->get('end', now()->toDateString());

        $breakdown = OrderItem::select(
                'categories.name as category',
                'categories.color',
                DB::raw('SUM(order_items.subtotal) as revenue'),
                DB::raw('SUM(order_items.quantity) as quantity')
            )
            ->join('menu_items', 'order_items.menu_item_id', '=', 'menu_items.id')
            ->join('categories', 'menu_items.category_id', '=', 'categories.id')
            ->whereHas('order', fn($q) => $q->where('status', 'completed')
                ->whereBetween(DB::raw('DATE(orders.created_at)'), [$start, $end]))
            ->groupBy('categories.id', 'categories.name', 'categories.color')
            ->orderByDesc('revenue')
            ->get();

        return response()->json($breakdown);
    }

    public function summary(Request $request)
    {
        $today   = today()->toDateString();
        $month   = now()->format('Y-m');

        $totalRevenue   = Order::completed()->sum('total_amount');
        $todayRevenue   = Order::completed()->whereDate('created_at', $today)->sum('total_amount');
        $monthRevenue   = Order::completed()->where(DB::raw('DATE_FORMAT(created_at, "%Y-%m")'), $month)->sum('total_amount');

        $totalOrders    = Order::count();
        $todayOrders    = Order::whereDate('created_at', $today)->count();
        $pendingOrders  = Order::whereIn('status', ['pending', 'preparing', 'ready'])->count();

        $avgOrderValue  = Order::completed()->avg('total_amount') ?? 0;

        return response()->json([
            'revenue' => [
                'total'   => round($totalRevenue, 2),
                'today'   => round($todayRevenue, 2),
                'monthly' => round($monthRevenue, 2),
            ],
            'orders' => [
                'total'   => $totalOrders,
                'today'   => $todayOrders,
                'pending' => $pendingOrders,
            ],
            'avg_order_value' => round($avgOrderValue, 2),
        ]);
    }
}
