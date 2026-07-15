import { useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import {
  ChevronDown,
  CircleDot,
  ClipboardList,
  Disc,
  LifeBuoy,
  Package,
  PackageOpen,
  Search,
  ShieldCheck,
  Smartphone,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "../components/ui/Reveal";
import { Picture, type PictureData } from "../components/ui/Picture";
import { usePageMeta } from "../hooks/usePageMeta";
import { cn } from "../lib/utils";
import { PHONE_DISPLAY } from "../lib/constants";
import stockPneusPhoto from "../assets/photos/stock-pneus.jpg?w=480;720&format=webp;jpg&as=picture";

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const riseIn: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

interface Tarif {
  icon: LucideIcon;
  title: string;
  price?: string;
  text: string;
  badge?: string;
  badgeOrange?: boolean;
  photo?: PictureData;
  photoAlt?: string;
}

const TARIFS: Tarif[] = [
  {
    icon: Wrench,
    title: "Main d'œuvre",
    price: "100 CHF de l'heure",
    text: "Tarif personnalisé selon chaque réparation et chaque choix.",
    badge: "En moyenne 30 min à 1h pour pneumatiques et service général",
  },
  {
    icon: LifeBuoy,
    title: "Pneumatiques",
    price: "35 à 70 CHF et plus",
    text: "Selon les modèles. Pneus spéciaux sur demande.",
    photo: stockPneusPhoto,
    photoAlt:
      "Pneus route et tout-terrain pour trottinettes électriques en stock à l'atelier",
  },
  {
    icon: CircleDot,
    title: "Chambres à air",
    price: "15 à 25 CHF",
    text: "Selon les modèles, la taille et la référence.",
  },
  {
    icon: Disc,
    title: "Plaquettes de frein",
    price: "10 à 20 CHF en moyenne",
    text: "Selon les modèles.",
  },
  {
    icon: PackageOpen,
    title: "Vos pièces, notre savoir-faire",
    text: "Vous pouvez apporter vos propres pièces à installer : nous ne facturons que la main d'œuvre.",
    badge: "+10 CHF supplémentaires dans la main d'œuvre",
    badgeOrange: true,
  },
  {
    icon: Package,
    title: "Pièces sur commande",
    text: "Pas en stock ? On commande ! Garantie incluse sur toutes commandes.",
  },
];

const FAQ = [
  {
    question: "Combien de temps dure une réparation ?",
    answer:
      "En moyenne 30 minutes à 1 heure pour les pneumatiques et le service général, hors pannes électroniques.",
  },
  {
    question: "Puis-je apporter mes propres pièces ?",
    answer:
      "Oui. Nous ne facturons que la main d'œuvre, avec un supplément de 10 CHF.",
  },
  {
    question: "Réparez-vous toutes les marques ?",
    answer: "Oui, nous réparons les trottinettes électriques de toutes marques.",
  },
  {
    question: "Faut-il prendre rendez-vous ?",
    answer:
      "C'est recommandé : réservez votre créneau en ligne, la réponse est rapide.",
  },
  {
    question: "Que couvre la garantie ?",
    answer:
      "La main d'œuvre. Les pièces commandées à l'atelier sont couvertes par leur propre garantie.",
  },
];

function FaqItem({
  question,
  answer,
  open,
  onToggle,
}: {
  question: string;
  answer: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="rounded-2xl border border-dark/5 bg-white shadow-sm shadow-dark/5">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 p-5 text-left font-semibold transition-colors duration-200 hover:text-primary-hover md:p-6"
      >
        {question}
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "h-5 w-5 shrink-0 text-primary transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <p className="px-5 pb-5 text-sm leading-relaxed text-dark/60 md:px-6 md:pb-6">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Services() {
  usePageMeta(
    "Services & Tarifs",
    "Des prix clairs et annoncés : main d'œuvre 100 CHF de l'heure, pneumatiques dès 35 CHF, plaquettes dès 10 CHF. Analyse gratuite, paiement TWINT.",
  );

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      {/* En-tête */}
      <section className="bg-dark text-white">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="mx-auto max-w-6xl px-4 py-16 md:py-24"
        >
          <motion.h1 variants={riseIn} className="heading-display text-4xl md:text-5xl">
            Services & Tarifs
          </motion.h1>
          <motion.p variants={riseIn} className="mt-4 max-w-xl text-lg leading-relaxed text-white/70">
            Des prix clairs, annoncés avant chaque intervention. Analyse
            gratuite.
          </motion.p>
        </motion.div>
      </section>

      {/* Tarifs principaux */}
      <section className="bg-light">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <div className="grid gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
            {TARIFS.map((tarif, index) => (
              <Reveal key={tarif.title} delay={index * 0.06} className="h-full">
                <div className="group flex h-full flex-col rounded-2xl border border-dark/5 bg-white p-6 shadow-sm shadow-dark/5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-dark/10">
                  {tarif.photo && (
                    <Picture
                      picture={tarif.photo}
                      alt={tarif.photoAlt ?? ""}
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      className="mb-5 aspect-[16/10] w-full rounded-xl object-cover"
                    />
                  )}
                  <div className="flex h-14 w-14 items-center justify-center bg-primary/10 text-primary transition-colors duration-200 [clip-path:polygon(25%_5%,75%_5%,100%_50%,75%_95%,25%_95%,0%_50%)] group-hover:bg-primary group-hover:text-white">
                    <tarif.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h2 className="heading-display mt-5 text-lg leading-snug">{tarif.title}</h2>
                  {tarif.price && (
                    <p className="heading-display mt-2 text-2xl text-primary-hover">{tarif.price}</p>
                  )}
                  <p className="mt-3 text-sm leading-relaxed text-dark/60">{tarif.text}</p>
                  {tarif.badge && (
                    <p
                      className={cn(
                        "mt-4 inline-flex rounded-full px-3.5 py-1.5 text-xs font-semibold leading-snug",
                        tarif.badgeOrange
                          ? "bg-primary text-white"
                          : "bg-dark/5 text-dark/70",
                      )}
                    >
                      {tarif.badge}
                    </p>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Analyse & devis */}
      <section className="bg-dark text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <Reveal>
            <h2 className="heading-display text-3xl md:text-4xl">
              Avant de payer, vous savez
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <Reveal className="h-full">
              <div className="h-full rounded-2xl border border-white/10 bg-dark-card p-8">
                <Search className="h-8 w-8 text-primary" aria-hidden="true" />
                <h3 className="heading-display mt-5 text-2xl">Analyse gratuite</h3>
                <p className="mt-3 leading-relaxed text-white/70">
                  Pour déterminer un prix, sans engagement.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.1} className="h-full">
              <div className="h-full rounded-2xl border border-white/10 bg-dark-card p-8">
                <ClipboardList className="h-8 w-8 text-primary" aria-hidden="true" />
                <h3 className="heading-display mt-5 text-2xl">Devis 50 CHF</h3>
                <p className="mt-3 leading-relaxed text-white/70">
                  Pour toute recherche de panne, déductible d'une potentielle
                  réparation.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Garantie */}
      <section className="bg-light">
        <div className="mx-auto max-w-6xl px-4 pt-16 md:pt-24">
          <Reveal>
            <div className="flex flex-col gap-5 rounded-2xl bg-dark-card p-8 text-white md:flex-row md:items-center">
              <ShieldCheck className="h-10 w-10 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <h2 className="heading-display text-2xl">
                  Nous garantissons uniquement la main d'œuvre
                </h2>
                <p className="mt-2 leading-relaxed text-white/70">
                  Si un défaut vient de notre intervention, nous reprenons le
                  travail. Les pièces commandées à l'atelier bénéficient de
                  leur propre garantie, incluse sur toutes les commandes.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Paiement */}
      <section className="bg-light">
        <div className="mx-auto max-w-6xl px-4 pt-6 md:pt-8">
          <Reveal>
            <div className="flex flex-col gap-5 rounded-2xl border border-dark/5 bg-white p-8 shadow-sm shadow-dark/5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-5">
                <Smartphone className="h-8 w-8 shrink-0 text-primary" aria-hidden="true" />
                <div>
                  <h2 className="heading-display text-xl">Paiements par TWINT acceptés</h2>
                  <p className="mt-1 text-sm text-dark/60">
                    Directement à l'atelier, au {PHONE_DISPLAY}.
                  </p>
                  {/* Placeholder : moyens de paiement à confirmer avec le client. */}
                  <p className="mt-1 text-sm text-dark/40">
                    Espèces et cartes bancaires : à confirmer auprès de
                    l'atelier.
                  </p>
                </div>
              </div>
              <span className="heading-display inline-flex shrink-0 items-center self-start rounded-xl bg-dark px-5 py-2.5 text-lg text-white md:self-auto">
                TWINT
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-light">
        <div className="mx-auto max-w-3xl px-4 py-16 md:py-24">
          <Reveal>
            <h2 className="heading-display text-3xl md:text-4xl">
              Questions fréquentes
            </h2>
          </Reveal>
          <div className="mt-10 space-y-3">
            {FAQ.map((item, index) => (
              <Reveal key={item.question} delay={index * 0.05}>
                <FaqItem
                  question={item.question}
                  answer={item.answer}
                  open={openFaq === index}
                  onToggle={() => setOpenFaq(openFaq === index ? null : index)}
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="bg-primary text-dark">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-20">
          <Reveal>
            <div className="flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
              <h2 className="heading-display max-w-xl text-3xl md:text-4xl">
                Une réparation à prévoir&nbsp;?
              </h2>
              <Link
                to="/reserver"
                className="inline-flex h-13 shrink-0 items-center justify-center rounded-xl bg-dark px-8 text-sm font-semibold uppercase tracking-wide text-white transition-colors duration-200 hover:bg-dark-card"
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
