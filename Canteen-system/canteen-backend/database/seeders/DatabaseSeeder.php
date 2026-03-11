<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Category;
use App\Models\MenuItem;
use App\Models\Order;
use App\Models\OrderItem;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── Users ───────────────────────────────────────────────────────
        User::create(['name' => 'Admin User',    'email' => 'admin@canteen.com',   'password' => Hash::make('password'), 'role' => 'admin',    'is_active' => true]);
        User::create(['name' => 'Juan Dela Cruz','email' => 'cashier@canteen.com', 'password' => Hash::make('password'), 'role' => 'cashier',  'is_active' => true]);
        User::create(['name' => 'Maria Santos',  'email' => 'cashier2@canteen.com','password' => Hash::make('password'), 'role' => 'cashier',  'is_active' => true]);
        User::create(['name' => 'Pedro Reyes',   'email' => 'customer@canteen.com','password' => Hash::make('password'), 'role' => 'customer', 'is_active' => true]);
        User::create(['name' => 'Ana Gonzalez',  'email' => 'ana@canteen.com',     'password' => Hash::make('password'), 'role' => 'customer', 'is_active' => true]);

        // ── Categories ──────────────────────────────────────────────────
        $categories = [
            ['name' => 'Meals',      'description' => 'Full meals and viands',        'icon' => '🍛', 'color' => '#F59E0B'],
            ['name' => 'Snacks',     'description' => 'Light bites and street food',  'icon' => '🍟', 'color' => '#EF4444'],
            ['name' => 'Beverages',  'description' => 'Hot and cold drinks',          'icon' => '🥤', 'color' => '#3B82F6'],
            ['name' => 'Desserts',   'description' => 'Sweet treats and pastries',    'icon' => '🍰', 'color' => '#EC4899'],
            ['name' => 'Combos',     'description' => 'Value meal combinations',      'icon' => '🎁', 'color' => '#8B5CF6'],
            ['name' => 'Breakfast',  'description' => 'Morning favorites',            'icon' => '🍳', 'color' => '#10B981'],
        ];
        foreach ($categories as $cat) { Category::create($cat); }

        // ── Menu Items ──────────────────────────────────────────────────
        $menuItems = [
            // Meals (category_id: 1)
            ['category_id' => 1, 'name' => 'Adobo Rice Meal',       'description' => 'Classic Filipino adobo with steamed rice', 'price' => 85,  'stock_quantity' => 50, 'low_stock_threshold' => 10],
            ['category_id' => 1, 'name' => 'Sinigang na Baboy',     'description' => 'Pork sinigang with vegetables and rice',   'price' => 95,  'stock_quantity' => 40, 'low_stock_threshold' => 8],
            ['category_id' => 1, 'name' => 'Chicken Inasal',        'description' => 'Grilled chicken with garlic rice',         'price' => 110, 'stock_quantity' => 35, 'low_stock_threshold' => 8],
            ['category_id' => 1, 'name' => 'Pork Sisig',            'description' => 'Sizzling pork sisig with egg',             'price' => 100, 'stock_quantity' => 30, 'low_stock_threshold' => 8],
            ['category_id' => 1, 'name' => 'Beef Caldereta',        'description' => 'Hearty beef stew with potatoes',           'price' => 120, 'stock_quantity' => 25, 'low_stock_threshold' => 5],
            ['category_id' => 1, 'name' => 'Lechon Kawali',         'description' => 'Crispy fried pork belly with rice',        'price' => 115, 'stock_quantity' => 20, 'low_stock_threshold' => 5],

            // Snacks (category_id: 2)
            ['category_id' => 2, 'name' => 'Banana Cue',            'description' => 'Caramelized banana on a stick',            'price' => 15,  'stock_quantity' => 100,'low_stock_threshold' => 20],
            ['category_id' => 2, 'name' => 'Fishball (10 pcs)',      'description' => 'Fried fishballs with sweet chili sauce',   'price' => 25,  'stock_quantity' => 80, 'low_stock_threshold' => 20],
            ['category_id' => 2, 'name' => 'Kwek Kwek',              'description' => 'Orange battered quail eggs',               'price' => 30,  'stock_quantity' => 70, 'low_stock_threshold' => 15],
            ['category_id' => 2, 'name' => 'Tokneneng',              'description' => 'Battered hard boiled eggs',                'price' => 20,  'stock_quantity' => 60, 'low_stock_threshold' => 15],
            ['category_id' => 2, 'name' => 'Cheese Bread',           'description' => 'Soft bread with cheese filling',          'price' => 35,  'stock_quantity' => 50, 'low_stock_threshold' => 10],
            ['category_id' => 2, 'name' => 'Pork BBQ Stick',         'description' => 'Grilled pork skewer in sweet marinade',   'price' => 25,  'stock_quantity' => 60, 'low_stock_threshold' => 10],

            // Beverages (category_id: 3)
            ['category_id' => 3, 'name' => 'Iced Coffee',            'description' => 'Creamy cold brewed coffee',               'price' => 45,  'stock_quantity' => 100,'low_stock_threshold' => 20],
            ['category_id' => 3, 'name' => 'Buko Juice',             'description' => 'Fresh coconut water',                     'price' => 35,  'stock_quantity' => 80, 'low_stock_threshold' => 15],
            ['category_id' => 3, 'name' => 'Calamansi Juice',        'description' => 'Fresh squeezed calamansi juice',          'price' => 30,  'stock_quantity' => 90, 'low_stock_threshold' => 15],
            ['category_id' => 3, 'name' => 'Mango Shake',            'description' => 'Blended fresh mango shake',               'price' => 55,  'stock_quantity' => 60, 'low_stock_threshold' => 10],
            ['category_id' => 3, 'name' => 'Hot Chocolate',          'description' => 'Rich Filipino tablea hot chocolate',       'price' => 40,  'stock_quantity' => 70, 'low_stock_threshold' => 10],
            ['category_id' => 3, 'name' => 'Bottled Water',          'description' => '500ml mineral water',                     'price' => 20,  'stock_quantity' => 200,'low_stock_threshold' => 30],
            ['category_id' => 3, 'name' => 'Softdrinks (Regular)',   'description' => '250ml can softdrink',                     'price' => 30,  'stock_quantity' => 150,'low_stock_threshold' => 30],

            // Desserts (category_id: 4)
            ['category_id' => 4, 'name' => 'Halo-Halo',              'description' => 'Classic Filipino shaved ice dessert',     'price' => 60,  'stock_quantity' => 40, 'low_stock_threshold' => 8],
            ['category_id' => 4, 'name' => 'Leche Flan',             'description' => 'Creamy caramel custard',                  'price' => 45,  'stock_quantity' => 30, 'low_stock_threshold' => 5],
            ['category_id' => 4, 'name' => 'Maja Blanca',            'description' => 'Coconut milk pudding with corn',          'price' => 35,  'stock_quantity' => 35, 'low_stock_threshold' => 5],
            ['category_id' => 4, 'name' => 'Buko Pandan',            'description' => 'Chilled coconut pandan dessert',          'price' => 40,  'stock_quantity' => 25, 'low_stock_threshold' => 5],
            ['category_id' => 4, 'name' => 'Cassava Cake',           'description' => 'Soft and chewy cassava cake slice',       'price' => 30,  'stock_quantity' => 40, 'low_stock_threshold' => 8],

            // Combos (category_id: 5)
            ['category_id' => 5, 'name' => 'Student Combo A',        'description' => 'Rice + Adobo + Calamansi Juice',          'price' => 99,  'stock_quantity' => 30, 'low_stock_threshold' => 5],
            ['category_id' => 5, 'name' => 'Student Combo B',        'description' => 'Rice + Sisig + Softdrink',                'price' => 115, 'stock_quantity' => 30, 'low_stock_threshold' => 5],
            ['category_id' => 5, 'name' => 'Snack + Drink Combo',    'description' => 'Fishball + Buko Juice',                   'price' => 55,  'stock_quantity' => 40, 'low_stock_threshold' => 8],
            ['category_id' => 5, 'name' => 'Budget Meal Deal',       'description' => 'Any meal + water',                        'price' => 95,  'stock_quantity' => 20, 'low_stock_threshold' => 5],

            // Breakfast (category_id: 6)
            ['category_id' => 6, 'name' => 'Tapsilog',               'description' => 'Beef tapa, sinangag, itlog',              'price' => 90,  'stock_quantity' => 40, 'low_stock_threshold' => 8],
            ['category_id' => 6, 'name' => 'Longsilog',              'description' => 'Longganisa, sinangag, itlog',             'price' => 85,  'stock_quantity' => 40, 'low_stock_threshold' => 8],
            ['category_id' => 6, 'name' => 'Tocilog',                'description' => 'Tocino, sinangag, itlog',                 'price' => 85,  'stock_quantity' => 35, 'low_stock_threshold' => 8],
            ['category_id' => 6, 'name' => 'Champorado',             'description' => 'Chocolate rice porridge',                 'price' => 45,  'stock_quantity' => 50, 'low_stock_threshold' => 10],
        ];

        foreach ($menuItems as $item) {
            MenuItem::create(array_merge($item, ['is_available' => true]));
        }

        // ── Orders (200 records) ────────────────────────────────────────
        $statuses   = ['completed', 'completed', 'completed', 'completed', 'cancelled', 'pending', 'preparing', 'ready'];
        $methods    = ['cash', 'card', 'gcash'];
        $userIds    = [4, 5]; // customers
        $cashierIds = [2, 3];
        $menuIds    = MenuItem::pluck('id')->toArray();

        for ($i = 0; $i < 200; $i++) {
            $daysAgo   = rand(0, 60);
            $createdAt = Carbon::now()->subDays($daysAgo)->subHours(rand(0, 8));

            $numItems  = rand(1, 4);
            $orderItemsData = [];
            $total = 0;

            for ($j = 0; $j < $numItems; $j++) {
                $menuItem = MenuItem::find($menuIds[array_rand($menuIds)]);
                $qty      = rand(1, 3);
                $subtotal = $menuItem->price * $qty;
                $total   += $subtotal;
                $orderItemsData[] = [
                    'menu_item_id' => $menuItem->id,
                    'quantity'     => $qty,
                    'unit_price'   => $menuItem->price,
                    'subtotal'     => $subtotal,
                ];
            }

            $status = $statuses[array_rand($statuses)];
            // Recent orders more likely to be active
            if ($daysAgo === 0 && rand(0, 1)) {
                $status = $statuses[array_rand(['pending', 'preparing', 'ready'])];
            }

            $order = Order::create([
                'order_number'   => 'ORD-' . strtoupper(substr(md5(uniqid()), 0, 8)),
                'user_id'        => $userIds[array_rand($userIds)],
                'cashier_id'     => $cashierIds[array_rand($cashierIds)],
                'status'         => $status,
                'total_amount'   => $total,
                'payment_method' => $methods[array_rand($methods)],
                'created_at'     => $createdAt,
                'updated_at'     => $createdAt,
            ]);

            foreach ($orderItemsData as $itemData) {
                OrderItem::create(array_merge(['order_id' => $order->id], $itemData, [
                    'created_at' => $createdAt,
                    'updated_at' => $createdAt,
                ]));
            }
        }

        $this->command->info('✅ Seeding complete!');
        $this->command->info('   Admin:    admin@canteen.com / password');
        $this->command->info('   Cashier:  cashier@canteen.com / password');
        $this->command->info('   Customer: customer@canteen.com / password');
    }
}
