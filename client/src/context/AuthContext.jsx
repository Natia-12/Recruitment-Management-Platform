import { useEffect, useState } from "react";

import { AuthContext } from "./AuthContext.js";
import api from "../services/api";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore existing authenticated session.
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("hireconnect_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");

        if (!response.data.success || !response.data.user) {
          throw new Error("Unable to restore authenticated session.");
        }

        setUser(response.data.user);
      } catch (error) {
        console.error("Session restoration failed:", error.message);
        localStorage.removeItem("hireconnect_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Login
  const login = async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    const { token, user } = response.data;

    if (!token || !user) {
      throw new Error("Invalid login response from server.");
    }

    localStorage.setItem("hireconnect_token", token);
    setUser(user);

    return user;
  };

  // Registration
  const register = async (userData) => {
    const response = await api.post("/auth/register", userData);
    const { token, user } = response.data;

    if (!token || !user) {
      throw new Error("Invalid registration response from server.");
    }

    localStorage.setItem("hireconnect_token", token);
    setUser(user);

    return user;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("hireconnect_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
