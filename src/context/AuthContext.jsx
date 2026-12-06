import { createContext, useEffect, useState } from "react";
import {
  AUTH_STORAGE_KEY, createAccount, getAuthSnapshot, signIn, signOut,
} from "../utils/authStorage";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [snapshot, setSnapshot] = useState(getAuthSnapshot);

  useEffect(() => {
    const sync = (event) => {
      if (event.key === AUTH_STORAGE_KEY || event.key === null) {
        setSnapshot(getAuthSnapshot());
      }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const register = async (details) => {
    const user = await createAccount(details);
    setSnapshot({ user, storageError: "" });
  };
  const login = async (details) => {
    const user = await signIn(details);
    setSnapshot({ user, storageError: "" });
  };
  const logout = () => {
    try {
      signOut();
      setSnapshot({ user: null, storageError: "" });
      return true;
    } catch (error) {
      setSnapshot((current) => ({ ...current, storageError: error.message }));
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ ...snapshot, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
