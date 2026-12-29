import { useEffect, useState } from "react";

import {
  Users,
  UserPlus,
  X,
  LoaderCircle,
  ShieldCheck,
  Search,
  Save,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
  role: "staff",
};

export default function UserManagement({ onClose }) {
  const { user, isAdmin } = useAuth();

  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState(null);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAdmin) return;

    const controller = new AbortController();

    api.get("/users", {
      signal: controller.signal,
    })
      .then((response) => {
        setUsers(response.data);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setError(
            error.response?.data?.message ||
            "Unable to load accounts."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [isAdmin]);

  useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => {
      setSuccess("");
    }, 3500);

    return () => clearTimeout(timer);
  }, [success]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAdmin || saving) return;

    if (form.password !== form.password_confirmation) {
      setError("Passwords do not match.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.post("/users", form);

      setUsers((previous) => [
        response.data.data,
        ...previous,
      ]);

      setSuccess(response.data.message);

      setForm(emptyForm);
      setShowForm(false);
      setSearch("");

    } catch (error) {
      const errors = error.response?.data?.errors;

      setError(
        errors
          ? Object.values(errors).flat().join(" ")
          : error.response?.data?.message ||
            "Unable to create account."
      );
    } finally {
      setSaving(false);
    }
  };

  const updateAccount = async (
    account,
    changes,
    confirmation
  ) => {
    if (
      !isAdmin ||
      account.id === user.id ||
      updating !== null
    ) {
      return;
    }

    if (!window.confirm(confirmation)) return;

    setUpdating(account.id);
    setError("");
    setSuccess("");

    try {
      const response = await api.patch(
        `/users/${account.id}`,
        changes
      );

      setUsers((previous) =>
        previous.map((item) =>
          item.id === account.id
            ? { ...item, ...response.data.data }
            : item
        )
      );

      setSuccess(response.data.message);

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to update account."
      );
    } finally {
      setUpdating(null);
    }
  };

  const changeRole = (account, role) => {
    updateAccount(
      account,
      { role },
      `Change ${account.name}'s role to ${role}?`
    );
  };

  const toggleStatus = (account) => {
    const active = Boolean(Number(account.is_active));

    updateAccount(
      account,
      { is_active: !active },
      `${active ? "Deactivate" : "Activate"} ${account.name}?`
    );
  };

  const filteredUsers = users.filter((account) => {
    const keyword = search.toLowerCase();

    return (
      account.name.toLowerCase().includes(keyword) ||
      account.email.toLowerCase().includes(keyword)
    );
  });

  const activeUsers = users.filter(
    (account) => Number(account.is_active) === 1
  ).length;

  const adminCount = users.filter(
    (account) => account.role === "admin"
  ).length;

  const inputStyle =
    "w-full px-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm";

  if (!isAdmin) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center p-4">

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Staff Management"
        className="bg-slate-50 w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl"
      >

        {/* Header */}

        <div className="bg-white border-b border-slate-200 px-6 py-5 flex items-center justify-between">

          <div className="flex items-center gap-3">

            <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
              <Users size={24} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Staff Management
              </h1>

              <p className="text-sm text-slate-500">
                Manage accounts and permissions
              </p>
            </div>

          </div>

          <button
            onClick={onClose}
            disabled={saving || updating !== null}
            aria-label="Close staff management"
            className="p-2 hover:bg-slate-100 rounded-xl cursor-pointer"
          >
            <X size={23} />
          </button>

        </div>

        <div className="p-6 space-y-6">

          {/* Statistics */}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

            <div className="bg-white p-5 rounded-2xl border border-slate-200">

              <p className="text-sm text-slate-500">
                Total Accounts
              </p>

              <h2 className="text-3xl font-bold mt-2 text-blue-600">
                {users.length}
              </h2>

            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200">

              <p className="text-sm text-slate-500">
                Active Accounts
              </p>

              <h2 className="text-3xl font-bold mt-2 text-green-600">
                {activeUsers}
              </h2>

            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200">

              <p className="text-sm text-slate-500">
                Administrators
              </p>

              <h2 className="text-3xl font-bold mt-2 text-purple-600">
                {adminCount}
              </h2>

            </div>

          </div>

          {/* Messages */}

          {success && (
            <div
              role="status"
              className="bg-green-50 text-green-700 border border-green-200 rounded-xl p-4 text-sm"
            >
              {success}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="bg-red-50 text-red-600 border border-red-200 rounded-xl p-4 text-sm"
            >
              {error}
            </div>
          )}

          {/* Search and Add Button */}

          <div className="flex flex-col sm:flex-row gap-4">

            <div className="relative flex-1">

              <Search
                size={18}
                className="absolute top-3.5 left-4 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />

            </div>

            <button
              onClick={() => {
                setShowForm(!showForm);
                setForm(emptyForm);
                setError("");
              }}
              disabled={saving || loading}
              className="flex justify-center items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl text-sm hover:bg-blue-700 cursor-pointer disabled:opacity-50"
            >
              <UserPlus size={18} />

              {showForm ? "Cancel" : "Add Account"}

            </button>

          </div>

          {/* Create Account Form */}

          {showForm && (

            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5"
            >

              <h2 className="font-semibold text-lg text-slate-900">
                Create New Account
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div>

                  <label
                    htmlFor="staff-name"
                    className="block text-sm font-medium mb-2"
                  >
                    Full Name
                  </label>

                  <input
                    id="staff-name"
                    name="name"
                    type="text"
                    required
                    maxLength={100}
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    className={inputStyle}
                  />

                </div>

                <div>

                  <label
                    htmlFor="staff-email"
                    className="block text-sm font-medium mb-2"
                  >
                    Email Address
                  </label>

                  <input
                    id="staff-email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    className={inputStyle}
                  />

                </div>

                <div>

                  <label
                    htmlFor="staff-password"
                    className="block text-sm font-medium mb-2"
                  >
                    Password
                  </label>

                  <input
                    id="staff-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={12}
                    maxLength={72}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Minimum 12 characters"
                    className={inputStyle}
                  />

                </div>

                <div>

                  <label
                    htmlFor="staff-confirm"
                    className="block text-sm font-medium mb-2"
                  >
                    Confirm Password
                  </label>

                  <input
                    id="staff-confirm"
                    name="password_confirmation"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={12}
                    maxLength={72}
                    value={form.password_confirmation}
                    onChange={handleChange}
                    placeholder="Confirm password"
                    className={inputStyle}
                  />

                </div>

                <div>

                  <label
                    htmlFor="staff-role"
                    className="block text-sm font-medium mb-2"
                  >
                    Account Role
                  </label>

                  <select
                    id="staff-role"
                    name="role"
                    value={form.role}
                    onChange={handleChange}
                    className={inputStyle}
                  >
                    <option value="staff">Staff</option>
                    <option value="admin">Administrator</option>
                  </select>

                </div>

              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl text-sm cursor-pointer disabled:opacity-50"
              >

                {saving ? (
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <Save size={18} />
                )}

                {saving ? "Creating..." : "Create Account"}

              </button>

            </form>

          )}

          {/* Accounts Table */}

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">

            <div className="overflow-x-auto">

              <table className="w-full text-left text-sm">

                <thead className="bg-slate-100 text-slate-500">

                  <tr>
                    <th className="px-5 py-4">Account</th>
                    <th className="px-5 py-4">Role</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Actions</th>
                  </tr>

                </thead>

                <tbody className="divide-y divide-slate-100">

                  {loading ? (

                    <tr>
                      <td colSpan={4} className="py-14">

                        <LoaderCircle
                          size={32}
                          className="animate-spin text-blue-600 mx-auto"
                        />

                      </td>
                    </tr>

                  ) : filteredUsers.length === 0 ? (

                    <tr>
                      <td
                        colSpan={4}
                        className="py-14 text-center text-slate-500"
                      >
                        No accounts found.
                      </td>
                    </tr>

                  ) : (

                    filteredUsers.map((account) => {

                      const isCurrentUser =
                        account.id === user.id;

                      const isActive =
                        Number(account.is_active) === 1;

                      return (

                        <tr
                          key={account.id}
                          className="hover:bg-slate-50"
                        >

                          <td className="px-5 py-4">

                            <div className="flex items-center gap-3">

                              <div className="w-10 h-10 shrink-0 flex items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold">

                                {account.name
                                  .charAt(0)
                                  .toUpperCase()}

                              </div>

                              <div>

                                <p className="font-semibold text-slate-800 whitespace-nowrap">
                                  {account.name}

                                  {isCurrentUser && (
                                    <span className="ml-2 text-xs text-blue-600">
                                      (You)
                                    </span>
                                  )}

                                </p>

                                <p className="text-xs text-slate-500">
                                  {account.email}
                                </p>

                              </div>

                            </div>

                          </td>

                          <td className="px-5 py-4">

                            <select
                              aria-label={`Role for ${account.name}`}
                              value={account.role}
                              disabled={
                                isCurrentUser ||
                                updating !== null
                              }
                              onChange={(e) =>
                                changeRole(
                                  account,
                                  e.target.value
                                )
                              }
                              className="border border-slate-200 bg-white rounded-lg px-3 py-2 text-sm disabled:opacity-60"
                            >
                              <option value="admin">
                                Admin
                              </option>

                              <option value="staff">
                                Staff
                              </option>

                            </select>

                          </td>

                          <td className="px-5 py-4">

                            <span
                              className={`text-xs font-medium px-3 py-1.5 rounded-full ${
                                isActive
                                  ? "bg-green-100 text-green-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >

                              {isActive ? "Active" : "Inactive"}

                            </span>

                          </td>

                          <td className="px-5 py-4">

                            {isCurrentUser ? (

                              <div className="flex items-center gap-2 text-slate-400 text-xs">

                                <ShieldCheck size={17} />

                                Protected

                              </div>

                            ) : (

                              <button
                                onClick={() =>
                                  toggleStatus(account)
                                }
                                disabled={updating !== null}
                                className={`px-4 py-2 rounded-lg text-xs font-medium cursor-pointer disabled:opacity-50 ${
                                  isActive
                                    ? "bg-red-50 text-red-600 hover:bg-red-100"
                                    : "bg-green-50 text-green-600 hover:bg-green-100"
                                }`}
                              >

                                {updating === account.id
                                  ? "Updating..."
                                  : isActive
                                    ? "Deactivate"
                                    : "Activate"}

                              </button>

                            )}

                          </td>

                        </tr>

                      );
                    })

                  )}

                </tbody>

              </table>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}