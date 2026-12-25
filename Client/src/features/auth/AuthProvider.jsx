import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../../supabaseClient.js";
import {
  AuthContext,
  PENDING_ROLE_KEY,
  VALID_ROLES,
  readStoredSession,
  writeStoredSession,
} from "./authState.js";

function mapSupabaseUser(user) {
  if (!user?.email) return null;

  let role = "student";
  try {
    const pendingRole = window.localStorage.getItem(PENDING_ROLE_KEY);
    const metaRole = user.user_metadata?.role;
    if (VALID_ROLES.has(pendingRole)) {
      role = pendingRole;
    } else if (VALID_ROLES.has(metaRole)) {
      role = metaRole;
    }
    window.localStorage.removeItem(PENDING_ROLE_KEY);
  } catch {
    // ignore storage errors
  }

  return {
    id: user.id,
    email: user.email.trim(),
    name: user.user_metadata?.full_name || user.user_metadata?.name || "",
    role,
    provider: user.app_metadata?.provider || "google",
  };
}

export default function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => readStoredSession());

  useEffect(() => {
    if (!supabase) return undefined;

    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active || !data?.session?.user) return;
      const mapped = mapSupabaseUser(data.session.user);
      if (mapped) {
        setCurrentUser(mapped);
        writeStoredSession(mapped);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      if (session?.user) {
        const mapped = mapSupabaseUser(session.user);
        if (mapped) {
          setCurrentUser(mapped);
          writeStoredSession(mapped);
        }
      }
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const login = useCallback(({ email, role, id = "", name = "" }) => {
    const normalizedEmail = typeof email === "string" ? email.trim() : "";
    if (!normalizedEmail || !VALID_ROLES.has(role)) {
      return false;
    }

    const sessionUser = { id, name, email: normalizedEmail, role, provider: "local" };
    setCurrentUser(sessionUser);
    writeStoredSession(sessionUser);
    return true;
  }, []);

  const signInWithGoogle = useCallback(async (role = "student") => {
    if (!supabase) {
      return {
        error: new Error("Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Client/.env."),
      };
    }

    const safeRole = VALID_ROLES.has(role) ? role : "student";
    try {
      window.localStorage.setItem(PENDING_ROLE_KEY, safeRole);
    } catch {
      // ignore storage errors
    }

    const redirectTo = `${window.location.origin}/`;
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
        queryParams: {
          prompt: "select_account",
        },
      },
    });

    return { data, error };
  }, []);

  const logout = useCallback(async () => {
    setCurrentUser(null);
    writeStoredSession(null);
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
  }, []);

  const value = useMemo(
    () => ({
      currentUser,
      isAdmin: currentUser?.role === "admin",
      login,
      logout,
      signInWithGoogle,
    }),
    [currentUser, login, logout, signInWithGoogle],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
