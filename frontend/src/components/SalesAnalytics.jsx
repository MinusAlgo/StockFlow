import { useEffect, useState } from "react";
import {
  Wallet,
  TrendingUp,
  Receipt,
  DollarSign,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import api from "../services/api";

const money = (amount) =>
  Number(amount).toLocaleString("en-US") + " MMK";

export default function SalesAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/analytics")
      .then((response) => {
        setAnalytics(response.data);
      })
      .catch((error) => {
        console.error(error);
        setError("Unable to load sales analytics.");
      });
  }, []);

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 p-4 text-red-600">
        {error}
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="p-6 text-gray-500">
        Loading sales analytics...
      </div>
    );
  }

  const cards = [
    {
      title: "Today's Revenue",
      value: money(analytics.today_revenue),
      icon: Wallet,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Monthly Revenue",
      value: money(analytics.monthly_revenue),
      icon: TrendingUp,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Total Revenue",
      value: money(analytics.total_revenue),
      icon: DollarSign,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Total Transactions",
      value: analytics.total_transactions,
      icon: Receipt,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  return (
    <div className="space-y-6 my-6">

      <div>
        <h2 className="text-xl font-bold text-gray-800">
          Sales Overview
        </h2>

        <p className="text-sm text-gray-500">
          Track your business performance
        </p>
      </div>

      {/* Revenue Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm"
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.color}`}
              >
                <Icon size={22} />
              </div>

              <p className="text-sm text-gray-500 mt-4">
                {card.title}
              </p>

              <h3 className="text-xl font-bold text-gray-900 mt-1 break-words">
                {card.value}
              </h3>
            </div>
          );
        })}

      </div>

      {/* Sales Chart */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        <div className="xl:col-span-2 min-w-0 bg-white rounded-2xl shadow-sm border border-gray-100 p-5">

          <h3 className="font-semibold text-lg text-gray-800">
            Sales Overview
          </h3>

          <p className="text-sm text-gray-500 mb-6">
            Revenue for the last 7 days
          </p>

          <ResponsiveContainer width="100%" height={300}>

            <AreaChart data={analytics.sales_chart}>

              <defs>
                <linearGradient
                  id="salesRevenue"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="#4f46e5"
                    stopOpacity={0.3}
                  />

                  <stop
                    offset="95%"
                    stopColor="#4f46e5"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                tick={{ fontSize: 12 }}
              />

              <YAxis
                tick={{ fontSize: 12 }}
                tickFormatter={(value) =>
                  Intl.NumberFormat("en", {
                    notation: "compact",
                  }).format(value)
                }
              />

              <Tooltip
                formatter={(value) => [
                  money(value),
                  "Revenue",
                ]}
              />

              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#4f46e5"
                strokeWidth={3}
                fill="url(#salesRevenue)"
              />

            </AreaChart>

          </ResponsiveContainer>

        </div>

        {/* Top Selling Products */}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">

          <h3 className="font-semibold text-lg text-gray-800">
            Top Selling Products
          </h3>

          <p className="text-sm text-gray-500 mb-5">
            Best performing products
          </p>

          <div className="space-y-5">

            {analytics.top_products.length === 0 && (
              <p className="text-gray-400">
                No sales yet.
              </p>
            )}

            {analytics.top_products.map((product, index) => (
              <div
                key={product.product_id}
                className="flex items-center gap-3"
              >

                <div className="w-10 h-10 shrink-0 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold">
                  {index + 1}
                </div>

                <div className="min-w-0 flex-1">

                  <p className="font-medium text-gray-800 truncate">
                    {product.product_name}
                  </p>

                  <p className="text-sm text-gray-500">
                    {product.total_sold} units sold
                  </p>

                </div>

              </div>
            ))}

          </div>

        </div>

      </div>

      {/* Recent Transactions */}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">

        <h3 className="font-semibold text-lg text-gray-800 mb-5">
          Recent Transactions
        </h3>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="p-4">Invoice</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Total</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>

            <tbody>

              {analytics.recent_sales.map((sale) => (
                <tr
                  key={sale.id}
                  className="border-t border-gray-100 hover:bg-gray-50"
                >

                  <td className="p-4 font-medium text-indigo-600">
                    {sale.invoice_number}
                  </td>

                  <td className="p-4">
                    {sale.customer_name || "Walk-in Customer"}
                  </td>

                  <td className="p-4">
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs uppercase">
                      {sale.payment_method}
                    </span>
                  </td>

                  <td className="p-4 font-semibold whitespace-nowrap">
                    {money(sale.total)}
                  </td>

                  <td className="p-4 whitespace-nowrap">
                    {new Date(sale.created_at).toLocaleDateString(
                      "en-GB",
                      { timeZone: "Asia/Yangon" }
                    )}
                  </td>

                </tr>
              ))}

              {analytics.recent_sales.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="p-8 text-center text-gray-400"
                  >
                    No transactions found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}