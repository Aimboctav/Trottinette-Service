/**
 * Session pro en MODE DÉMO : mot de passe unique vérifié côté client,
 * mémorisé en sessionStorage (fermer l'onglet déconnecte).
 *
 * Phase 2 : ce module sera remplacé par Supabase Auth (login email +
 * mot de passe, session JWT) sans changer le reste du dashboard : seuls
 * isAdminLoggedIn / loginAdmin / logoutAdmin changent d'implémentation.
 */

const SESSION_KEY = "ts-admin-session";
const DEMO_PASSWORD = "atelier2026";

export function isAdminLoggedIn(): boolean {
  return sessionStorage.getItem(SESSION_KEY) === "ok";
}

export function loginAdmin(password: string): boolean {
  if (password !== DEMO_PASSWORD) return false;
  sessionStorage.setItem(SESSION_KEY, "ok");
  return true;
}

export function logoutAdmin(): void {
  sessionStorage.removeItem(SESSION_KEY);
}
