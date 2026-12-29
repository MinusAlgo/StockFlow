import { useEffect, useState } from "react";

import {
  User,
  Mail,
  ShieldCheck,
  Lock,
  Save,
  CalendarDays,
  LoaderCircle,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";

import { useAuth } from "../context/AuthContext";

export default function Settings() {

  const { setUser: updateAuthUser } = useAuth();
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changing, setChanging] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [passwords, setPasswords] = useState({
    current_password: "",
    password: "",
    password_confirmation: "",
  });

  
  useEffect(() => {
    api.get("/user")
      .then((response) => {
        setUser(response.data.user);
        setName(response.data.name);
        updateAuthUser(response.data.user);
      })
      .catch(() => {
        setError("Unable to load profile.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [updateAuthUser]);

  const updateProfile = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await api.put("/profile", {
        name,
      });

      setUser(response.data.user);
      updateAuthUser(response.data.user);
      setName(response.data.user.name);
      setMessage(response.data.message);

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Profile update failed."
      );
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();

    setChanging(true);
    setMessage("");
    setError("");

    try {
      const response = await api.put(
        "/change-password",
        passwords
      );

      setMessage(response.data.message);

      setPasswords({
        current_password: "",
        password: "",
        password_confirmation: "",
      });

    } catch (error) {
      const errors = error.response?.data?.errors;

      setError(
        errors
          ? Object.values(errors).flat().join(" ")
          : error.response?.data?.message ||
            "Password update failed."
      );
    } finally {
      setChanging(false);
    }
  };

  const inputStyle =
    "w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 bg-white";

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoaderCircle
          size={35}
          className="animate-spin text-indigo-600"
        />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-red-500 p-6">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Settings
        </h1>

        <p className="text-gray-500 mt-1">
          Manage your account and security preferences.
        </p>
      </div>

      {/* Success Message */}

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl"
        >
          <CheckCircle size={20} />
          {message}
        </div>
      )}

      {/* Error Message */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl"
        >
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {/* Profile Overview */}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">

        <div className="flex flex-col sm:flex-row sm:items-center gap-5">

          <div className="w-20 h-20 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-3xl font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div className="flex-1">

            <h2 className="text-xl font-bold text-gray-900">
              {user.name}
            </h2>

            <p className="text-gray-500 mt-1">
              {user.email}
            </p>

            <div className="flex items-center gap-2 mt-3">
              <CalendarDays
                size={16}
                className="text-gray-400"
              />

              <span className="text-sm text-gray-500">
                Member since{" "}
                {new Date(user.created_at).toLocaleDateString(
                  "en-GB",
                  {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    timeZone: "Asia/Yangon",
                  }
                )}
              </span>
            </div>

          </div>

          <div
            className={`flex items-center gap-2 w-fit px-4 py-2 rounded-full text-sm font-medium ${
              user.role === "admin"
                ? "bg-purple-100 text-purple-700"
                : "bg-blue-100 text-blue-700"
            }`}
          >
            <ShieldCheck size={18} />

            {user.role === "admin"
              ? "Administrator"
              : "Staff"}
          </div>

        </div>
      </div>

      {/* Settings Forms */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Profile Form */}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">

          <div className="flex items-center gap-3 mb-6">

            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <User size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold">
                Profile Information
              </h2>

              <p className="text-gray-500 text-sm">
                Update your personal information.
              </p>
            </div>

          </div>

          <form
            onSubmit={updateProfile}
            className="space-y-5"
          >

            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium mb-2"
              >
                Full Name
              </label>

              <input
                id="name"
                type="text"
                value={name}
                required
                maxLength={100}
                onChange={(e) => setName(e.target.value)}
                className={inputStyle}
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium mb-2"
              >
                Email Address
              </label>

              <div className="relative">

                <Mail
                  size={18}
                  className="absolute left-4 top-4 text-gray-400"
                />

                <input
                  id="email"
                  type="email"
                  value={user.email}
                  readOnly
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-500"
                />

              </div>

              <p className="text-xs text-gray-400 mt-2">
                Your login email cannot be changed here.
              </p>
            </div>

            <div>
              <label
                htmlFor="role"
                className="block text-sm font-medium mb-2"
              >
                Account Role
              </label>

              <input
                id="role"
                type="text"
                value={user.role}
                readOnly
                className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-gray-50 capitalize text-gray-500"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl cursor-pointer transition disabled:opacity-50"
            >
              <Save size={18} />

              {saving ? "Saving..." : "Save Changes"}
            </button>

          </form>
        </div>

        {/* Password Form */}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">

          <div className="flex items-center gap-3 mb-6">

            <div className="p-3 bg-orange-50 text-orange-600 rounded-xl">
              <Lock size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold">
                Change Password
              </h2>

              <p className="text-sm text-gray-500">
                Keep your account secure.
              </p>
            </div>

          </div>

          <form
            onSubmit={changePassword}
            className="space-y-5"
          >

            <div>
              <label
                htmlFor="current_password"
                className="block text-sm font-medium mb-2"
              >
                Current Password
              </label>

              <input
                id="current_password"
                type="password"
                required
                autoComplete="current-password"
                value={passwords.current_password}
                onChange={(e) =>
                  setPasswords({
                    ...passwords,
                    current_password: e.target.value,
                  })
                }
                placeholder="Enter current password"
                className={inputStyle}
              />
            </div>

            <div>
              <label
                htmlFor="new_password"
                className="block text-sm font-medium mb-2"
              >
                New Password
              </label>

              <input
                id="new_password"
                type="password"
                required
                minLength={12}
                maxLength={72}
                autoComplete="new-password"
                value={passwords.password}
                onChange={(e) =>
                  setPasswords({
                    ...passwords,
                    password: e.target.value,
                  })
                }
                placeholder="Enter new password"
                className={inputStyle}
              />

              <p className="text-xs text-gray-400 mt-2">
                Minimum 12 characters.
              </p>
            </div>

            <div>
              <label
                htmlFor="confirm_password"
                className="block text-sm font-medium mb-2"
              >
                Confirm New Password
              </label>

              <input
                id="confirm_password"
                type="password"
                required
                minLength={12}
                maxLength={72}
                autoComplete="new-password"
                value={passwords.password_confirmation}
                onChange={(e) =>
                  setPasswords({
                    ...passwords,
                    password_confirmation: e.target.value,
                  })
                }
                placeholder="Confirm new password"
                className={inputStyle}
              />
            </div>

            <button
              type="submit"
              disabled={changing}
              className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 rounded-xl cursor-pointer transition disabled:opacity-50"
            >

              <Lock size={18} />

              {changing
                ? "Updating..."
                : "Update Password"}

            </button>

          </form>
        </div>

      </div>
    </div>
  );
}