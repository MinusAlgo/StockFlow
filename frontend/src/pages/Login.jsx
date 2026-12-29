import { useState } from "react";
import {
  Package,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import api from "../services/api";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      await api.get("/csrf-cookie");

      const response = await api.post("/login", {
        email,
        password,
      });

      onLogin(response.data.user);
    } catch (error) {
      if (error.response?.status === 429) {
        setError("Too many attempts. Please try again later.");
      } else if (error.response?.status === 419) {
        setError("Session expired. Please try again.");
      } else {
        setError(
          error.response?.data?.message ||
          "Unable to connect to the server."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50">

      {/* Left Panel */}

      <div className="hidden lg:flex w-1/2 bg-slate-950 text-white flex-col justify-between p-16">

        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-3 rounded-xl">
            <Package size={30} />
          </div>

          <h1 className="text-3xl font-bold">
            StockFlow
          </h1>
        </div>

        <div>
          <p className="text-indigo-400 font-medium mb-5">
            INVENTORY & SALES MANAGEMENT
          </p>

          <h2 className="text-5xl font-bold leading-tight">
            Manage your stock.
            <br />
            Grow your business.
          </h2>

          <p className="text-slate-400 mt-6 text-lg leading-relaxed">
            Track inventory, manage products and monitor
            sales performance from one workspace.
          </p>

          <div className="grid grid-cols-2 gap-4 mt-10">

            <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <Package className="text-indigo-400 mb-3" />
              <h3 className="font-semibold">
                Inventory Control
              </h3>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <ShieldCheck className="text-green-400 mb-3" />
              <h3 className="font-semibold">
                Protected Access
              </h3>
            </div>

          </div>
        </div>

        <p className="text-slate-500 text-sm">
          © {new Date().getFullYear()} StockFlow
        </p>

      </div>

      {/* Right Panel */}

      <div className="flex-1 flex items-center justify-center p-6">

        <div className="w-full max-w-md">

          <div className="lg:hidden flex items-center gap-3 mb-10">
            <Package size={32} className="text-indigo-600" />
            <h1 className="text-2xl font-bold">
              StockFlow
            </h1>
          </div>

          <h2 className="text-3xl font-bold text-gray-900">
            Welcome back
          </h2>

          <p className="text-gray-500 mt-2 mb-8">
            Sign in to your StockFlow account
          </p>

          {error && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-4 mb-5 text-sm"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium mb-2"
              >
                Email Address
              </label>

              <div className="relative">

                <Mail
                  size={20}
                  className="absolute left-4 top-3.5 text-gray-400"
                />

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                />

              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium mb-2"
              >
                Password
              </label>

              <div className="relative">

                <Lock
                  size={20}
                  className="absolute left-4 top-3.5 text-gray-400"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-12 pr-12 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <button
                  type="button"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-3.5 text-gray-400 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>

              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3.5 rounded-xl transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={20} />
                </>
              )}
            </button>

          </form>

          <p className="text-center text-sm text-gray-400 mt-8">
            StockFlow Inventory Management System
          </p>

        </div>
      </div>
    </div>
  );
}