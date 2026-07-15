import { Link } from "react-router";
import { motion, type Variants } from "framer-motion";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { Reveal } from "../components/ui/Reveal";
import { Picture } from "../components/ui/Picture";
import { usePageMeta } from "../hooks/usePageMeta";
import portePhoto from "../assets/photos/entree-atelier-porte.jpg?w=330&format=webp;jpg&as=picture";
import { getOpeningStatus } from "../lib/opening-hours";
import { cn } from "../lib/utils";
import {
  ADDRESS_LINE,
  HORAIRES,
  OSM_EMBED_URL,
  PHONE_DISPLAY,
  PHONE_TEL,
  WHATSAPP_PREFILL_URL,
} from "../lib/constants";

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const riseIn: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export default function Contact() {
  usePageMeta(
    "Contact",
    "Appelez l'atelier au 077 527 90 71 ou écrivez sur WhatsApp. Ouvert du lundi au vendredi de 10h00 à 18h30 et le samedi de 10h00 à 16h00, à Genève.",
  );

  const status = getOpeningStatus();

  return (
    <>
      <section className="bg-dark text-white">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="mx-auto max-w-6xl px-4 py-16 md:py-24"
        >
          <motion.h1 variants={riseIn} className="heading-display text-4xl md:text-5xl">
            Contact
          </motion.h1>
          <motion.p variants={riseIn} className="mt-4 max-w-xl text-lg leading-relaxed text-white/70">
            Une question sur une réparation, un devis, une pièce ? On répond
            vite.
          </motion.p>
        </motion.div>
      </section>

      <section className="bg-light">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Téléphone */}
            <Reveal className="h-full">
              <div className="flex h-full flex-col items-start rounded-2xl border border-dark/5 bg-white p-8 shadow-sm shadow-dark/5">
                <Phone className="h-7 w-7 text-primary-hover" aria-hidden="true" />
                <h2 className="heading-display mt-4 text-2xl">Par téléphone</h2>
                <p className="heading-display mt-2 text-3xl text-primary-hover">
                  {PHONE_DISPLAY}
                </p>
                <a
                  href={`tel:${PHONE_TEL}`}
                  className="mt-6 inline-flex h-12 items-center justify-center rounded-xl bg-primary px-8 text-sm font-semibold uppercase tracking-wide text-white shadow-lg shadow-primary/25 transition-colors duration-200 hover:bg-primary-hover"
                >
                  Appeler l'atelier
                </a>
              </div>
            </Reveal>

            {/* WhatsApp */}
            <Reveal delay={0.08} className="h-full">
              <div className="flex h-full flex-col items-start rounded-2xl border border-dark/5 bg-white p-8 shadow-sm shadow-dark/5">
                <MessageCircle className="h-7 w-7 text-[#1DA851]" aria-hidden="true" />
                <h2 className="heading-display mt-4 text-2xl">Sur WhatsApp</h2>
                <p className="mt-2 text-dark/60">
                  Le plus rapide pour toute question.
                </p>
                <a
                  href={WHATSAPP_PREFILL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#1DA851] px-8 text-sm font-semibold uppercase tracking-wide text-white shadow-lg shadow-[#1DA851]/25 transition-opacity duration-200 hover:opacity-90"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Écrire sur WhatsApp
                </a>
              </div>
            </Reveal>

            {/* Horaires avec indicateur dynamique */}
            <Reveal delay={0.12} className="h-full">
              <div className="h-full rounded-2xl border border-dark/5 bg-white p-8 shadow-sm shadow-dark/5">
                <Clock className="h-7 w-7 text-primary-hover" aria-hidden="true" />
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <h2 className="heading-display text-2xl">Horaires</h2>
                  <p
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold",
                      status.open
                        ? "bg-success/15 text-success"
                        : "bg-dark/5 text-dark/60",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        status.open ? "bg-success" : "bg-dark/40",
                      )}
                    />
                    {status.label}
                  </p>
                </div>
                <ul className="mt-4 space-y-2 text-sm">
                  {HORAIRES.map((ligne) => (
                    <li key={ligne.jours} className="flex justify-between gap-4">
                      <span className="text-dark/60">{ligne.jours}</span>
                      <span className="font-semibold">{ligne.heures}</span>
                    </li>
                  ))}
                  <li className="flex justify-between gap-4">
                    <span className="text-dark/60">Dimanche</span>
                    <span className="font-semibold">Fermé</span>
                  </li>
                </ul>
              </div>
            </Reveal>

            {/* Adresse et carte */}
            <Reveal delay={0.16} className="h-full">
              <div className="flex h-full flex-col rounded-2xl border border-dark/5 bg-white p-8 shadow-sm shadow-dark/5">
                <MapPin className="h-7 w-7 text-primary-hover" aria-hidden="true" />
                <h2 className="heading-display mt-4 text-2xl">L'atelier</h2>
                {/* PLACEHOLDER : adresse exacte à confirmer avec le client,
                    puis recadrer OSM_EMBED_URL sur le bon point. */}
                <p className="mt-2 text-dark/60">{ADDRESS_LINE}</p>
                <div className="mt-5 grid flex-1 gap-3 sm:grid-cols-[150px_1fr]">
                  <Picture
                    picture={portePhoto}
                    alt="Entrée de l'atelier de réparation de trottinettes électriques, porte voûtée en pierre, à Genève"
                    sizes="(min-width: 640px) 150px, 100vw"
                    pictureClassName="block h-full"
                    className="h-48 w-full rounded-xl object-cover sm:h-full"
                  />
                  <iframe
                    src={OSM_EMBED_URL}
                    title="Carte OpenStreetMap de l'atelier à Genève"
                    loading="lazy"
                    className="h-48 w-full rounded-xl border border-dark/10 sm:h-full sm:min-h-56"
                  />
                </div>
              </div>
            </Reveal>
          </div>

          {/* Mini CTA */}
          <Reveal delay={0.2}>
            <div className="mt-6 flex flex-col items-start gap-4 rounded-2xl bg-dark p-8 text-white sm:flex-row sm:items-center sm:justify-between">
              <p className="heading-display text-xl">
                Le plus simple&nbsp;? Réservez directement votre créneau
              </p>
              <Link
                to="/reserver"
                className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl bg-primary px-8 text-sm font-semibold uppercase tracking-wide text-white shadow-lg shadow-primary/25 transition-colors duration-200 hover:bg-primary-hover"
              >
                Réserver un créneau
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
