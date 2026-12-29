import { useState, useEffect } from 'react'

import {
  Search,
  Eye,
  Receipt,
  X,
  Printer,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react'

import api from '../services/api'

function SalesHistory() {

  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [lastPage, setLastPage] = useState(1)

  const [selectedSale, setSelectedSale] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [refresh, setRefresh] = useState(0)

  // Fetch sales history
  useEffect(() => {

    const controller = new AbortController()

    const timer = setTimeout(async () => {

      setLoading(true)
      setError('')

      try {

        const response = await api.get('/sales', {

          signal: controller.signal,

          params: {
            search,
            page,
          },

        })

        setSales(response.data.data)
        setTotal(response.data.total)
        setLastPage(response.data.last_page)

      } catch (error) {

        if (!controller.signal.aborted) {
          console.error(error)
          setError('Unable to load sales history.')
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

  }, [search, page, refresh])

  // View individual invoice
  const handleView = async (id) => {

    setDetailLoading(true)
    setError('')

    try {

      const response = await api.get(`/sales/${id}`)

      setSelectedSale(response.data)

    } catch (error) {

      console.error(error)
      setError('Unable to load invoice details.')

    } finally {

      setDetailLoading(false)
    }
  }

  // Format currency
  const formatPrice = (value) => {
    return Number(value).toLocaleString('en-US') + ' MMK'
  }

  // Format date
  const formatDate = (date) => {
    return new Date(date).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // Payment method badge
  const paymentStyle = (method) => {

    switch (method) {

      case 'cash':
        return 'bg-emerald-50 text-emerald-700'

      case 'kbzpay':
        return 'bg-blue-50 text-blue-700'

      case 'wavepay':
        return 'bg-amber-50 text-amber-700'

      default:
        return 'bg-slate-100 text-slate-700'
    }
  }

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap justify-between
      items-center gap-4">

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Sales History
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            View transactions and manage invoices
          </p>
        </div>

        <button
          onClick={() => setRefresh(previous => previous + 1)}
          className="flex items-center gap-2 px-4 py-2.5
          border border-slate-200 rounded-xl bg-white
          text-sm hover:bg-slate-100"
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      {/* Error Notification */}

      {error && (
        <div
          className="bg-red-50 text-red-600
          border border-red-200 p-4 rounded-xl"
        >
          {error}
        </div>
      )}

      {/* Search */}

      <div className="bg-white rounded-2xl shadow-sm
      border border-slate-200 p-5">

        <div className="relative">

          <Search
            className="absolute left-3 top-3 text-slate-400"
            size={19}
          />

          <input
            type="text"
            placeholder="Search invoice number or customer name..."
            value={search}
            onChange={e => {
              setSearch(e.target.value)
              setPage(1)
            }}
            className="w-full border border-slate-300
            rounded-xl py-2.5 pl-10 pr-4 text-sm
            outline-none focus:ring-2 focus:ring-blue-500"
          />

        </div>

      </div>

      {/* Sales Table */}

      <div className="bg-white border border-slate-200
      rounded-2xl overflow-hidden shadow-sm">

        <div className="p-6 flex justify-between items-center">

          <h2 className="font-semibold text-lg">
            Transactions
          </h2>

          <span className="text-sm bg-blue-50 text-blue-600
          px-3 py-1 rounded-full">
            {total} Records
          </span>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-slate-500">

              <tr>
                <th className="px-6 py-4">Invoice</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Payment</th>
                <th className="px-6 py-4">Items</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Action</th>
              </tr>

            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading ? (

                <tr>
                  <td colSpan={7} className="py-16">

                    <LoaderCircle
                      size={32}
                      className="animate-spin mx-auto text-blue-600"
                    />

                  </td>
                </tr>

              ) : sales.length === 0 ? (

                <tr>
                  <td
                    colSpan={7}
                    className="py-16 text-center"
                  >

                    <Receipt
                      size={48}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-4 text-slate-500">
                      No sales found
                    </p>

                  </td>
                </tr>

              ) : (

                sales.map(sale => (

                  <tr
                    key={sale.id}
                    className="hover:bg-slate-50 transition-colors"
                  >

                    <td className="px-6 py-4 font-medium
                    text-blue-600 whitespace-nowrap">

                      {sale.invoice_number}

                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">

                      {sale.customer_name || 'Walk-in Customer'}

                    </td>

                    <td className="px-6 py-4 text-slate-500
                    whitespace-nowrap">

                      {formatDate(sale.created_at)}

                    </td>

                    <td className="px-6 py-4">

                      <span
                        className={`px-3 py-1 rounded-full
                        text-xs font-semibold uppercase
                        ${paymentStyle(sale.payment_method)}`}
                      >
                        {sale.payment_method}
                      </span>

                    </td>

                    <td className="px-6 py-4">
                      {sale.items_count}
                    </td>

                    <td className="px-6 py-4 font-semibold
                    whitespace-nowrap">

                      {formatPrice(sale.total)}

                    </td>

                    <td className="px-6 py-4">

                      <button
                        onClick={() => handleView(sale.id)}
                        disabled={detailLoading}
                        className="flex items-center gap-2
                        text-blue-600 hover:bg-blue-50
                        px-3 py-2 rounded-lg"
                      >
                        <Eye size={18} />
                        View
                      </button>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

        {/* Pagination */}

        <div className="flex items-center justify-between
        p-5 border-t border-slate-100">

          <p className="text-sm text-slate-500">
            Page {page} of {lastPage}
          </p>

          <div className="flex gap-2">

            <button
              onClick={() => setPage(page - 1)}
              disabled={page <= 1 || loading}
              aria-label="Previous page"
              className="p-2 border border-slate-200
              rounded-lg disabled:opacity-30"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              onClick={() => setPage(page + 1)}
              disabled={page >= lastPage || loading}
              aria-label="Next page"
              className="p-2 border border-slate-200
              rounded-lg disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>

          </div>

        </div>

      </div>

      {/* Invoice Modal */}

      {selectedSale && (

        <div
          className="invoice-overlay fixed inset-0 bg-black/40
          backdrop-blur-sm flex items-center justify-center
          z-50 p-4"
        >

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Invoice details"
            className="invoice-modal bg-white rounded-2xl
            shadow-xl max-w-2xl w-full max-h-[90vh]
            overflow-y-auto"
          >

            <div className="flex items-center justify-between
            p-5 border-b border-slate-200 no-print">

              <h2 className="text-lg font-semibold">
                Invoice Details
              </h2>

              <button
                onClick={() => setSelectedSale(null)}
                aria-label="Close invoice"
                className="p-2 hover:bg-slate-100 rounded-lg"
              >
                <X size={22} />
              </button>

            </div>

            <div id="invoice-print" className="p-8">

              <div className="flex flex-wrap items-start
              justify-between gap-5">

                <div>

                  <h1 className="text-3xl font-bold text-blue-600">
                    StockFlow
                  </h1>

                  <p className="text-sm text-slate-500 mt-1">
                    Inventory & Sales Management
                  </p>

                </div>

                <div className="sm:text-right">

                  <h2 className="text-xl font-bold">
                    INVOICE
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    {selectedSale.invoice_number}
                  </p>

                </div>

              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2
              gap-5 mt-8 border-y border-slate-200 py-5">

                <div>

                  <p className="text-xs text-slate-500 uppercase">
                    Customer
                  </p>

                  <p className="font-semibold mt-1">
                    {selectedSale.customer_name || 'Walk-in Customer'}
                  </p>

                </div>

                <div className="sm:text-right">

                  <p className="text-xs text-slate-500 uppercase">
                    Transaction Date
                  </p>

                  <p className="font-medium mt-1">
                    {formatDate(selectedSale.created_at)}
                  </p>

                </div>

              </div>

              <div className="overflow-x-auto mt-7">

                <table className="w-full text-sm">

                  <thead className="bg-slate-50">

                    <tr>
                      <th className="text-left p-3">Product</th>
                      <th className="text-center p-3">Qty</th>
                      <th className="text-right p-3">Price</th>
                      <th className="text-right p-3">Total</th>
                    </tr>

                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {selectedSale.items.map(item => (

                      <tr key={item.id}>

                        <td className="p-3">

                          <p className="font-medium">
                            {item.product_name}
                          </p>

                          <p className="text-xs text-slate-400">
                            {item.sku}
                          </p>

                        </td>

                        <td className="text-center p-3">
                          {item.quantity}
                        </td>

                        <td className="text-right p-3">
                          {formatPrice(item.unit_price)}
                        </td>

                        <td className="text-right p-3 font-medium">
                          {formatPrice(item.subtotal)}
                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

              <div className="mt-7 ml-auto max-w-sm
              space-y-3 text-sm">

                <div className="flex justify-between">

                  <span className="text-slate-500">Subtotal</span>

                  <span>
                    {formatPrice(selectedSale.subtotal)}
                  </span>

                </div>

                <div className="flex justify-between">

                  <span className="text-slate-500">Discount</span>

                  <span className="text-red-500">
                    - {formatPrice(selectedSale.discount)}
                  </span>

                </div>

                <div className="flex justify-between
                border-t border-slate-200 pt-3
                text-lg font-bold">

                  <span>Total</span>

                  <span className="text-blue-600">
                    {formatPrice(selectedSale.total)}
                  </span>

                </div>

                <div className="flex justify-between">

                  <span>Amount Paid</span>

                  <span>
                    {formatPrice(selectedSale.amount_paid)}
                  </span>

                </div>

                <div className="flex justify-between">

                  <span>Change</span>

                  <span>
                    {formatPrice(selectedSale.change_amount)}
                  </span>

                </div>

                <div className="flex justify-between">

                  <span>Payment Method</span>

                  <span className="uppercase font-semibold">
                    {selectedSale.payment_method}
                  </span>

                </div>

              </div>

              <div className="text-center mt-10
              border-t border-slate-200 pt-6">

                <p className="text-sm text-slate-500">
                  Thank you for your purchase!
                </p>

              </div>

            </div>

            <div className="flex justify-end gap-3
            p-5 border-t border-slate-200 no-print">

              <button
                onClick={() => setSelectedSale(null)}
                className="px-5 py-2.5 border border-slate-300
                rounded-xl text-sm"
              >
                Close
              </button>

              <button
                onClick={() => window.print()}
                className="bg-blue-600 hover:bg-blue-700
                text-white px-5 py-2.5 rounded-xl
                flex items-center gap-2 text-sm"
              >
                <Printer size={18} />
                Print Invoice
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  )
}

export default SalesHistory