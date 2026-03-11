<?php

namespace App\Http\Controllers;

use App\Models\MenuItem;
use App\Models\InventoryLog;
use Illuminate\Http\Request;

class InventoryController extends Controller
{
    public function index(Request $request)
    {
        $query = MenuItem::with('category')->orderBy('name');

        if ($request->has('low_stock')) {
            $query->whereColumn('stock_quantity', '<=', 'low_stock_threshold');
        }

        return response()->json($query->get());
    }

    public function update(Request $request, $id)
    {
        $request->validate([
            'stock_quantity'     => 'required|integer|min:0',
            'reason'             => 'nullable|string',
        ]);

        $item   = MenuItem::findOrFail($id);
        $before = $item->stock_quantity;
        $after  = $request->stock_quantity;
        $change = $after - $before;

        $item->update([
            'stock_quantity' => $after,
            'is_available'   => $after > 0,
        ]);

        InventoryLog::create([
            'menu_item_id'    => $item->id,
            'user_id'         => auth()->id(),
            'type'            => $change >= 0 ? 'restock' : 'adjustment',
            'quantity_change' => $change,
            'quantity_before' => $before,
            'quantity_after'  => $after,
            'reason'          => $request->reason ?? 'Manual adjustment',
        ]);

        return response()->json($item->load('category'));
    }

    public function logs(Request $request)
    {
        $logs = InventoryLog::with(['menuItem', 'user'])
            ->orderByDesc('created_at')
            ->paginate(50);

        return response()->json($logs);
    }

    public function bulkRestock(Request $request)
    {
        $request->validate([
            'items'             => 'required|array',
            'items.*.id'        => 'required|exists:menu_items,id',
            'items.*.quantity'  => 'required|integer|min:1',
        ]);

        foreach ($request->items as $itemData) {
            $item   = MenuItem::findOrFail($itemData['id']);
            $before = $item->stock_quantity;
            $item->increment('stock_quantity', $itemData['quantity']);
            $item->update(['is_available' => true]);

            InventoryLog::create([
                'menu_item_id'    => $item->id,
                'user_id'         => auth()->id(),
                'type'            => 'restock',
                'quantity_change' => $itemData['quantity'],
                'quantity_before' => $before,
                'quantity_after'  => $item->fresh()->stock_quantity,
                'reason'          => 'Bulk restock',
            ]);
        }

        return response()->json(['message' => 'Bulk restock completed.']);
    }
}
