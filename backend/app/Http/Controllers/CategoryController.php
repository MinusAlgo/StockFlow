<?php

namespace App\Http\Controllers;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Rule;
use Illuminate\Database\QueryException;

class CategoryController extends Controller
{
    // Get all categories
    public function index(): JsonResponse
    {
        $categories = Category::withCount('products')
            ->orderBy('name')
            ->get();

        return response()->json($categories, 200);
    }

    // Create a new category
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:categories,name',
            'description' => 'nullable|string|max:2000',
        ]);

        $category = Category::create($validated);

        return response()->json([
            'message' => 'Category created successfully',
            'data' => $category->loadCount('products'),
        ], 201);
    }

    // Get a single category
    public function show(Category $category): JsonResponse
    {
        return response()->json(
            $category->load('products')->loadCount('products'),
            200
        );
    }

    // Update category
    public function update(
        Request $request,
        Category $category
    ): JsonResponse {

        $validated = $request->validate([
            'name' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('categories', 'name')
                    ->ignore($category),
            ],
            'description' => 'nullable|string|max:2000',
        ]);

        $category->update($validated);

        return response()->json([
            'message' => 'Category updated successfully',
            'data' => $category->refresh()->loadCount('products'),
        ], 200);
    }

    // Delete category
    public function destroy(Category $category): JsonResponse
    {
        if ($category->products()->exists()) {
            return response()->json([
                'message' => 'Cannot delete a category with existing products',
            ], 409);
        }

        try {
            $category->delete();
        } catch (QueryException $e) {
            if (($e->errorInfo[1] ?? null) === 1451) {
                return response()->json([
                    'message' => 'Category is still in use',
                ], 409);
            }

            throw $e;
        }

        return response()->json([
            'message' => 'Category deleted successfully',
        ], 200);
    }
}