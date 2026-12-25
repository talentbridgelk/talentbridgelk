import { createContext, useContext } from "react";

export const SESSION_STORAGE_KEY = "talentbridgelk_demo_session";
export const PENDING_ROLE_KEY = "talentbridgelk_pending_oauth_role";

export const VALID_ROLES = new Set(["student", "employer", "admin"]);

export const AuthContext = createContext({
  currentUser: null,
  isAdmin: false,
  login: () => false,
  logout: async () => {},
  signInWithGoogle: async () => ({ error: new Error("Auth provider not initialized") }),
});

export function readStoredSession() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed.email !== "string" ||
      !VALID_ROLES.has(parsed.role)
    ) {
      return null;
    }

    return {
      id: parsed.id || "",
      name: parsed.name || "",
      email: parsed.email.trim(),
      role: parsed.role,
      provider: parsed.provider || "local",
    };
  } catch {
    return null;
  }
}

export function writeStoredSession(user) {
  try {
    if (!user) {
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return;
    }

    window.sessionStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({
        id: user.id || "",
        name: user.name || "",
        email: user.email,
        role: user.role,
        provider: user.provider || "local",
      }),
    );
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions).
  }
}

export function useAuth() {
  return useContext(AuthContext);
}
