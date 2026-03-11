<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\UserController;


/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

// Public menu browsing
Route::get('/menu', [MenuController::class, 'index']);
Route::get('/menu/{id}', [MenuController::class, 'show']);
Route::get('/categories', [CategoryController::class, 'index']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // ── Admin only ──────────────────────────────────────────────────────
    Route::middleware('role:admin')->group(function () {
        // User management
        Route::apiResource('/users', UserController::class);

        // Menu management (create / update / delete)
        Route::post('/menu', [MenuController::class, 'store']);
        Route::put('/menu/{id}', [MenuController::class, 'update']);
        Route::delete('/menu/{id}', [MenuController::class, 'destroy']);
        Route::patch('/menu/{id}/toggle', [MenuController::class, 'toggleAvailability']);
        Route::post('/menu/{id}/image', [MenuController::class, 'uploadImage']);

        // Category management
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::put('/categories/{id}', [CategoryController::class, 'update']);
        Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

        // Reports
        Route::get('/reports/sales', [ReportController::class, 'sales']);
        Route::get('/reports/best-sellers', [ReportController::class, 'bestSellers']);
        Route::get('/reports/order-trends', [ReportController::class, 'orderTrends']);
        Route::get('/reports/category-breakdown', [ReportController::class, 'categoryBreakdown']);
        Route::get('/reports/summary', [ReportController::class, 'summary']);

        // Inventory bulk restock
        Route::post('/inventory/bulk-restock', [InventoryController::class, 'bulkRestock']);
    });

    // ── Admin + Cashier ─────────────────────────────────────────────────
    Route::middleware('role:admin,cashier')->group(function () {
        // Inventory
        Route::get('/inventory', [InventoryController::class, 'index']);
        Route::put('/inventory/{id}', [InventoryController::class, 'update']);
        Route::get('/inventory/logs', [InventoryController::class, 'logs']);

        // Orders
        Route::get('/orders', [OrderController::class, 'index']);
        Route::post('/orders', [OrderController::class, 'store']);
        Route::get('/orders/{id}', [OrderController::class, 'show']);
        Route::patch('/orders/{id}/status', [OrderController::class, 'updateStatus']);
    });

    // ── Customer ────────────────────────────────────────────────────────
    Route::middleware('role:customer')->group(function () {
        Route::get('/my-orders', [OrderController::class, 'myOrders']);
        Route::post('/orders', [OrderController::class, 'store']);
        Route::get('/orders/{id}/track', [OrderController::class, 'track']);
    });
});
