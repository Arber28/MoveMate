import { createContext, useContext } from "react";
import type { Session } from "@supabase/supabase-js";

export type AuthState = {
  session: Session | null;
  /** true, solange die gespeicherte Sitzung noch gelesen wird */
  loading: boolean;
  signOut: () => Promise<void>;
};

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth muss innerhalb von <AuthProvider> verwendet werden");
  return ctx;
}
