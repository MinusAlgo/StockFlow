<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\SaleItem;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    // Get products with search, filters and pagination

    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([

            'search' => [
                'nullable',
                'string',
                'max:255'
            ],

            'category_id' => [
                'nullable',
                'integer',
                'exists:categories,id'
            ],

            'stock_status' => [
                'nullable',
                'in:in_stock,low_stock,out_of_stock'
            ],

            'page' => [
                'nullable',
                'integer',
                'min:1'
            ],

            'per_page' => [
                'nullable',
                'integer',
                'min:1',
                'max:100'
            ]

        ]);

        $query = Product::with('category');

        // Search by product name or SKU

        if ($request->filled('search')) {

            $search = trim($validated['search']);

            $query->where(function ($q) use ($search) {

                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%");

            });
        }

        // Category filter

        if ($request->filled('category_id')) {

            $query->where(
                'category_id',
                $validated['category_id']
            );
        }

        // Stock filter

        if ($request->filled('stock_status')) {

            switch ($validated['stock_status']) {

                case 'in_stock':

                    $query->where('stock', '>', 5);

                    break;

                case 'low_stock':

                    $query->whereBetween('stock', [1, 5]);

                    break;

                case 'out_of_stock':

                    $query->where('stock', 0);

                    break;
            }
        }

        // Pagination

        $perPage = $validated['per_page'] ?? 10;

        $products = $query
            ->latest('id')
            ->paginate($perPage)
            ->withQueryString();

        return response()->json($products);
    }

    // Get a single product

    public function show(Product $product): JsonResponse
    {
        return response()->json(
            $product->load('category')
        );
    }

    // Create product

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([

            'category_id' => [
                'required',
                'integer',
                'exists:categories,id'
            ],

            'name' => [
                'required',
                'string',
                'max:255'
            ],

            'sku' => [
                'required',
                'string',
                'max:255',
                'unique:products,sku'
            ],

            'description' => [
                'nullable',
                'string'
            ],

            'price' => [
                'required',
                'numeric',
                'min:0',
                'decimal:0,2',
                'max:9999999999.99'
            ],

            'stock' => [
                'required',
                'integer',
                'min:0',
                'max:4294967295'
            ]

        ]);

        $product = Product::create($validated);

        return response()->json([

            'message' => 'Product created successfully.',

            'data' => $product->load('category')

        ], 201);
    }

    // Update product

    public function update(
        Request $request,
        Product $product
    ): JsonResponse {

        $validated = $request->validate([

            'category_id' => [
                'sometimes',
                'required',
                'integer',
                'exists:categories,id'
            ],

            'name' => [
                'sometimes',
                'required',
                'string',
                'max:255'
            ],

            'sku' => [

                'sometimes',
                'required',
                'string',
                'max:255',

                Rule::unique('products', 'sku')
                    ->ignore($product)

            ],

            'description' => [
                'sometimes',
                'nullable',
                'string'
            ],

            'price' => [
                'sometimes',
                'required',
                'numeric',
                'min:0',
                'decimal:0,2',
                'max:9999999999.99'
            ],

            'stock' => [
                'sometimes',
                'required',
                'integer',
                'min:0',
                'max:4294967295'
            ]

        ]);

        $product->update($validated);

        return response()->json([

            'message' => 'Product updated successfully.',

            'data' => $product
                ->refresh()
                ->load('category')

        ]);
    }

    // Delete product

    public function destroy(Product $product): JsonResponse
    {
        return DB::transaction(function () use ($product) {

            $product = Product::whereKey($product->id)
                ->lockForUpdate()
                ->firstOrFail();

            $hasSales = SaleItem::where(
                'product_id',
                $product->id
            )->exists();

            if ($hasSales) {

                return response()->json([

                    'message' =>
                        'This product has sales history and cannot be deleted.'

                ], 409);
            }

            $product->delete();

            return response()->json([

                'message' => 'Product deleted successfully.'

            ]);

        });
    }
}