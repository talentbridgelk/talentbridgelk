import { createContext, useContext } from "react";

export const PENDING_ROLE_KEY = "pending_role";
export const VALID_ROLES = new Set(["student", "employer", "admin"]);
export const PUBLIC_ROLES = new Set(["student", "employer"]);

export const AuthContext = createContext({
  currentUser: null,
  authLoading: true,
  isAdmin: false,
  isEmployer: false,
  isStudent: false,
  signInWithEmail: async () => ({ error: new Error("Auth provider not initialized") }),
  signUpWithEmail: async () => ({ error: new Error("Auth provider not initialized") }),
  signInAdmin: async () => ({ error: new Error("Auth provider not initialized") }),
  signInWithGoogle: async () => ({ error: new Error("Auth provider not initialized") }),
  signOut: async () => {},
  logout: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}
