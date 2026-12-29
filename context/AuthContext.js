"use client";

import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";

/**
 * MOCK AUTH CONTEXT (Frontend only)
 * Replace with real Google / email-password backend auth later.
 * Defaults to signed-in demo user ("Rohan") so header notifications badge works
 * immediately, while allowing one-click sign-out / sign-in to test gated screens.
 */

const AuthContext = createContext(null);

const STORAGE_KEY = "vardhman-mock-auth-v1";
const AUTH_EVENT = "vardhman-mock-auth-update";

const DEFAULT_DEMO_USER = {
  id: "demo-user-001",
  name: "Rohan",
  email: "rohan.sharma@email.com",
  provider: "demo",
};

function subscribe(callback) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_EVENT, callback);
  };
}

function getSnapshot() {
  if (typeof window === "undefined") return "SIGNED_IN_DEFAULT";
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return "SIGNED_IN_DEFAULT";
    return raw;
  } catch {
    return "SIGNED_IN_DEFAULT";
  }
}

function getServerSnapshot() {
  return "SIGNED_IN_DEFAULT";
}

const emptySubscribe = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

export function AuthProvider({ children }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    getClientHydrated,
    getServerHydrated
  );

  const authUser = useMemo(() => {
    if (raw === "SIGNED_OUT") return null;
    if (!raw || raw === "SIGNED_IN_DEFAULT") return DEFAULT_DEMO_USER;
    try {
      const parsed = JSON.parse(raw);
      return parsed && parsed.email ? parsed : DEFAULT_DEMO_USER;
    } catch {
      return DEFAULT_DEMO_USER;
    }
  }, [raw]);

  const signInWithGoogle = useCallback(() => {
    const next = {
      id: "demo-google-001",
      name: "Rohan",
      email: "rohan.sharma@gmail.com",
      provider: "google",
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(AUTH_EVENT));
    } catch {
      // Ignore storage errors
    }
    return next;
  }, []);

  const signInWithEmail = useCallback((email) => {
    const cleanEmail = String(email || "").trim().toLowerCase();
    const localPart = cleanEmail.split("@")[0] || "Customer";
    const derivedName =
      localPart.charAt(0).toUpperCase() + localPart.slice(1).replace(/[._-]+/g, " ");
    const next = {
      id: "demo-email-001",
      name: derivedName,
      email: cleanEmail,
      provider: "email",
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(AUTH_EVENT));
    } catch {
      // Ignore storage errors
    }
    return next;
  }, []);

  const signOut = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, "SIGNED_OUT");
      window.dispatchEvent(new Event(AUTH_EVENT));
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    // Re-sync on browser Back/Forward cache restore so logged-out state never reveals stale UI
    if (typeof window === "undefined") return;
    const handlePageShow = () => {
      window.dispatchEvent(new Event(AUTH_EVENT));
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const value = useMemo(
    () => ({
      authUser,
      isSignedIn: Boolean(authUser),
      isHydrated,
      signInWithGoogle,
      signInWithEmail,
      signOut,
      isMockAuth: true,
    }),
    [authUser, isHydrated, signInWithGoogle, signInWithEmail, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
