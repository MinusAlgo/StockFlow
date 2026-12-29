import { useEffect, useState } from 'react'

import {
  Package,
  Boxes,
  AlertTriangle,
  Wallet,
  RefreshCw,
} from 'lucide-react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts'

import StatCard from '../components/StatCard'
import api from '../services/api'

import SalesAnalytics from "../components/SalesAnalytics";

function Dashboard() {

  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function fetchDashboard() {

    try {

      setLoading(true)
      setError('')

      const response = await api.get('/dashboard')

      setDashboard(response.data)

    } catch (error) {

      console.error(error)

      setError('Unable to load dashboard data.')

    } finally {

      setLoading(false)

    }
  }

  useEffect(() => {
    const controller = new AbortController()

    api.get('/dashboard', { signal: controller.signal })
      .then(response => setDashboard(response.data))
      .catch(error => {
        if (!controller.signal.aborted) {
          console.error(error)
          setError('Unable to load dashboard data.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [])

  const formatPrice = (price) => {
    return Number(price).toLocaleString('en-US') + ' MMK'
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <RefreshCw
          size={35}
          className="animate-spin text-blue-600"
        />
      </div>
    )
  }

  if (error || !dashboard) {
    return (
      <div className="bg-red-50 p-6 rounded-xl text-red-600">
        <p>{error || 'No dashboard data available.'}</p>

        <button
          onClick={fetchDashboard}
          className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg"
        >
          Retry
        </button>
      </div>
    )
  }

  const chartData = [
    {
      name: 'In Stock',
      value: dashboard.in_stock_count,
      color: '#2563eb',
    },
    {
      name: 'Low Stock',
      value: dashboard.low_stock_count,
      color: '#f59e0b',
    },
    {
      name: 'Out of Stock',
      value: dashboard.out_of_stock_count,
      color: '#ef4444',
    },
  ]

  return (
    <div className="space-y-7">

      {/* Header */}

      <div className="flex items-center justify-between">

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Dashboard
          </h1>

          <p className="text-sm text-slate-500 mt-1">
            Overview of your inventory
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          className="flex items-center gap-2 bg-white
          border border-slate-200 px-4 py-2.5
          rounded-xl text-sm hover:bg-slate-100"
        >
          <RefreshCw size={16} />
          Refresh
        </button>

      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Total Products"
          value={dashboard.total_products}
          icon={Package}
          color="bg-blue-50 text-blue-600"
          subtitle={`${dashboard.total_categories} categories`}
        />

        <StatCard
          title="Total Stock"
          value={dashboard.total_stock.toLocaleString()}
          icon={Boxes}
          color="bg-violet-50 text-violet-600"
          subtitle="Total units in inventory"
        />

        <StatCard
          title="Inventory Value"
          value={formatPrice(dashboard.inventory_value)}
          icon={Wallet}
          color="bg-emerald-50 text-emerald-600"
          subtitle="Current stock value"
        />

        <StatCard
          title="Low Stock"
          value={dashboard.low_stock_count}
          icon={AlertTriangle}
          color="bg-amber-50 text-amber-600"
          subtitle={`${dashboard.out_of_stock_count} out of stock`}
        />

      </div>

      {/* Chart and Alerts */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        <div className="xl:col-span-2 bg-white p-6 rounded-2xl
        border border-slate-200 shadow-sm min-w-0">

          <h2 className="font-semibold text-lg text-slate-900">
            Stock Overview
          </h2>

          <p className="text-sm text-slate-500 mb-6">
            Products by stock availability
          </p>

          <ResponsiveContainer width="100%" height={280}>

            <BarChart data={chartData}>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />

              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                fontSize={12}
              />

              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                width={35}
              />

              <Tooltip />

              <Bar
                dataKey="value"
                radius={[8, 8, 0, 0]}
                barSize={55}
                name="Products"
              >
                {chartData.map(item => (
                  <Cell
                    key={item.name}
                    fill={item.color}
                  />
                ))}
              </Bar>

            </BarChart>

          </ResponsiveContainer>

        </div>

        {/* Low Stock Alerts */}

        <div className="bg-white rounded-2xl border
        border-slate-200 p-6 shadow-sm">

          <h2 className="font-semibold text-lg">
            Stock Alerts
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Products requiring attention
          </p>

          <div className="mt-5 space-y-4">

            {dashboard.low_stock_products.length === 0 && (
              <p className="text-sm text-emerald-600">
                All products have sufficient stock.
              </p>
            )}

            {dashboard.low_stock_products.map(product => (

              <div
                key={product.id}
                className="flex items-center justify-between
                gap-3 border-b border-slate-100 pb-4"
              >

                <div>
                  <p className="text-sm font-medium">
                    {product.name}
                  </p>

                  <p className="text-xs text-slate-400 mt-1">
                    {product.sku}
                  </p>
                </div>

                <span
                  className={`text-xs font-semibold
                  px-3 py-1 rounded-full whitespace-nowrap
                  ${
                    product.stock === 0
                      ? 'bg-red-50 text-red-600'
                      : 'bg-amber-50 text-amber-600'
                  }`}
                >
                  {product.stock === 0
                    ? 'Out of stock'
                    : `${product.stock} left`}
                </span>

              </div>

            ))}

          </div>

        </div>

      </div>

      {/* Recent Products */}

      <div className="bg-white border border-slate-200
      rounded-2xl shadow-sm overflow-hidden">

        <div className="p-6">
          <h2 className="text-lg font-semibold">
            Recent Products
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Recently added inventory items
          </p>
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
              </tr>

            </thead>

            <tbody className="divide-y divide-slate-100">

              {dashboard.recent_products.map(product => (

                <tr
                  key={product.id}
                  className="hover:bg-slate-50"
                >

                  <td className="px-6 py-4 font-medium">
                    {product.name}
                  </td>

                  <td className="px-6 py-4 text-slate-500">
                    {product.sku}
                  </td>

                  <td className="px-6 py-4">
                    {product.category?.name ?? 'Uncategorized'}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    {formatPrice(product.price)}
                  </td>

                  <td className="px-6 py-4">
                    {product.stock}
                  </td>

                  <td className="px-6 py-4">

                    <span
                      className={`px-3 py-1 rounded-full
                      text-xs font-medium whitespace-nowrap
                      ${
                        product.stock === 0
                          ? 'bg-red-50 text-red-600'
                          : product.stock <= 5
                          ? 'bg-amber-50 text-amber-600'
                          : 'bg-emerald-50 text-emerald-600'
                      }`}
                    >
                      {product.stock === 0
                        ? 'Out of Stock'
                        : product.stock <= 5
                        ? 'Low Stock'
                        : 'In Stock'}
                    </span>

                  </td>

                </tr>

              ))}

              {dashboard.recent_products.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="p-10 text-center text-slate-400"
                  >
                    No products available.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

      <SalesAnalytics />

    </div>
    
  )
}

export default Dashboard