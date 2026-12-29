<?php

namespace App\Http\Controllers;

use App\Models\Sale;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class SaleController extends Controller
{
    // Convert decimal money into integer minor units
    private function toMinorUnits($amount): int
    {
        $parts = explode('.', (string) $amount);

        $whole = (int) $parts[0];

        $fraction = str_pad($parts[1] ?? '', 2, '0');

        return ($whole * 100) + (int) $fraction;
    }

    // Convert integer minor units back into decimal money
    private function toMoney(int $amount): string
    {
        return intdiv($amount, 100) . '.' .
            str_pad((string) ($amount % 100), 2, '0', STR_PAD_LEFT);
    }

    // Get sales history
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'search' => 'nullable|string|max:100',
            'page' => 'nullable|integer|min:1',
        ]);

        $query = Sale::withCount('items');

        if ($request->filled('search')) {

            $search = $validated['search'];

            $query->where(function ($q) use ($search) {

                $q->where('invoice_number', 'like', "%{$search}%")
                  ->orWhere('customer_name', 'like', "%{$search}%");

            });
        }

        $sales = $query
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        return response()->json($sales);
    }

    // Get single sale details
    public function show(Sale $sale): JsonResponse
    {
        return response()->json(
            $sale->load('items')
        );
    }

    // Create sale
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([

            'customer_name' => [
                'nullable',
                'string',
                'max:255',
            ],

            'payment_method' => [
                'required',
                'in:cash,kbzpay,wavepay',
            ],

            'discount' => [
                'nullable',
                'numeric',
                'decimal:0,2',
                'min:0',
                'max:99999999999999.99',
            ],

            'amount_paid' => [
                'required',
                'numeric',
                'decimal:0,2',
                'min:0',
                'max:99999999999999.99',
            ],

            'items' => [
                'required',
                'array',
                'min:1',
                'max:100',
            ],

            'items.*.product_id' => [
                'required',
                'integer',
                'distinct',
                'exists:products,id',
            ],

            'items.*.quantity' => [
                'required',
                'integer',
                'min:1',
                'max:10000',
            ],

        ]);

        $sale = DB::transaction(function () use ($validated, $request) {

            $subtotal = 0;

            $saleItems = [];

            $productIds = collect($validated['items'])
                ->pluck('product_id');

            $products = Product::whereIn('id', $productIds)
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            foreach ($validated['items'] as $item) {

                $product = $products->get((int) $item['product_id']);

                if (!$product) {

                    throw ValidationException::withMessages([
                        'items' => ['Product no longer exists.'],
                    ]);
                }

                $quantity = (int) $item['quantity'];

                if ($product->stock < $quantity) {

                    throw ValidationException::withMessages([
                        'items' => [
                            "Insufficient stock for {$product->name}."
                        ],
                    ]);
                }

                $unitPrice = $this->toMinorUnits($product->price);

                $itemSubtotal = $unitPrice * $quantity;

                $subtotal += $itemSubtotal;

                $saleItems[] = [
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'sku' => $product->sku,
                    'quantity' => $quantity,
                    'unit_price' => $product->price,
                    'subtotal' => $this->toMoney($itemSubtotal),
                ];
            }

            $discount = $this->toMinorUnits(
                $validated['discount'] ?? 0
            );

            if ($discount > $subtotal) {

                throw ValidationException::withMessages([
                    'discount' => [
                        'Discount cannot exceed subtotal.'
                    ],
                ]);
            }

            $total = $subtotal - $discount;

            $amountPaid = $this->toMinorUnits(
                $validated['amount_paid']
            );

            if ($amountPaid < $total) {

                throw ValidationException::withMessages([
                    'amount_paid' => [
                        'Insufficient payment amount.'
                    ],
                ]);
            }

            if (
                $validated['payment_method'] !== 'cash'
                && $amountPaid !== $total
            ) {

                throw ValidationException::withMessages([
                    'amount_paid' => [
                        'Digital payment must equal the total.'
                    ],
                ]);
            }

            $changeAmount = $amountPaid - $total;

            $sale = Sale::create([

                'invoice_number' => 'INV-' .
                    now()->format('Ymd') . '-' .
                    Str::upper(Str::random(10)),

                'user_id' => $request->user()?->id,

                'customer_name' =>
                    $validated['customer_name'] ?? 'Walk-in Customer',

                'subtotal' => $this->toMoney($subtotal),

                'discount' => $this->toMoney($discount),

                'total' => $this->toMoney($total),

                'amount_paid' => $this->toMoney($amountPaid),

                'change_amount' => $this->toMoney($changeAmount),

                'payment_method' => $validated['payment_method'],

            ]);

            foreach ($saleItems as $item) {

                $sale->items()->create($item);

                $products->get($item['product_id'])
                    ->decrement('stock', $item['quantity']);
            }

            return $sale;

        }, 3);

        return response()->json([

            'message' => 'Sale completed successfully',

            'data' => $sale->load('items'),

        ], 201);
    }
}