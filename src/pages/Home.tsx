import { Link } from "react-router";
import { motion, type Variants } from "framer-motion";
import {
  ArrowRight,
  BatteryCharging,
  Disc,
  LifeBuoy,
  MessageCircle,
  Package,
  ShieldCheck,
  ShoppingBag,
  Star,
  Wrench,
} from "lucide-react";
import { buttonVariants } from "../components/ui/Button";
import { Reveal } from "../components/ui/Reveal";
import { Picture } from "../components/ui/Picture";
import { usePageMeta } from "../hooks/usePageMeta";
import heroPhoto from "../assets/photos/hero-trottinette-nuit.jpg?w=480;720&format=webp;jpg&as=picture";
import atelierPhoto from "../assets/photos/atelier-mecanicien.jpg?w=480;720&format=webp;jpg&as=picture";
import diagnosticPhoto from "../assets/photos/reparation-diagnostic.jpg?w=360;720&format=webp;jpg&as=picture";
import potencePhoto from "../assets/photos/reparation-potence.jpg?w=360;720&format=webp;jpg&as=picture";
import batteriePhoto from "../assets/photos/batterie-connecteurs.jpg?w=360;720&format=webp;jpg&as=picture";
import {
  GOOGLE_REVIEW_URL,
  PHONE_DISPLAY,
  WHATSAPP_PREFILL_URL,
} from "../lib/constants";

/* Animation d'entrée du hero : cascade fondu + translation. */
const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const riseIn: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const SERVICES = [
  {
    icon: LifeBuoy,
    title: "Remplacement de pneus & crevaisons",
    text: "Pneus pleins, renforcés, toutes marques.",
  },
  {
    icon: Disc,
    title: "Réglage & réparation de freins",
    text: "Plaquettes, disques, câbles, étriers.",
  },
  {
    icon: Wrench,
    title: "Entretien complet & lubrification",
    text: "Nettoyage, graissage, contrôle général.",
  },
  {
    icon: BatteryCharging,
    title: "Diagnostic électrique & batterie",
    text: "Contrôle, réparation, optimisation.",
  },
  {
    icon: ShoppingBag,
    title: "Vente de trottinettes électriques",
    text: "Conseils, choix, performance, fiabilité.",
  },
  {
    icon: Package,
    title: "Pièces sur commande",
    text: "Ce qu'on n'a pas en stock, on le commande. Garantie incluse.",
  },
];

const STEPS = [
  {
    title: "Réservez en ligne",
    text: "Choisissez votre créneau en 30 secondes.",
  },
  {
    title: "On confirme rapidement",
    text: "Vous recevez la confirmation par email.",
  },
  {
    title: "Repartez avec le sourire",
    text: "Et un véhicule qui marche comme une horloge.",
  },
];

const PRICES = [
  { label: "Main d'œuvre", price: "100 CHF", detail: "de l'heure" },
  { label: "Pneumatiques", price: "dès 35 CHF", detail: "selon les modèles" },
  { label: "Chambres à air", price: "dès 15 CHF", detail: "selon les modèles" },
  { label: "Plaquettes", price: "dès 10 CHF", detail: "en moyenne" },
];

