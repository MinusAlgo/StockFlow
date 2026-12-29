import { useEffect, useRef, useState } from "react";

import {
  ChevronDown,
  Settings,
  LogOut,
  ShieldCheck,
  LoaderCircle,
  Users,
} from "lucide-react";

import { Link } from "react-router-dom";
import { createPortal } from "react-dom";

import { useAuth } from "../context/AuthContext";
import UserManagement from "./UserManagement";

export default function ProfileDropdown() {
  const [open, setOpen] = useState(false);

  const [showUsers, setShowUsers] = useState(false);

  const dropdownRef = useRef(null);

  const {
    user,
    logout,
    loggingOut,
    isAdmin,
  } = useAuth();

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  return (
    <>
      <div
        className="relative"
        ref={dropdownRef}
      >

        {/* Profile Button */}

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Account menu"
          className="flex items-center gap-3 hover:bg-gray-50 rounded-xl p-2 transition cursor-pointer"
        >

          <div className="relative">

            <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-semibold text-sm">
              {initials}
            </div>

            <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-white" />

          </div>

          <div className="hidden sm:block text-left">

            <p className="font-semibold text-sm text-gray-800">
              {user.name}
            </p>

            <p className="text-xs text-gray-500">
              {isAdmin ? "Administrator" : "Staff"}
            </p>

          </div>

          <ChevronDown
            size={17}
            className={`text-gray-400 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />

        </button>

        {/* Dropdown */}

        {open && (

          <div className="absolute right-0 top-full mt-2 w-72 max-w-[90vw] bg-white border border-gray-100 rounded-2xl shadow-xl z-50 overflow-hidden">

            <div className="p-5 border-b border-gray-100">

              <div className="flex items-center gap-3">

                <div className="w-12 h-12 shrink-0 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                  {initials}
                </div>

                <div className="min-w-0">

                  <p className="font-semibold text-gray-900 truncate">
                    {user.name}
                  </p>

                  <p className="text-xs text-gray-500 truncate">
                    {user.email}
                  </p>

                </div>

              </div>

              <div className="mt-4">

                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full ${
                    isAdmin
                      ? "bg-purple-100 text-purple-700"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >

                  <ShieldCheck size={14} />

                  {isAdmin ? "Administrator" : "Staff"}

                </span>

              </div>

            </div>

            <div className="p-2">

              {/* Account Settings */}

              <Link
                to="/settings"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 p-3 text-sm text-gray-700 hover:bg-gray-50 rounded-xl transition"
              >

                <Settings size={18} />

                Account Settings

              </Link>

              {/* Admin Only */}

              {isAdmin && (

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setShowUsers(true);
                  }}
                  className="w-full flex items-center gap-3 p-3 text-sm text-gray-700 hover:bg-gray-50 rounded-xl transition cursor-pointer"
                >

                  <Users size={18} />

                  Staff Management

                </button>

              )}

            </div>

            {/* Logout */}

            <div className="border-t border-gray-100 p-2">

              <button
                type="button"
                onClick={logout}
                disabled={loggingOut}
                className="w-full flex items-center gap-3 p-3 text-sm text-red-600 hover:bg-red-50 rounded-xl cursor-pointer disabled:opacity-50 transition"
              >

                {loggingOut ? (
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />
                ) : (
                  <LogOut size={18} />
                )}

                {loggingOut ? "Signing out..." : "Sign Out"}

              </button>

            </div>

          </div>

        )}

      </div>

      {/* Staff Management Modal */}

      {isAdmin &&
        showUsers &&
        createPortal(
          <UserManagement
            onClose={() => setShowUsers(false)}
          />,
          document.body
        )}

    </>
  );
}