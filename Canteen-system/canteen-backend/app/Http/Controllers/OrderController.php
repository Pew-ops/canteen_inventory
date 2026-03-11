<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\MenuItem;
use App\Models\InventoryLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $query = Order::with(['orderItems.menuItem', 'user', 'cashier'])
            ->orderByDesc('created_at');

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('date')) {
            $query->whereDate('created_at', $request->date);
        }

        return response()->json($query->paginate(20));
    }

    public function store(Request $request)
    {
        $request->validate([
            'items'          => 'required|array|min:1',
            'items.*.menu_item_id' => 'required|exists:menu_items,id',
            'items.*.quantity'     => 'required|integer|min:1',
            'payment_method' => 'required|in:cash,card,gcash',
            'notes'          => 'nullable|string',
        ]);

        DB::beginTransaction();
        try {
            $totalAmount = 0;
            $orderItemsData = [];

            foreach ($request->items as $item) {
                $menuItem = MenuItem::findOrFail($item['menu_item_id']);

                if (! $menuItem->is_available) {
                    return response()->json(['message' => "{$menuItem->name} is not available."], 422);
                }
                if ($menuItem->stock_quantity < $item['quantity']) {
                    return response()->json(['message' => "Insufficient stock for {$menuItem->name}."], 422);
                }

                $subtotal = $menuItem->price * $item['quantity'];
                $totalAmount += $subtotal;

                $orderItemsData[] = [
                    'menu_item_id' => $menuItem->id,
                    'quantity'     => $item['quantity'],
                    'unit_price'   => $menuItem->price,
                    'subtotal'     => $subtotal,
                ];
            }

            $order = Order::create([
                'user_id'        => auth()->id(),
                'cashier_id'     => auth()->user()->role === 'cashier' ? auth()->id() : null,
                'status'         => 'pending',
                'total_amount'   => $totalAmount,
                'payment_method' => $request->payment_method,
                'notes'          => $request->notes,
            ]);

            foreach ($orderItemsData as $itemData) {
                $order->orderItems()->create($itemData);

                // Deduct stock
                $menuItem = MenuItem::find($itemData['menu_item_id']);
                $before = $menuItem->stock_quantity;
                $menuItem->decrementStock($itemData['quantity']);

                InventoryLog::create([
                    'menu_item_id'    => $menuItem->id,
                    'user_id'         => auth()->id(),
                    'type'            => 'deduct',
                    'quantity_change' => -$itemData['quantity'],
                    'quantity_before' => $before,
                    'quantity_after'  => $menuItem->fresh()->stock_quantity,
                    'reason'          => "Order #{$order->order_number}",
                ]);
            }

            DB::commit();
            return response()->json($order->load(['orderItems.menuItem', 'user']), 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Order failed: ' . $e->getMessage()], 500);
        }
    }

    public function show($id)
    {
        $order = Order::with(['orderItems.menuItem', 'user', 'cashier'])->findOrFail($id);
        return response()->json($order);
    }

    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:pending,preparing,ready,completed,cancelled',
        ]);

        $order = Order::findOrFail($id);

        // Restore stock if cancelled
        if ($request->status === 'cancelled' && $order->status !== 'cancelled') {
            foreach ($order->orderItems as $item) {
                $menuItem = MenuItem::find($item->menu_item_id);
                $before = $menuItem->stock_quantity;
                $menuItem->increment('stock_quantity', $item->quantity);

                InventoryLog::create([
                    'menu_item_id'    => $menuItem->id,
                    'user_id'         => auth()->id(),
                    'type'            => 'restock',
                    'quantity_change' => $item->quantity,
                    'quantity_before' => $before,
                    'quantity_after'  => $menuItem->fresh()->stock_quantity,
                    'reason'          => "Order #{$order->order_number} cancelled",
                ]);
            }
        }

        $order->update(['status' => $request->status]);
        return response()->json($order->load(['orderItems.menuItem']));
    }

    public function myOrders(Request $request)
    {
        $orders = Order::with('orderItems.menuItem')
            ->where('user_id', auth()->id())
            ->orderByDesc('created_at')
            ->paginate(10);

        return response()->json($orders);
    }

    public function track($id)
    {
        $order = Order::with('orderItems.menuItem')
            ->where('id', $id)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        return response()->json($order);
    }
}
