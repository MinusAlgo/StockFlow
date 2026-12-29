import { useState, useEffect } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  X,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";

import api from "../services/api";
import ProductModal from "../components/ProductModal";
import { useAuth } from "../context/AuthContext";

function Products() {
  const { isAdmin } = useAuth();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [stockStatus, setStockStatus] = useState("");

  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [deleteProduct, setDeleteProduct] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [refresh, setRefresh] = useState(0);

  // Load categories
  useEffect(() => {
    const controller = new AbortController();

    api.get("/categories", {
      signal: controller.signal,
    })
      .then((response) => {
        const result = response.data;

        setCategories(
          Array.isArray(result) ? result : result.data
        );
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Failed to load categories.");
        }
      });

    return () => controller.abort();
  }, []);

  // Load products
  useEffect(() => {
    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setLoading(true);

      try {
        const response = await api.get("/products", {
          signal: controller.signal,

          params: {
            search,
            category_id: filterCategory,
            stock_status: stockStatus,
            page,
            per_page: 10,
          },
        });

        const result = response.data;

        if (Array.isArray(result)) {
          setProducts(result);
          setTotal(result.length);
          setLastPage(1);
        } else {
          setProducts(result.data);
          setLastPage(result.last_page);
          setTotal(result.total);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(error);
          setError("Failed to load products.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    search,
    filterCategory,
    stockStatus,
    page,
    refresh,
  ]);

  // Automatically hide success message
  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      setSuccess("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [success]);

  // Add product
  const handleAdd = () => {
    if (!isAdmin) return;

    setSelectedProduct(null);
    setShowModal(true);
  };

  // Edit product
  const handleEdit = (product) => {
    if (!isAdmin) return;

    setSelectedProduct(product);
    setShowModal(true);
  };

  // Product saved successfully
  const handleSuccess = (message) => {
    setShowModal(false);
    setSelectedProduct(null);
    setError("");
    setSuccess(message);

    setRefresh((previous) => previous + 1);
  };

  // Delete product
  const handleDelete = async () => {
    if (!isAdmin || !deleteProduct || deleting) return;

    setDeleting(true);
    setError("");

    try {
      await api.delete(`/products/${deleteProduct.id}`);

      setSuccess("Product deleted successfully.");

      if (products.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        setRefresh((previous) => previous + 1);
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to delete product."
      );
    } finally {
      setDeleting(false);
      setDeleteProduct(null);
    }
  };

  // Reset filters
  const resetFilters = () => {
    setSearch("");
    setFilterCategory("");
    setStockStatus("");
    setPage(1);
    setError("");
    setRefresh((previous) => previous + 1);
  };

  // Format price
  const formatPrice = (price) => {
    return Number(price).toLocaleString("en-US") + " MMK";
  };

  // Stock status
  const getStockStatus = (stock) => {
    const quantity = Number(stock);

    if (quantity <= 0) {
      return (
        <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap">
          Out of Stock
        </span>
      );
    }

    if (quantity <= 5) {
      return (
        <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap">
          Low Stock
        </span>
      );
    }

    return (
      <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap">
        In Stock
      </span>
    );
  };

  return (
    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Products
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Manage your products and inventory
          </p>
        </div>

        {/* Admin Only */}

        {isAdmin && (
          <button
            onClick={handleAdd}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-3 text-sm flex items-center justify-center gap-2 font-medium cursor-pointer transition"
          >
            <Plus size={19} />
            Add Product
          </button>
        )}

      </div>

      {/* Success Message */}

      {success && (
        <div
          role="status"
          className="flex items-center justify-between bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 text-sm"
        >
          <span>{success}</span>

          <button
            onClick={() => setSuccess("")}
            aria-label="Close success message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Error Message */}

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm"
        >
          <span>{error}</span>

          <button
            onClick={() => setError("")}
            aria-label="Close error message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Search and Filters */}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">

        <div className="flex flex-col lg:flex-row gap-4">

          <div className="relative flex-1">

            <Search
              size={19}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search product name or SKU..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />

          </div>

          {/* Category Filter */}

          <select
            value={filterCategory}
            onChange={(e) => {
              setFilterCategory(e.target.value);
              setPage(1);
            }}
            className="border border-slate-300 rounded-xl px-4 py-2.5 text-sm bg-white"
          >
            <option value="">All Categories</option>

            {categories.map((category) => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
              </option>
            ))}
          </select>

          {/* Stock Filter */}

          <select
            value={stockStatus}
            onChange={(e) => {
              setStockStatus(e.target.value);
              setPage(1);
            }}
            className="border border-slate-300 rounded-xl px-4 py-2.5 text-sm bg-white"
          >
            <option value="">All Stock Status</option>
            <option value="in_stock">In Stock</option>
            <option value="low_stock">Low Stock</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>

          <button
            onClick={resetFilters}
            className="flex items-center justify-center gap-2 border border-slate-300 px-4 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw size={17} />
            Reset
          </button>

        </div>

      </div>

      {/* Products Table */}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">

          <h2 className="text-lg font-semibold text-slate-900">
            Product List
          </h2>

          <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
            {total} Products
          </span>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-500">

              <tr>
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">SKU</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Status</th>

                {isAdmin && (
                  <th className="px-6 py-4">
                    Actions
                  </th>
                )}
              </tr>

            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 7 : 6}
                    className="p-12"
                  >
                    <div className="flex justify-center">
                      <LoaderCircle
                        size={32}
                        className="animate-spin text-blue-600"
                      />
                    </div>
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td
                    colSpan={isAdmin ? 7 : 6}
                    className="text-center py-16"
                  >

                    <Package
                      size={48}
                      className="mx-auto text-slate-300 mb-4"
                    />

                    <p className="font-medium text-slate-600">
                      No products found
                    </p>

                    <p className="text-sm text-slate-400 mt-1">
                      Try changing your search or filters.
                    </p>

                  </td>
                </tr>
              ) : (
                products.map((product) => (

                  <tr
                    key={product.id}
                    className="hover:bg-slate-50 transition"
                  >

                    <td className="px-6 py-4">

                      <div className="flex items-center gap-3">

                        <div className="bg-blue-50 text-blue-600 p-2.5 rounded-xl">

                          <Package size={20} />

                        </div>

                        <div>

                          <p className="font-semibold text-slate-800 whitespace-nowrap">
                            {product.name}
                          </p>

                          <p className="text-xs text-slate-400">
                            ID #{product.id}
                          </p>

                        </div>

                      </div>

                    </td>

                    <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                      {product.sku}
                    </td>

                    <td className="px-6 py-4">
                      {product.category?.name || "Uncategorized"}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                      {formatPrice(product.price)}
                    </td>

                    <td className="px-6 py-4 font-medium">
                      {product.stock}
                    </td>

                    <td className="px-6 py-4">
                      {getStockStatus(product.stock)}
                    </td>

                    {/* Admin Actions */}

                    {isAdmin && (

                      <td className="px-6 py-4">

                        <div className="flex items-center gap-2">

                          <button
                            onClick={() => handleEdit(product)}
                            aria-label="Edit product"
                            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 cursor-pointer transition"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => setDeleteProduct(product)}
                            aria-label="Delete product"
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer transition"
                          >
                            <Trash2 size={17} />
                          </button>

                        </div>

                      </td>

                    )}

                  </tr>

                ))
              )}

            </tbody>

          </table>

        </div>

        {/* Pagination */}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-slate-100">

          <p className="text-sm text-slate-500">
            Page {page} of {lastPage} · {total} products
          </p>

          <div className="flex items-center gap-2">

            <button
              onClick={() => setPage((previous) => previous - 1)}
              disabled={page <= 1 || loading}
              className="flex items-center gap-2 border border-slate-200 rounded-lg px-4 py-2 text-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            <button
              onClick={() => setPage((previous) => previous + 1)}
              disabled={page >= lastPage || loading}
              className="flex items-center gap-2 border border-slate-200 rounded-lg px-4 py-2 text-sm hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Next
              <ChevronRight size={17} />
            </button>

          </div>

        </div>

      </div>

      {/* Add and Edit Modal */}

      {isAdmin && showModal && (
        <ProductModal
          product={selectedProduct}
          categories={categories}
          onClose={() => setShowModal(false)}
          onSuccess={handleSuccess}
        />
      )}

      {/* Delete Confirmation */}

      {isAdmin && deleteProduct && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Delete product"
            className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md"
          >

            <div className="w-14 h-14 flex items-center justify-center bg-red-100 text-red-600 rounded-full mb-5">

              <AlertTriangle size={28} />

            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Delete Product?
            </h2>

            <p className="text-sm text-slate-500 mt-3 leading-6">
              Are you sure you want to delete{" "}
              <strong>{deleteProduct.name}</strong>?
              This action cannot be undone.
            </p>

            <div className="flex justify-end gap-3 mt-6">

              <button
                onClick={() => setDeleteProduct(null)}
                disabled={deleting}
                className="px-5 py-2.5 border border-slate-300 rounded-xl text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-medium disabled:opacity-50 cursor-pointer"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

export default Products;