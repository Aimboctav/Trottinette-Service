// Écran de connexion de l'espace pro, MODE DÉMO.
// Phase 2 : remplacé par Supabase Auth (email + mot de passe, session JWT)
// sans changer le reste du dashboard, seul lib/admin-session.ts évolue.
import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { isAdminLoggedIn, loginAdmin } from "../lib/admin-session";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (isAdminLoggedIn()) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (loginAdmin(password)) {
      navigate("/admin", { replace: true });
    } else {
      setError("Mot de passe incorrect.");
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-dark px-4 py-10">
      <p className="fixed top-4 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-white/60">
        Version de démonstration
      </p>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-sm"
      >
        <p className="heading-display text-center text-2xl text-white">
          Trottinette <span className="text-primary">Service</span>
        </p>
        <p className="mt-1 text-center text-sm uppercase tracking-widest text-white/50">
          Espace pro
        </p>

        <div className="mt-8 rounded-2xl bg-white p-8 shadow-2xl shadow-black/40">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="heading-display mt-4 text-xl text-dark">Connexion</h1>
          <p className="mt-1 text-sm text-dark/60">
            Réservé à l'atelier. Entrez le mot de passe pour accéder au
            dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <Input
              label="Mot de passe"
              type="password"
              autoComplete="current-password"
              value={password}
              error={error ?? undefined}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(null);
              }}
            />
            <Button type="submit" className="w-full" disabled={password.length === 0}>
              Se connecter
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
