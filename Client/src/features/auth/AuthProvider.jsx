import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../../supabaseClient.js";
import { apiFetch } from "../../api.js";
import {
  AuthContext,
  PENDING_ROLE_KEY,
  PUBLIC_ROLES,
  VALID_ROLES,
} from "./authState.js";

function readPendingRole() {
  try {
    const raw = window.localStorage.getItem(PENDING_ROLE_KEY);
    return PUBLIC_ROLES.has(raw) ? raw : null;
  } catch {
    return null;
  }
}

function clearPendingRole() {
  try {
    window.localStorage.removeItem(PENDING_ROLE_KEY);
  } catch {
    // ignore storage errors
  }
}

function resolveUserRole(user, fallbackRole = null) {
  const appRole = user?.app_metadata?.role;
  const metaRole = user?.user_metadata?.role;

  // app_metadata.role is server-managed in Supabase and always takes precedence
  if (VALID_ROLES.has(appRole)) return appRole;
  if (VALID_ROLES.has(metaRole)) return metaRole;
  if (fallbackRole && PUBLIC_ROLES.has(fallbackRole)) return fallbackRole;
  return "student";
}

function mapSupabaseSession(session, fallbackRole = null) {
  const user = session?.user;
  if (!user?.email) return null;

  const pendingRole = readPendingRole();
  const role = resolveUserRole(user, fallbackRole || pendingRole);

  return {
    id: user.id,
    email: user.email.trim(),
    name: user.user_metadata?.full_name || user.user_metadata?.name || "",
    organization: user.user_metadata?.organization || "",
    role,
    provider: user.app_metadata?.provider || "email",
    accessToken: session.access_token || "",
  };
}

async function syncUserToBackend(mappedUser) {
  if (!mappedUser?.id || !mappedUser?.email) return null;
  const pendingRole = readPendingRole();

  try {
    const profile = await apiFetch("/profile/sync", {
      method: "POST",
      headers: {
        ...(mappedUser.accessToken
          ? { Authorization: `Bearer ${mappedUser.accessToken}` }
          : {}),
        "x-user-id": mappedUser.id,
        "x-user-email": mappedUser.email,
        "x-user-role": pendingRole || mappedUser.role,
      },
      body: {
        role: pendingRole || mappedUser.role,
        name: mappedUser.name,
        organization: mappedUser.organization,
        provider: mappedUser.provider,
      },
    });
    clearPendingRole();
    return profile;
  } catch {
    return null;
  }
}

export default function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return undefined;
    }

    let active = true;

    const handleSession = async (session) => {
      if (!active) return;
      if (!session?.user) {
        setCurrentUser(null);
        setAuthLoading(false);
        return;
      }

      const mapped = mapSupabaseSession(session);
      setCurrentUser(mapped);
      setAuthLoading(false);

      const syncedProfile = await syncUserToBackend(mapped);
      if (active && syncedProfile?.role && VALID_ROLES.has(syncedProfile.role)) {
        setCurrentUser((prev) =>
          prev && prev.id === mapped.id
            ? {
                ...prev,
                role: syncedProfile.role,
                name: syncedProfile.name || prev.name,
                organization: syncedProfile.companyName || prev.organization,
              }
            : prev,
        );
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      handleSession(data?.session || null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      handleSession(session || null);
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const signInWithEmail = useCallback(async ({ email, password, expectedRole }) => {
    if (!supabase) {
      return {
        error: new Error("Supabase is not configured. Check Client/.env."),
      };
    }

    if (!PUBLIC_ROLES.has(expectedRole)) {
      return {
        error: new Error("Please select Student or Employer to sign in."),
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) return { error };

    const actualRole = resolveUserRole(data.user, expectedRole);
    if (actualRole === "admin") {
      await supabase.auth.signOut().catch(() => {});
      return {
        error: new Error("Invalid credentials for this portal."),
      };
    }

    if (actualRole !== expectedRole) {
      await supabase.auth.signOut().catch(() => {});
      const label = actualRole === "employer" ? "Employer" : "Student / Undergraduate";
      return {
        error: new Error(`This account is registered as ${label}. Please switch tabs to log in.`),
      };
    }

    const mapped = mapSupabaseSession(data.session, actualRole);
    setCurrentUser(mapped);
    return { user: mapped, error: null };
  }, []);

  const signUpWithEmail = useCallback(
    async ({ email, password, role, fullName = "", organization = "" }) => {
      if (!supabase) {
        return {
          error: new Error("Supabase is not configured. Check Client/.env."),
        };
      }

      if (!PUBLIC_ROLES.has(role)) {
        return {
          error: new Error("Public registration is only available for Students and Employers."),
        };
      }

      try {
        await apiFetch("/profile/validate-email", {
          method: "POST",
          body: { email: email.trim() },
        });
      } catch (validationErr) {
        return { error: validationErr };
      }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            role,
            full_name: fullName.trim(),
            organization: organization.trim(),
          },
          emailRedirectTo: `${window.location.origin}/login`,
        },
      });

      if (error) return { error };

      if (data.session) {
        const mapped = mapSupabaseSession(data.session, role);
        setCurrentUser(mapped);
        return { user: mapped, needsEmailConfirmation: false, error: null };
      }

      return { user: null, needsEmailConfirmation: true, error: null };
    },
    [],
  );

  const signInAdmin = useCallback(async ({ email, password }) => {
    if (!supabase) {
      return {
        error: new Error("Supabase is not configured. Check Client/.env."),
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) return { error };

    const actualRole = resolveUserRole(data.user, null);
    if (actualRole !== "admin") {
      await supabase.auth.signOut().catch(() => {});
      return {
        error: new Error("Access denied. This account does not have administrator privileges."),
      };
    }

    const mapped = mapSupabaseSession(data.session, null);
    setCurrentUser(mapped);
    return { user: mapped, error: null };
  }, []);

  const signInWithGoogle = useCallback(async (role = "student") => {
    if (!supabase) {
      return {
        error: new Error("Supabase is not configured. Check Client/.env."),
      };
    }

    const safeRole = PUBLIC_ROLES.has(role) ? role : "student";
    try {
      window.localStorage.setItem(PENDING_ROLE_KEY, safeRole);
    } catch {
      // ignore storage errors
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/`,
        queryParams: {
          prompt: "select_account",
        },
      },
    });

    return { data, error };
  }, []);

  const signOut = useCallback(async () => {
    clearPendingRole();
    setCurrentUser(null);
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
  }, []);

  const value = useMemo(
    () => ({
      currentUser,
      authLoading,
      isAdmin: currentUser?.role === "admin",
      isEmployer: currentUser?.role === "employer",
      isStudent: currentUser?.role === "student",
      signInWithEmail,
      signUpWithEmail,
      signInAdmin,
      signInWithGoogle,
      signOut,
      logout: signOut,
    }),
    [
      currentUser,
      authLoading,
      signInWithEmail,
      signUpWithEmail,
      signInAdmin,
      signInWithGoogle,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
