// Page cachée d'outillage démo : vide le localStorage et re-crée le jeu de
// données. Non liée dans la navigation, disparaîtra en Phase 2.
import { useState } from "react";
import { Link } from "react-router";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Spinner } from "../components/ui/Spinner";
import { resetDemoData } from "../lib/booking-repository";

type Phase = "idle" | "working" | "done";

export default function DemoReset() {
  const [phase, setPhase] = useState<Phase>("idle");

  const handleReset = async () => {
    setPhase("working");
    await resetDemoData();
    setPhase("done");
  };

  return (
    <section className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="heading-display text-3xl md:text-4xl">
        Réinitialisation de la démo
      </h1>
      <Card className="mt-10">
        {phase === "done" ? (
          <>
            <p className="font-semibold text-success">
              Données de démo réinitialisées.
            </p>
            <p className="mt-2 text-sm text-dark/60">
              Le jeu de réservations et de créneaux bloqués a été recréé sur
              les prochains jours. Les autres onglets ouverts ont été prévenus.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link to="/" className="text-sm font-semibold text-primary-hover">
                Retour à l'accueil
              </Link>
              <Link to="/admin" className="text-sm font-semibold text-primary-hover">
                Ouvrir le dashboard
              </Link>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm leading-relaxed text-dark/70">
              Cette action efface toutes les réservations et tous les créneaux
              bloqués stockés dans ce navigateur, puis recrée le jeu de
              données de démonstration. Elle est irréversible.
            </p>
            <Button
              variant="danger"
              className="mt-6"
              disabled={phase === "working"}
              onClick={handleReset}
            >
              {phase === "working" ? (
                <>
                  <Spinner size="sm" className="border-white border-t-transparent" />
                  Réinitialisation
                </>
              ) : (
                "Vider et recréer les données"
              )}
            </Button>
          </>
        )}
      </Card>
    </section>
  );
}
