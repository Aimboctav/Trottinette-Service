import { Link } from "react-router";
import { buttonVariants } from "../components/ui/Button";
import { ScooterIllustration } from "../components/ScooterIllustration";
import { usePageMeta } from "../hooks/usePageMeta";

export default function NotFound() {
  usePageMeta(
    "Page introuvable",
    "Cette page n'existe pas. Retournez à l'accueil de Trottinette Service.",
  );

  return (
    <section className="bg-dark text-white">
      <div className="mx-auto flex min-h-[calc(100svh-4rem)] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center">
        <ScooterIllustration />
        <p className="heading-display mt-6 text-6xl text-primary">404</p>
        <h1 className="heading-display mt-2 text-3xl md:text-4xl">
          Oups, mauvaise route
        </h1>
        <p className="mt-4 max-w-md text-white/70">
          Cette page n'existe pas ou a été déplacée. La trottinette vous
          ramène à l'accueil.
        </p>
        <Link to="/" className={buttonVariants({ size: "lg", className: "mt-8" })}>
          Retour à l'accueil
        </Link>
      </div>
    </section>
  );
}
