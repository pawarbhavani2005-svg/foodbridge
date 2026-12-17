import { createContext, useContext, useMemo, useState } from "react";
import { apiRequest } from "../services/api";

const AuthContext = createContext(null);

function readSession() {
  try {
    return JSON.parse(localStorage.getItem("foodbridge-session") || "null");
  } catch (error) {
    if (error instanceof SyntaxError) {
      localStorage.removeItem("foodbridge-session");
      return null;
    }
    throw error;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  async function authenticate(path, values) {
    const result = await apiRequest(path, { method: "POST", body: JSON.stringify(values) });
    const nextSession = { token: result.token, user: result.user };
    localStorage.setItem("foodbridge-session", JSON.stringify(nextSession));
    setSession(nextSession);
    return nextSession;
  }

  function logout() {
    localStorage.removeItem("foodbridge-session");
    setSession(null);
  }

  const value = useMemo(() => ({
    session,
    login: (values) => authenticate("/auth/login", values),
    register: (values) => authenticate("/auth/register", values),
    logout
  }), [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
