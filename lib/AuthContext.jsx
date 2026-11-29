import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [authError, setAuthError] = useState(null);

  const checkUserAuth = useCallback(async () => {
    setIsLoadingAuth(true);
    try {
      if (!isSupabaseConfigured || !supabase) {
        setUser(null);
        setProfile(null);
        setAuthError({ type: "configuration_missing" });
        setAuthChecked(true);
        return;
      }

      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;

      const currentUser = sessionData?.session?.user || null;
      if (!currentUser) {
        setUser(null);
        setProfile(null);
        setAuthError(null);
        setAuthChecked(true);
        return;
      }

      const { data: currentProfile, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, role, email_pref_new_message, email_pref_parsing, email_pref_deadline")
        .eq("id", currentUser.id)
        .maybeSingle();

      if (profileError) throw profileError;

      setUser(currentUser);
      setProfile(currentProfile || null);
      setAuthError(currentProfile ? null : { type: "user_not_registered" });
      setAuthChecked(true);
    } catch (error) {
      setAuthError({ type: "auth_error", message: error?.message || "Authentication could not be verified." });
      setAuthChecked(true);
    } finally {
      setIsLoadingAuth(false);
    }
  }, []);

  useEffect(() => {
    checkUserAuth();
    if (!supabase) return undefined;

    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setUser(null);
        setProfile(null);
        setAuthError(null);
        setAuthChecked(true);
        setIsLoadingAuth(false);
      } else if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
        Promise.resolve().then(checkUserAuth);
      }
    });

    return () => data?.subscription?.unsubscribe();
  }, [checkUserAuth]);

  const logout = useCallback(async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    }
    setUser(null);
    setProfile(null);
    setAuthError(null);
    setAuthChecked(true);
  }, []);

  const value = useMemo(() => ({
    user,
    profile,
    isAuthenticated: Boolean(user && profile && !authError),
    isLoadingAuth,
    authChecked,
    authError,
    checkUserAuth,
    logout,
  }), [user, profile, isLoadingAuth, authChecked, authError, checkUserAuth, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