export default function Home() {
  usePageMeta(
    "Réparation de trottinettes électriques à Genève",
    "Atelier de réparation et d'entretien de trottinettes électriques à Genève. Pneus, freins, batterie, diagnostic. Réservez votre créneau en ligne.",
  );

  return (
    <>
      {/* 1. Hero : photo de la trottinette de nuit en fond, dégradé pour la
          lisibilité, sujet à droite en desktop et centré en mobile */}
      <section className="relative overflow-hidden bg-dark text-white">
        <div className="absolute inset-0 lg:left-1/3">
          <Picture
            picture={heroPhoto}
            alt="Trottinette électrique Inokim noire et orange de nuit dans un parking couvert, feux allumés"
            sizes="100vw"
            loading="eager"
            fetchPriority="high"
            pictureClassName="block h-full w-full"
            className="h-full w-full object-cover object-center"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_top_right,rgba(13,13,13,0.97)_0%,rgba(13,13,13,0.85)_45%,rgba(13,13,13,0.35)_100%)]"
        />
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="relative mx-auto flex min-h-[calc(100svh-4rem)] max-w-6xl flex-col justify-center px-4 py-16"
        >
          <div className="max-w-2xl">
            <motion.p
              variants={riseIn}
              className="inline-flex items-center gap-2.5 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary"
            >
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
              </span>
              Réparation en 30 min à 1 heure*
            </motion.p>
            <motion.h1
              variants={riseIn}
              className="heading-display mt-6 text-4xl leading-tight md:text-6xl"
            >
              Votre trottinette réparée par un professionnel
            </motion.h1>
            <motion.p variants={riseIn} className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
              Atelier · Réparation · Entretien. Pneus, freins, batterie,
              diagnostic électrique. Toutes marques.
            </motion.p>
            <motion.div variants={riseIn} className="mt-10 flex flex-wrap gap-4">
              <Link to="/reserver" className={buttonVariants({ size: "lg" })}>
                Réserver un créneau
              </Link>
              <Link to="/services" className={buttonVariants({ variant: "secondary", size: "lg" })}>
                Voir les tarifs
              </Link>
            </motion.div>
            <motion.p variants={riseIn} className="mt-8 text-xs text-white/40">
              * Remplacement de pneumatiques et service général, hors pannes
              électroniques.
            </motion.p>
          </div>
        </motion.div>
      </section>

      {/* 2. Bandeau confiance */}
      <section className="overflow-hidden bg-primary py-3" aria-hidden="true">
        <div className="flex w-max animate-marquee">
          {[0, 1].map((half) => (
            <p
              key={half}
              className="heading-display shrink-0 whitespace-nowrap text-2xl text-dark md:text-3xl"
            >
              {Array.from({ length: 3 })
                .map(() => "Rapide · Efficace · Professionnel · Pièces de qualité · ")
                .join("")}
            </p>
          ))}
        </div>
      </section>

      {/* 3. Nos services */}
      <section className="bg-light">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary-hover">
              Pour votre trottinette électrique
            </p>
            <h2 className="heading-display mt-3 text-3xl md:text-4xl">Nos services</h2>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
            {SERVICES.map((service, index) => (
              <Reveal key={service.title} delay={index * 0.06}>
                <div className="group h-full rounded-2xl border border-dark/5 bg-white p-5 shadow-sm shadow-dark/5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-dark/10 md:p-6">
                  <div className="flex h-14 w-14 items-center justify-center bg-primary/10 text-primary transition-colors duration-200 [clip-path:polygon(25%_5%,75%_5%,100%_50%,75%_95%,25%_95%,0%_50%)] group-hover:bg-primary group-hover:text-white">
                    <service.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-semibold leading-snug">{service.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-dark/60">{service.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Comment ça marche */}
      <section className="bg-dark text-white">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <Reveal>
            <h2 className="heading-display text-3xl md:text-4xl">Comment ça marche</h2>
          </Reveal>
          <div className="relative mt-12">
            {/* ligne de connexion animée : horizontale en desktop, verticale en mobile */}
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
              className="absolute inset-x-[16%] top-7 hidden h-0.5 origin-left bg-primary md:block"
            />
            <motion.div
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
              className="absolute bottom-10 left-7 top-10 w-0.5 origin-top bg-primary md:hidden"
            />
            <div className="grid gap-10 md:grid-cols-3 md:gap-6">
              {STEPS.map((step, index) => (
                <Reveal key={step.title} delay={index * 0.15}>
                  <div className="flex items-start gap-5 md:flex-col md:items-center md:text-center">
                    <div className="heading-display relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-dark text-xl text-primary">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="heading-display text-lg md:mt-4">{step.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-white/60">{step.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4bis. L'atelier : photos réelles du savoir-faire */}
      <section className="bg-light">
        <div className="mx-auto max-w-6xl px-4 pt-16 md:pt-24">
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary-hover">
              Savoir-faire
            </p>
            <h2 className="heading-display mt-3 text-3xl md:text-4xl">L'atelier</h2>
            <p className="mt-4 max-w-2xl leading-relaxed text-dark/60">
              Diagnostic, réglage et remplacement de pièces sur toutes les
              marques de trottinettes électriques. Tout se fait sur place, à
              Genève, avec des pièces de qualité et une main d'œuvre garantie.
            </p>
          </Reveal>
          <div className="mt-10 grid grid-cols-3 gap-3 md:gap-4">
            <Reveal className="col-span-3 md:col-span-2 md:row-span-3">
              <Picture
                picture={atelierPhoto}
                alt="Mécanicien réparant une trottinette électrique sur un pont élévateur dans l'atelier de Genève"
                sizes="(min-width: 768px) 66vw, 100vw"
                pictureClassName="block h-full"
                className="h-full w-full rounded-2xl object-cover shadow-md shadow-dark/10"
              />
            </Reveal>
            <Reveal delay={0.05}>
              <Picture
                picture={diagnosticPhoto}
                alt="Diagnostic du contrôleur électronique d'une trottinette électrique"
                sizes="33vw"
                className="aspect-square w-full rounded-2xl object-cover shadow-md shadow-dark/10"
              />
            </Reveal>
            <Reveal delay={0.1}>
              <Picture
                picture={potencePhoto}
                alt="Réparation du câblage de potence d'une trottinette électrique"
                sizes="33vw"
                className="aspect-square w-full rounded-2xl object-cover shadow-md shadow-dark/10"
              />
            </Reveal>
            <Reveal delay={0.15}>
              <Picture
                picture={batteriePhoto}
                alt="Contrôle des connecteurs de batterie d'une trottinette électrique"
                sizes="33vw"
                className="aspect-square w-full rounded-2xl object-cover shadow-md shadow-dark/10"
              />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5. Tarifs en un coup d'œil */}
      <section className="bg-light">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
          <Reveal>
            <h2 className="heading-display text-3xl md:text-4xl">
              Tarifs en un coup d'œil
            </h2>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {PRICES.map((item, index) => (
              <Reveal key={item.label} delay={index * 0.06}>
                <div className="h-full rounded-2xl border border-dark/5 bg-white p-5 shadow-sm shadow-dark/5">
                  <p className="text-sm font-medium text-dark/60">{item.label}</p>
                  <p className="heading-display mt-2 text-2xl text-primary-hover">{item.price}</p>
                  <p className="mt-1 text-xs text-dark/50">{item.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.2}>
            <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-dark p-6 text-white sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm leading-relaxed text-white/80">
                <span className="font-semibold text-white">Analyse gratuite</span>{" "}
                pour déterminer un prix. Devis 50 CHF, déductible de la
                réparation.
              </p>
              <Link
                to="/services"
                className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold uppercase tracking-wide text-primary transition-colors duration-200 hover:text-primary-hover"
              >
                Tous les tarifs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. Garantie & avis */}
      <section className="bg-light">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-16 md:grid-cols-2 md:pb-24">
          <Reveal className="h-full">
            <div className="h-full rounded-2xl bg-dark-card p-8 text-white">
              <ShieldCheck className="h-8 w-8 text-primary" aria-hidden="true" />
              <h2 className="heading-display mt-5 text-2xl">
                Satisfaction garantie&nbsp;! Partez avec le sourire
              </h2>
              <p className="mt-3 leading-relaxed text-white/70">
                Nous garantissons la main d'œuvre.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="h-full">
            <div className="flex h-full flex-col items-start rounded-2xl border border-dark/5 bg-white p-8 shadow-sm shadow-dark/5">
              <div className="flex gap-1" role="img" aria-label="5 étoiles sur 5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-6 w-6 fill-warning text-warning" aria-hidden="true" />
                ))}
              </div>
              <p className="mt-5 leading-relaxed text-dark/70">
                Votre avis nous aide à vous offrir le meilleur service.
              </p>
              <a
                href={GOOGLE_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "primary", size: "md", className: "mt-6" })}
              >
                Laissez-nous votre avis sur Google
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. CTA final */}
      <section className="bg-primary text-dark">
        <div className="mx-auto max-w-6xl px-4 py-16 md:py-20">
          <Reveal>
            <div className="flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
              <h2 className="heading-display max-w-xl text-3xl md:text-4xl">
                Un problème avec votre trottinette&nbsp;?
              </h2>
              <div className="flex flex-col gap-4">
                <Link
                  to="/reserver"
                  className="inline-flex h-13 items-center justify-center rounded-xl bg-dark px-8 text-sm font-semibold uppercase tracking-wide text-white transition-colors duration-200 hover:bg-dark-card"
                >
                  Réserver maintenant
                </Link>
                <a
                  href={WHATSAPP_PREFILL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold transition-opacity duration-200 hover:opacity-70"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Ou contactez-nous sur WhatsApp&nbsp;: {PHONE_DISPLAY}
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
