<?php

namespace App\Http\Controllers;

use App\Models\MenuItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MenuController extends Controller
{
    public function index(Request $request)
    {
        $query = MenuItem::with('category');

        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->has('search')) {
            $query->where('name', 'like', '%' . $request->search . '%');
        }

        if ($request->has('available')) {
            $query->where('is_available', $request->boolean('available'));
        }

        $items = $query->orderBy('category_id')->orderBy('name')->get();

        return response()->json($items);
    }

    public function show($id)
    {
        $item = MenuItem::with('category')->findOrFail($id);
        return response()->json($item);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'category_id'        => 'required|exists:categories,id',
            'name'               => 'required|string|max:100',
            'description'        => 'nullable|string',
            'price'              => 'required|numeric|min:0',
            'stock_quantity'     => 'required|integer|min:0',
            'low_stock_threshold'=> 'nullable|integer|min:0',
            'is_available'       => 'boolean',
        ]);

        $item = MenuItem::create($data);

        return response()->json($item->load('category'), 201);
    }

    public function update(Request $request, $id)
    {
        $item = MenuItem::findOrFail($id);

        $data = $request->validate([
            'category_id'        => 'sometimes|exists:categories,id',
            'name'               => 'sometimes|string|max:100',
            'description'        => 'nullable|string',
            'price'              => 'sometimes|numeric|min:0',
            'stock_quantity'     => 'sometimes|integer|min:0',
            'low_stock_threshold'=> 'nullable|integer|min:0',
            'is_available'       => 'boolean',
        ]);

        $item->update($data);

        return response()->json($item->load('category'));
    }

    public function destroy($id)
    {
        $item = MenuItem::findOrFail($id);
        $item->delete();
        return response()->json(['message' => 'Item deleted.']);
    }

    public function toggleAvailability($id)
    {
        $item = MenuItem::findOrFail($id);
        $item->update(['is_available' => ! $item->is_available]);
        return response()->json($item);
    }

    public function uploadImage(Request $request, $id)
    {
        $request->validate(['image' => 'required|image|max:2048']);
        $item = MenuItem::findOrFail($id);
        $path = $request->file('image')->store('menu-images', 'public');
        $item->update(['image_url' => Storage::url($path)]);
        return response()->json(['image_url' => $item->image_url]);
    }
}
