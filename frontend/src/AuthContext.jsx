import { createContext, useContext, useState } from "react";
import { api } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [username, setUsername] = useState(localStorage.getItem("username"));

  function saveSession(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("username", data.username);
    setUsername(data.username);
  }

  async function login(creds) {
    saveSession(await api.login(creds));
  }

  async function register(info) {
    saveSession(await api.register(info));
  }

  async function logout() {
    try {
      await api.logout();
    } catch {
      // token might already be invalid, log out locally anyway
    }
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    setUsername(null);
  }

  return (
    <AuthContext.Provider value={{ username, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
