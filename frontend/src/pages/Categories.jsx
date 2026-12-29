import { useState, useEffect } from "react";

import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  LoaderCircle,
  FolderOpen,
  Package,
  Layers,
  AlertTriangle,
  Save,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Categories() {
  const { isAdmin } = useAuth();

  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);

  const [selectedCategory, setSelectedCategory] =
    useState(null);

  const [deleteCategory, setDeleteCategory] =
    useState(null);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});

  const [refresh, setRefresh] = useState(0);

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  // Fetch categories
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
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.error(error);
          setError("Unable to load categories.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [refresh]);

  // Automatically hide success message
  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      setSuccess("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [success]);

  // Search categories
  const filteredCategories = categories.filter(
    (category) =>
      category.name
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  // Add category
  const handleAdd = () => {
    if (!isAdmin) return;

    setSelectedCategory(null);

    setForm({
      name: "",
      description: "",
    });

    setErrors({});
    setError("");
    setShowModal(true);
  };

  // Edit category
  const handleEdit = (category) => {
    if (!isAdmin) return;

    setSelectedCategory(category);

    setForm({
      name: category.name,
      description: category.description || "",
    });

    setErrors({});
    setError("");
    setShowModal(true);
  };

  // Handle input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: undefined,
    }));
  };

  // Create or update category
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAdmin || saving) return;

    setSaving(true);
    setErrors({});

    try {
      if (selectedCategory) {
        await api.patch(
          `/categories/${selectedCategory.id}`,
          form
        );

        setSuccess("Category updated successfully.");
      } else {
        await api.post("/categories", form);

        setSuccess("Category created successfully.");
      }

      setShowModal(false);
      setSelectedCategory(null);
      setError("");

      setRefresh((previous) => previous + 1);

    } catch (error) {
      if (error.response?.status === 422) {
        setErrors(
          error.response.data.errors || {
            general: [error.response.data.message],
          }
        );
      } else {
        setErrors({
          general: [
            error.response?.data?.message ||
            "Unable to save category.",
          ],
        });
      }
    } finally {
      setSaving(false);
    }
  };

  // Delete category
  const handleDelete = async () => {
    if (!isAdmin || !deleteCategory || deleting) return;

    if (Number(deleteCategory.products_count) > 0) {
      return;
    }

    setDeleting(true);
    setError("");

    try {
      await api.delete(
        `/categories/${deleteCategory.id}`
      );

      setSuccess("Category deleted successfully.");

      setRefresh((previous) => previous + 1);

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to delete category."
      );
    } finally {
      setDeleteCategory(null);
      setDeleting(false);
    }
  };

  // Statistics
  const totalProducts = categories.reduce(
    (total, category) =>
      total + Number(category.products_count ?? 0),
    0
  );

  const emptyCategories = categories.filter(
    (category) =>
      Number(category.products_count ?? 0) === 0
  ).length;

  return (
    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

        <div>

          <h1 className="text-2xl font-bold text-slate-900">
            Categories
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Organize your products into categories
          </p>

        </div>

        {/* Admin Only */}

        {isAdmin && (
          <button
            onClick={handleAdd}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-medium cursor-pointer transition"
          >
            <Plus size={19} />
            Add Category
          </button>
        )}

      </div>

      {/* Statistics Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm text-slate-500">
                Total Categories
              </p>

              <h2 className="text-3xl font-bold text-slate-900 mt-2">
                {categories.length}
              </h2>
            </div>

            <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
              <Layers size={26} />
            </div>

          </div>

        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm text-slate-500">
                Total Products
              </p>

              <h2 className="text-3xl font-bold text-slate-900 mt-2">
                {totalProducts}
              </h2>
            </div>

            <div className="bg-green-100 text-green-600 p-3 rounded-xl">
              <Package size={26} />
            </div>

          </div>

        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-sm text-slate-500">
                Empty Categories
              </p>

              <h2 className="text-3xl font-bold text-slate-900 mt-2">
                {emptyCategories}
              </h2>
            </div>

            <div className="bg-orange-100 text-orange-600 p-3 rounded-xl">
              <FolderOpen size={26} />
            </div>

          </div>

        </div>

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

      {/* Search */}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">

        <div className="relative">

          <Search
            size={19}
            className="absolute left-3 top-3 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          />

        </div>

      </div>

      {/* Categories Table */}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">

        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">

          <h2 className="text-lg font-semibold text-slate-900">
            Category List
          </h2>

          <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
            {filteredCategories.length} Categories
          </span>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-500">

              <tr>

                <th className="px-6 py-4">
                  ID
                </th>

                <th className="px-6 py-4">
                  Category Name
                </th>

                <th className="px-6 py-4">
                  Description
                </th>

                <th className="px-6 py-4">
                  Products
                </th>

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
                    colSpan={isAdmin ? 5 : 4}
                    className="py-16"
                  >

                    <div className="flex justify-center">
                      <LoaderCircle
                        size={32}
                        className="animate-spin text-blue-600"
                      />
                    </div>

                  </td>

                </tr>

              ) : filteredCategories.length === 0 ? (

                <tr>

                  <td
                    colSpan={isAdmin ? 5 : 4}
                    className="text-center py-16"
                  >

                    <FolderOpen
                      size={48}
                      className="mx-auto text-slate-300 mb-4"
                    />

                    <p className="font-medium text-slate-600">
                      No categories found
                    </p>

                  </td>

                </tr>

              ) : (

                filteredCategories.map((category) => (

                  <tr
                    key={category.id}
                    className="hover:bg-slate-50 transition"
                  >

                    <td className="px-6 py-4 text-slate-500">
                      #{category.id}
                    </td>

                    <td className="px-6 py-4">

                      <div className="flex items-center gap-3">

                        <div className="bg-blue-50 text-blue-600 rounded-xl p-2.5">
                          <FolderOpen size={20} />
                        </div>

                        <span className="font-semibold text-slate-800 whitespace-nowrap">
                          {category.name}
                        </span>

                      </div>

                    </td>

                    <td className="px-6 py-4 text-slate-500 max-w-xs">

                      {category.description ||
                        "No description"}

                    </td>

                    <td className="px-6 py-4">

                      <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap">

                        {category.products_count ?? 0} Products

                      </span>

                    </td>

                    {/* Admin Actions */}

                    {isAdmin && (

                      <td className="px-6 py-4">

                        <div className="flex items-center gap-2">

                          <button
                            onClick={() => handleEdit(category)}
                            aria-label="Edit category"
                            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 cursor-pointer transition"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            onClick={() => setDeleteCategory(category)}
                            aria-label="Delete category"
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

      </div>

      {/* Add and Edit Modal */}

      {isAdmin && showModal && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Category form"
            className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
          >

            <div className="flex items-center justify-between p-6 border-b border-slate-100">

              <div>

                <h2 className="text-xl font-bold text-slate-900">

                  {selectedCategory
                    ? "Edit Category"
                    : "Add Category"}

                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Enter category information.
                </p>

              </div>

              <button
                onClick={() => setShowModal(false)}
                disabled={saving}
                aria-label="Close category form"
                className="p-2 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                <X size={22} />
              </button>

            </div>

            <form
              onSubmit={handleSubmit}
              className="p-6 space-y-5"
            >

              {errors.general && (
                <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm">
                  {errors.general[0]}
                </div>
              )}

              {/* Category Name */}

              <div>

                <label
                  htmlFor="category-name"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Category Name
                  <span className="text-red-500"> *</span>
                </label>

                <input
                  id="category-name"
                  type="text"
                  name="name"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter category name"
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />

                {errors.name && (
                  <p className="text-red-500 text-xs mt-2">
                    {errors.name[0]}
                  </p>
                )}

              </div>

              {/* Description */}

              <div>

                <label
                  htmlFor="category-description"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Description
                </label>

                <textarea
                  id="category-description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Enter category description"
                  rows={4}
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />

                {errors.description && (
                  <p className="text-red-500 text-xs mt-2">
                    {errors.description[0]}
                  </p>
                )}

              </div>

              {/* Form Buttons */}

              <div className="flex justify-end gap-3 pt-3">

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={saving}
                  className="px-5 py-2.5 border border-slate-300 rounded-xl text-sm font-medium cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium disabled:opacity-50 cursor-pointer"
                >

                  {saving ? (
                    <>
                      <LoaderCircle
                        size={18}
                        className="animate-spin"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={18} />

                      {selectedCategory
                        ? "Update Category"
                        : "Save Category"}
                    </>
                  )}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* Delete Confirmation */}

      {isAdmin && deleteCategory && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Delete category"
            className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md"
          >

            <div className="w-14 h-14 flex items-center justify-center bg-red-100 text-red-600 rounded-full mb-5">

              <AlertTriangle size={28} />

            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Delete Category?
            </h2>

            <p className="text-sm text-slate-500 mt-3 leading-6">

              Are you sure you want to delete{" "}

              <strong>{deleteCategory.name}</strong>?

            </p>

            {Number(deleteCategory.products_count) > 0 && (

              <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-4 rounded-xl mt-4">

                This category contains{" "}

                <strong>
                  {deleteCategory.products_count} products.
                </strong>

                {" "}Please move or remove these products
                before deleting this category.

              </div>

            )}

            <div className="flex justify-end gap-3 mt-6">

              <button
                onClick={() => setDeleteCategory(null)}
                disabled={deleting}
                className="px-5 py-2.5 border border-slate-300 rounded-xl text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={
                  deleting ||
                  Number(deleteCategory.products_count) > 0
                }
                className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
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

export default Categories;