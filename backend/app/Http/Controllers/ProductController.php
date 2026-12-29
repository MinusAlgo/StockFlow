<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    public function index()
    {
        $products = Product::with('category')->get();
        
        return response()->json($products);
    }

    public function show(Product $product)
    {
        return response()->json($product->load('category'));
    }

    public function store(Request $request)
    {
        $validated = $request -> validate([
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|max:255',
            'sku' => 'required|string|max:255|unique:products,sku',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0|decimal:0,2|max:9999999999.99',
            'stock' => 'required|integer|min:0|max:4294967295'
        ]);

        $product = Product::create($validated);

        return response()->json([
            'messagge' => 'Product created successfully',
            'data' => $product -> load('category')

        ],201);

    }

    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'category_id' => 'sometimes|required|exists:categories,id',
            'name' => 'sometimes|required|string|max:255',
            'sku' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('products','sku')-> ignore($product)
            ],
            'description' => 'nullable|string',
            'price' => 'sometimes|required|numeric|min:0|decimal:0,2|max:9999999999.99',
            'stock' => 'sometimes| required|integer|min:0|max:4294967295'
        ]);

        $product -> update($validated);

        return response()->json([
            'message' => 'Product updated successfully',
            'data' => $product->refresh()->load('category')
        ],200);

    }

    public function destroy(Product $product)
        {
            $product->delete();

            return response()->json([
                'message' => 'Product deleted successfully'
            ],200);
        }

    
       
}
