import { createContext, useContext, useState, useEffect } from "react";
import axiosClient, { setHealthListener } from "../api/axiosClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [serverHealth, setServerHealth] = useState({
    status: "Checking...",
    lastChecked: null,
  });

  useEffect(() => {
    setHealthListener(setServerHealth);

    const checkSession = async () => {
      const token = localStorage.getItem("mgmt_token");
      if (!token) {
        try {
          await axiosClient.get("/health");
        } catch {
          // Interceptor updates serverHealth to "Offline"
        }
        setLoading(false);
        return;
      }

      try {
        const res = await axiosClient.get("/auth/me");
        setAdmin(res.data.admin || res.data);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("mgmt_token");
          setAdmin(null);
        }
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  const login = async (email, password) => {
    const res = await axiosClient.post("/auth/login", { email, password });
    localStorage.setItem("mgmt_token", res.data.token);
    setAdmin(res.data.admin);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem("mgmt_token");
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{ admin, loading, serverHealth, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);