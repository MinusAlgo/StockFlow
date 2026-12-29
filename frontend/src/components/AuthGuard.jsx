import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";

import Login from "../pages/Login";
import api from "../services/api";
import { AuthContext } from "../context/AuthContext";

export default function AuthGuard({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;

    const checkUser = async () => {
      try {
        const response = await api.get("/user");

        if (active) {
          setUser(response.data);
        }
      } catch (error) {
        if (active && error.response?.status !== 401) {
          setError("Unable to connect to the server.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    const expired = () => {
      setUser(null);
    };

    checkUser();

    window.addEventListener("auth-expired", expired);

    return () => {
      active = false;
      window.removeEventListener("auth-expired", expired);
    };
  }, []);

  const logout = async () => {
    setLoggingOut(true);

    try {
      await api.get("/csrf-cookie");
      await api.post("/logout");

      setUser(null);

    } catch (error) {
      if (error.response?.status === 401) {
        setUser(null);
      } else {
        alert("Unable to logout. Please try again.");
      }
    } finally {
      setLoggingOut(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 gap-4">

        <LoaderCircle
          size={42}
          className="animate-spin text-indigo-600"
        />

        <p className="text-gray-500">
          Loading StockFlow...
        </p>

      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">

        <p className="text-red-500">{error}</p>

        <button
          onClick={() => window.location.reload()}
          className="bg-indigo-600 text-white px-5 py-2 rounded-xl"
        >
          Retry
        </button>

      </div>
    );
  }

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        logout,
        loggingOut,
        isAdmin: user.role === "admin",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}