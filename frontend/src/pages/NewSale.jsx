import { useEffect, useState, useRef } from 'react'

import {
  ShoppingCart,
  Search,
  Plus,
  Minus,
  Trash2,
  Package,
  CreditCard,
  LoaderCircle,
  CheckCircle,
  Receipt,
  X,
} from 'lucide-react'

import { Link } from 'react-router-dom'
import api from '../services/api'

function NewSale() {

  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [cart, setCart] = useState([])

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')

  const [customerName, setCustomerName] = useState('')
  const [discount, setDiscount] = useState('')
  const [amountPaid, setAmountPaid] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cash')

  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')
  const [completedSale, setCompletedSale] = useState(null)
  const [refresh, setRefresh] = useState(0)

  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)

  const submitting = useRef(false)

  // Fetch categories
  useEffect(() => {

    const controller = new AbortController()

    api.get('/categories', {
      signal: controller.signal,
    })
      .then(response => {
        setCategories(response.data)
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError('Failed to load categories.')
        }
      })

    return () => controller.abort()

  }, [])

  // Fetch products
  useEffect(() => {

    const controller = new AbortController()

    const timer = setTimeout(async () => {

      setLoading(true)

      try {

        const response = await api.get('/products', {
          signal: controller.signal,
          params: {
            search,
            category_id: category,
            per_page: 12,
            page,
          },
        })

        const data = response.data

        if (Array.isArray(data)) {

          const filtered = data.filter(product => {

            const matchesSearch =
              product.name.toLowerCase().includes(search.toLowerCase()) ||
              product.sku.toLowerCase().includes(search.toLowerCase())

            const matchesCategory =
              !category || String(product.category_id) === category

            return matchesSearch && matchesCategory
          })

          setProducts(filtered)
          setLastPage(1)

        } else {

          setProducts(data.data)
          setLastPage(data.last_page)
        }

      } catch (error) {

        if (!controller.signal.aborted) {
          console.error(error)
          setError('Failed to load products.')
        }

      } finally {

        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }

    }, 300)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }

  }, [search, category, page, refresh])

  // Currency helpers
  const toMinor = value =>
    Math.round((Number(value) || 0) * 100)

  const formatPrice = value =>
    Number(value).toLocaleString('en-US', {
      maximumFractionDigits: 2,
    }) + ' MMK'

  // Add product to cart
  const addToCart = product => {

    if (processing) return

    setError('')

    const existing = cart.find(
      item => item.id === product.id
    )

    if (product.stock <= 0) {
      setError('This product is out of stock.')
      return
    }

    if (existing) {

      if (existing.quantity >= product.stock) {
        setError('Not enough stock available.')
        return
      }

      setCart(previous =>
        previous.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      )

    } else {

      setCart(previous => [
        ...previous,
        {
          ...product,
          quantity: 1,
        },
      ])
    }
  }

  // Update cart quantity
  const updateQuantity = (id, change) => {

    const product = cart.find(item => item.id === id)

    if (!product) return

    const newQuantity = product.quantity + change

    if (newQuantity < 1) return

    if (newQuantity > product.stock) {
      setError('Not enough stock available.')
      return
    }

    setError('')

    setCart(previous =>
      previous.map(item =>
        item.id === id
          ? { ...item, quantity: newQuantity }
          : item
      )
    )
  }

  // Remove product from cart
  const removeItem = id => {

    setCart(previous =>
      previous.filter(item => item.id !== id)
    )

    setError('')
  }

  // Clear entire cart
  const clearCart = () => {

    setCart([])
    setDiscount('')
    setAmountPaid('')
    setCustomerName('')
    setPaymentMethod('cash')
    setError('')
  }

  // Calculate totals
  const subtotalMinor = cart.reduce(
    (total, item) =>
      total + toMinor(item.price) * item.quantity,
    0
  )

  const discountMinor = toMinor(discount)
  const totalMinor = subtotalMinor - discountMinor

  const subtotal = subtotalMinor / 100
  const total = totalMinor / 100

  const paidMinor = paymentMethod === 'cash'
    ? toMinor(amountPaid)
    : totalMinor

  const change = Math.max(
    0,
    paidMinor - totalMinor
  ) / 100

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  )

  // Checkout
  const handleCheckout = async () => {

    if (submitting.current) return

    setError('')

    if (cart.length === 0) {
      setError('Please add products to the cart.')
      return
    }

    if (discountMinor < 0 || discountMinor > subtotalMinor) {
      setError('Invalid discount amount.')
      return
    }

    if (paidMinor < totalMinor) {
      setError('Insufficient payment amount.')
      return
    }

    submitting.current = true
    setProcessing(true)

    try {

      const payload = {

        customer_name: customerName.trim() || 'Walk-in Customer',

        payment_method: paymentMethod,

        discount: (discountMinor / 100).toFixed(2),

        amount_paid: (paidMinor / 100).toFixed(2),

        items: cart.map(item => ({
          product_id: item.id,
          quantity: item.quantity,
        })),

      }

      const response = await api.post('/sales', payload)

      setCompletedSale(response.data.data)

      clearCart()

      setRefresh(previous => previous + 1)

    } catch (error) {

      if (error.response?.status === 422) {

        const errors = error.response.data.errors ?? {}

        const firstError = Object.values(errors).flat()[0]

        setError(firstError || 'Please check your cart.')

      } else if (!error.response || error.response.status >= 500) {

        setError(
          'Sale status is uncertain. Check Sales History before retrying.'
        )

      } else {

        setError(
          error.response.data?.message ||
          'Unable to complete the sale.'
        )
      }

    } finally {

      setProcessing(false)
      submitting.current = false
    }
  }

  return (
    <div className="space-y-6">

      {/* Header */}

      <div className="flex items-center justify-between">

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            New Sale
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Select products and complete a transaction
          </p>
        </div>

        <Link
          to="/sales-history"
          className="flex items-center gap-2 text-sm
          text-blue-600 font-medium"
        >
          <Receipt size={18} />
          Sales History
        </Link>

      </div>

      {/* Error Notification */}

      {error && (

        <div
          role="alert"
          className="bg-red-50 border border-red-200
          text-red-600 p-4 rounded-xl
          flex justify-between items-center"
        >

          {error}

          <button
            onClick={() => setError('')}
            aria-label="Dismiss error"
          >
            <X size={18} />
          </button>

        </div>
      )}

      {/* Main POS Layout */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Left Side - Products */}

        <div className="xl:col-span-2 space-y-5">

          {/* Search and Category Filter */}

          <div className="flex flex-col sm:flex-row gap-3">

            <div className="relative flex-1">

              <Search
                size={19}
                className="absolute left-4 top-3.5 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search product or SKU..."
                value={search}
                onChange={e => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                className="w-full bg-white border border-slate-200
                rounded-xl py-3 pl-11 pr-4 text-sm
                focus:ring-2 focus:ring-blue-500 outline-none"
              />

            </div>

            <select
              value={category}
              onChange={e => {
                setCategory(e.target.value)
                setPage(1)
              }}
              className="bg-white border border-slate-200
              rounded-xl px-5 py-3 text-sm"
            >

              <option value="">All Categories</option>

              {categories.map(item => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}

            </select>

          </div>

          {/* Product Cards */}

          {loading ? (

            <div className="flex justify-center py-24">

              <LoaderCircle
                size={38}
                className="animate-spin text-blue-600"
              />

            </div>

          ) : products.length === 0 ? (

            <div className="bg-white rounded-2xl p-16
            text-center border border-slate-200">

              <Package
                size={55}
                className="mx-auto text-slate-300"
              />

              <p className="mt-4 text-slate-500">
                No products found
              </p>

            </div>

          ) : (

            <div className="grid grid-cols-1 sm:grid-cols-2
            2xl:grid-cols-3 gap-4">

              {products.map(product => (

                <div
                  key={product.id}
                  className="bg-white rounded-2xl p-5
                  border border-slate-200 shadow-sm
                  hover:shadow-md transition-shadow"
                >

                  <div className="flex justify-between items-start">

                    <div className="bg-blue-50 text-blue-600
                    p-3 rounded-xl">
                      <Package size={25} />
                    </div>

                    <span
                      className={`text-xs font-medium
                      px-3 py-1 rounded-full ${
                        product.stock === 0
                          ? 'bg-red-50 text-red-600'
                          : product.stock <= 5
                          ? 'bg-amber-50 text-amber-600'
                          : 'bg-emerald-50 text-emerald-600'
                      }`}
                    >
                      {product.stock === 0
                        ? 'Out of Stock'
                        : `${product.stock} available`}
                    </span>

                  </div>

                  <div className="mt-5">

                    <p className="text-xs text-slate-400">
                      {product.category?.name}
                    </p>

                    <h3 className="font-semibold text-slate-900
                    mt-1 break-words">
                      {product.name}
                    </h3>

                    <p className="text-xs text-slate-400 mt-1">
                      {product.sku}
                    </p>

                    <p className="text-lg font-bold
                    text-blue-600 mt-4">
                      {formatPrice(product.price)}
                    </p>

                  </div>

                  <button
                    onClick={() => addToCart(product)}
                    disabled={product.stock === 0 || processing}
                    className="w-full mt-5 py-2.5
                    rounded-xl bg-blue-600 text-white
                    flex items-center justify-center gap-2
                    text-sm font-medium hover:bg-blue-700
                    disabled:bg-slate-200 disabled:text-slate-400
                    disabled:cursor-not-allowed"
                  >
                    <Plus size={18} />
                    Add to Cart
                  </button>

                </div>

              ))}

            </div>
          )}

          {/* Pagination */}

          {lastPage > 1 && (

            <div className="flex justify-center items-center gap-5">

              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage(page - 1)}
                className="bg-white border border-slate-200
                px-4 py-2 rounded-lg disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-slate-500">
                {page} / {lastPage}
              </span>

              <button
                disabled={page >= lastPage || loading}
                onClick={() => setPage(page + 1)}
                className="bg-white border border-slate-200
                px-4 py-2 rounded-lg disabled:opacity-40"
              >
                Next
              </button>

            </div>
          )}

        </div>

        {/* Right Side - Shopping Cart */}

        <div className="xl:col-span-1">

          <div className="bg-white border border-slate-200
          rounded-2xl shadow-sm overflow-hidden">

            <div className="flex items-center justify-between
            p-5 border-b border-slate-200">

              <div className="flex items-center gap-3">

                <ShoppingCart
                  size={22}
                  className="text-blue-600"
                />

                <h2 className="font-semibold text-lg">
                  Current Order
                </h2>

                <span className="bg-blue-50 text-blue-600
                text-xs font-semibold px-2 py-1 rounded-full">
                  {totalItems}
                </span>

              </div>

              <button
                onClick={clearCart}
                disabled={processing}
                className="text-xs text-red-500
                hover:text-red-700"
              >
                Clear All
              </button>

            </div>

            <fieldset disabled={processing}>

              <div className="p-5">

                <input
                  type="text"
                  placeholder="Customer name (optional)"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  className="w-full rounded-xl border
                  border-slate-200 px-4 py-3 text-sm
                  outline-none focus:ring-2 focus:ring-blue-500"
                />

              </div>

              {/* Cart Items */}

              <div className="px-5 max-h-80 overflow-y-auto">

                {cart.length === 0 ? (

                  <div className="py-12 text-center">

                    <ShoppingCart
                      size={46}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-3 text-sm text-slate-400">
                      Your cart is empty
                    </p>

                  </div>

                ) : (

                  cart.map(item => (

                    <div
                      key={item.id}
                      className="py-4 border-b border-slate-100"
                    >

                      <div className="flex justify-between gap-3">

                        <div>
                          <p className="text-sm font-semibold">
                            {item.name}
                          </p>

                          <p className="text-xs text-slate-500 mt-1">
                            {formatPrice(item.price)}
                          </p>
                        </div>

                        <button
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-red-400 hover:text-red-600"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>

                      <div className="flex justify-between
                      items-center mt-3 gap-2">

                        <div className="flex items-center
                        rounded-lg border border-slate-200">

                          <button
                            onClick={() => updateQuantity(item.id, -1)}
                            disabled={item.quantity <= 1}
                            aria-label="Decrease quantity"
                            className="p-2 hover:bg-slate-100
                            disabled:opacity-30"
                          >
                            <Minus size={15} />
                          </button>

                          <span className="px-3 text-sm font-medium">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() => updateQuantity(item.id, 1)}
                            disabled={item.quantity >= item.stock}
                            aria-label="Increase quantity"
                            className="p-2 hover:bg-slate-100
                            disabled:opacity-30"
                          >
                            <Plus size={15} />
                          </button>

                        </div>

                        <span className="font-semibold text-sm">
                          {formatPrice(
                            toMinor(item.price) * item.quantity / 100
                          )}
                        </span>

                      </div>

                    </div>

                  ))

                )}

              </div>

              {/* Payment Section */}

              <div className="p-5 space-y-4">

                <div className="flex justify-between text-sm">

                  <span className="text-slate-500">
                    Subtotal
                  </span>

                  <span className="font-medium">
                    {formatPrice(subtotal)}
                  </span>

                </div>

                <div>

                  <label className="block text-sm font-medium mb-2">
                    Discount (MMK)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0"
                    value={discount}
                    onChange={e => setDiscount(e.target.value)}
                    className="w-full border border-slate-200
                    rounded-xl px-4 py-2.5 text-sm outline-none
                    focus:ring-2 focus:ring-blue-500"
                  />

                </div>

                <div className="flex items-center justify-between
                border-t border-slate-200 pt-4">

                  <span className="font-semibold text-lg">
                    Total
                  </span>

                  <span className="font-bold text-xl text-blue-600">
                    {formatPrice(total)}
                  </span>

                </div>

                {/* Payment Method */}

                <div>

                  <p className="text-sm font-medium mb-3">
                    Payment Method
                  </p>

                  <div className="grid grid-cols-3 gap-2">

                    {['cash', 'kbzpay', 'wavepay'].map(method => (

                      <button
                        key={method}
                        onClick={() => setPaymentMethod(method)}
                        className={`py-3 rounded-xl text-xs
                        font-semibold uppercase border
                        ${
                          paymentMethod === method
                            ? 'bg-blue-50 border-blue-500 text-blue-600'
                            : 'border-slate-200 text-slate-500'
                        }`}
                      >
                        {method}
                      </button>

                    ))}

                  </div>

                </div>

                {paymentMethod === 'cash' && (

                  <>
                    <div>

                      <label className="block text-sm
                      font-medium mb-2">
                        Cash Received
                      </label>

                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Enter received amount"
                        value={amountPaid}
                        onChange={e => setAmountPaid(e.target.value)}
                        className="w-full border border-slate-200
                        rounded-xl px-4 py-3 text-sm
                        outline-none focus:ring-2 focus:ring-blue-500"
                      />

                    </div>

                    <button
                      onClick={() => setAmountPaid(
                        Math.max(0, total).toFixed(2)
                      )}
                      className="text-blue-600 text-sm font-medium"
                    >
                      Exact Amount
                    </button>

                    <div className="flex justify-between
                    bg-emerald-50 p-4 rounded-xl">

                      <span className="text-emerald-700 text-sm">
                        Change
                      </span>

                      <span className="text-emerald-700 font-bold">
                        {formatPrice(change)}
                      </span>

                    </div>
                  </>

                )}

                {paymentMethod !== 'cash' && (

                  <div className="bg-blue-50 p-4 rounded-xl
                  text-sm text-blue-700">

                    Confirm payment received before completing
                    this sale.

                  </div>

                )}

                {/* Checkout Button */}

                <button
                  onClick={handleCheckout}
                  disabled={
                    cart.length === 0 ||
                    processing ||
                    totalMinor < 0 ||
                    discountMinor < 0 ||
                    paidMinor < totalMinor
                  }
                  className="w-full bg-blue-600 text-white
                  rounded-xl py-4 flex items-center
                  justify-center gap-3 font-semibold
                  hover:bg-blue-700 disabled:bg-slate-300
                  disabled:cursor-not-allowed"
                >

                  {processing ? (
                    <LoaderCircle
                      size={21}
                      className="animate-spin"
                    />
                  ) : (
                    <CreditCard size={21} />
                  )}

                  {processing ? 'Processing...' : 'Complete Sale'}

                </button>

              </div>

            </fieldset>

          </div>

        </div>

      </div>

      {/* Success Modal */}

      {completedSale && (

        <div className="fixed inset-0 bg-black/40
        backdrop-blur-sm flex justify-center
        items-center z-50 p-4">

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Sale completed"
            className="bg-white rounded-2xl p-8
            max-w-md w-full shadow-xl text-center"
          >

            <div className="bg-emerald-50 p-4
            rounded-full w-fit mx-auto">

              <CheckCircle
                size={48}
                className="text-emerald-600"
              />

            </div>

            <h2 className="text-2xl font-bold mt-5">
              Sale Completed!
            </h2>

            <p className="text-slate-500 text-sm mt-2">
              {completedSale.invoice_number}
            </p>

            <div className="bg-slate-50 rounded-xl p-5
            mt-6 space-y-3 text-sm">

              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatPrice(completedSale.subtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span>Discount</span>
                <span>{formatPrice(completedSale.discount)}</span>
              </div>

              <div className="flex justify-between font-bold">
                <span>Total</span>
                <span>{formatPrice(completedSale.total)}</span>
              </div>

              <div className="flex justify-between">
                <span>Paid</span>
                <span>{formatPrice(completedSale.amount_paid)}</span>
              </div>

              <div className="flex justify-between
              font-bold text-emerald-600">

                <span>Change</span>

                <span>
                  {formatPrice(completedSale.change_amount)}
                </span>

              </div>

            </div>

            <div className="flex gap-3 mt-6">

              <Link
                to="/sales-history"
                className="flex-1 border border-slate-300
                rounded-xl py-3 text-sm font-medium"
              >
                Sales History
              </Link>

              <button
                onClick={() => setCompletedSale(null)}
                className="flex-1 bg-blue-600 text-white
                rounded-xl py-3 text-sm font-medium
                hover:bg-blue-700"
              >
                New Sale
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  )
}

export default NewSale