import { createContext, useContext, useEffect, useState } from "react";
import { loginAdmin, getAdminProfile } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      const token = sessionStorage.getItem("access_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const profile = await getAdminProfile(token);
        setAdmin(profile);
      } catch (error) {
        sessionStorage.removeItem("access_token");
        setAdmin(null);
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  async function login(email, password) {
    const data = await loginAdmin(email, password);

    sessionStorage.setItem("access_token", data.access_token);

    try {
      const profile = await getAdminProfile(data.access_token);
      setAdmin(profile);
      return profile;
    } catch (error) {
      sessionStorage.removeItem("access_token");
      throw error;
    }
  }

  function logout() {
    sessionStorage.removeItem("access_token");
    setAdmin(null);
  }

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}