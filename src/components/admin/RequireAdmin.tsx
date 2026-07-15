import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { isAdminLoggedIn } from "../../lib/admin-session";

/** Garde de route : l'espace pro exige la session démo. */
export function RequireAdmin({ children }: { children: ReactNode }) {
  if (!isAdminLoggedIn()) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}
