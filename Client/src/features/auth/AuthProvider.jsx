import { useCallback, useMemo, useState } from "react";
import {
  AuthContext,
  VALID_ROLES,
  readStoredSession,
  writeStoredSession,
} from "./authState.js";

export default function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => readStoredSession());

  const login = useCallback(({ email, role }) => {
    const normalizedEmail = typeof email === "string" ? email.trim() : "";
    if (!normalizedEmail || !VALID_ROLES.has(role)) {
      return false;
    }

    const sessionUser = { email: normalizedEmail, role };
    setCurrentUser(sessionUser);
    writeStoredSession(sessionUser);
    return true;
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    writeStoredSession(null);
  }, []);

  const value = useMemo(
    () => ({
      currentUser,
      isAdmin: currentUser?.role === "admin",
      login,
      logout,
    }),
    [currentUser, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
