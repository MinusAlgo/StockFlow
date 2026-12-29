import { useState } from 'react'
import { X, Save, LoaderCircle } from 'lucide-react'
import api from '../services/api'

function ProductModal({
  product,
  categories,
  onClose,
  onSuccess,
}) {

  const [form, setForm] = useState({
    name: product?.name ?? '',
    sku: product?.sku ?? '',
    category_id: product?.category_id ?? '',
    price: product?.price ?? '',
    stock: product?.stock ?? 0,
    description: product?.description ?? '',
  })

  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target

    setForm(previous => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setSaving(true)
    setErrors({})
    setMessage('')

    try {

      if (product) {

        await api.patch(`/products/${product.id}`, form)

        onSuccess('Product updated successfully')

      } else {

        await api.post('/products', form)

        onSuccess('Product created successfully')
      }

    } catch (error) {

      if (error.response?.status === 422) {

        setErrors(error.response.data.errors ?? {})

      } else {

        setMessage('Unable to save product. Please try again.')
      }

    } finally {

      setSaving(false)

    }
  }

  const inputStyle =
    'w-full border border-slate-300 rounded-lg px-4 py-2.5 ' +
    'text-sm outline-none focus:ring-2 focus:ring-blue-500 ' +
    'focus:border-blue-500'

  return (
    <div
      className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm
      flex items-center justify-center z-50 p-4"
    >

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-title"
        className="bg-white w-full max-w-xl rounded-2xl
        shadow-xl max-h-[90vh] overflow-y-auto"
      >

        <div className="flex items-center justify-between
        p-6 border-b border-slate-200">

          <div>
            <h2
              id="product-title"
              className="text-xl font-bold text-slate-900"
            >
              {product ? 'Edit Product' : 'Add Product'}
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Enter product information below
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
            className="p-2 hover:bg-slate-100 rounded-lg"
          >
            <X size={22} />
          </button>

        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">

          {message && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg">
              {message}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-2">
              Product Name
            </label>

            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter product name"
              className={inputStyle}
              required
            />

            <p className="text-red-500 text-xs mt-1">
              {errors.name?.[0]}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div>
              <label className="block text-sm font-medium mb-2">
                SKU
              </label>

              <input
                type="text"
                name="sku"
                value={form.sku}
                onChange={handleChange}
                placeholder="PRD-001"
                className={inputStyle}
                required
              />

              <p className="text-red-500 text-xs mt-1">
                {errors.sku?.[0]}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Category
              </label>

              <select
                name="category_id"
                value={form.category_id}
                onChange={handleChange}
                className={inputStyle}
                required
              >
                <option value="">Select category</option>

                {categories.map(category => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                ))}

              </select>

              <p className="text-red-500 text-xs mt-1">
                {errors.category_id?.[0]}
              </p>
            </div>

          </div>

          <div className="grid grid-cols-2 gap-4">

            <div>
              <label className="block text-sm font-medium mb-2">
                Price (MMK)
              </label>

              <input
                type="number"
                name="price"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                className={inputStyle}
                required
              />

              <p className="text-red-500 text-xs mt-1">
                {errors.price?.[0]}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Stock Quantity
              </label>

              <input
                type="number"
                name="stock"
                min="0"
                step="1"
                value={form.stock}
                onChange={handleChange}
                className={inputStyle}
                required
              />

              <p className="text-red-500 text-xs mt-1">
                {errors.stock?.[0]}
              </p>
            </div>

          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Description
            </label>

            <textarea
              name="description"
              rows="3"
              value={form.description}
              onChange={handleChange}
              placeholder="Optional description"
              className={inputStyle}
            />

            <p className="text-red-500 text-xs mt-1">
              {errors.description?.[0]}
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-3">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-5 py-2.5 border border-slate-300
              rounded-xl hover:bg-slate-100 text-sm"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="bg-blue-600 text-white px-5 py-2.5
              rounded-xl flex items-center gap-2
              hover:bg-blue-700 text-sm disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              {saving
                ? 'Saving...'
                : product
                ? 'Update Product'
                : 'Save Product'}
            </button>

          </div>

        </form>

      </div>

    </div>
  )
}

export default ProductModal