import { Link } from "react-router";
import { MessageCircle, Phone } from "lucide-react";
import { HORAIRES, PHONE_DISPLAY, PHONE_TEL, WHATSAPP_URL } from "../../lib/constants";
import { scrollToTop } from "../../lib/utils";
import { navItems } from "./nav";

export default function Footer() {
  return (
    <footer className="bg-dark text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="heading-display text-lg leading-none">
            Trottinette <span className="text-primary">Service</span>
          </p>
          <p className="mt-4 text-sm leading-relaxed text-white/60">
            Atelier de réparation et d'entretien de trottinettes électriques à
            Genève.
          </p>
        </div>

        <div>
          <h2 className="heading-display text-xs tracking-wider text-white/50">
            Horaires
          </h2>
          <ul className="mt-4 space-y-2 text-sm text-white/80">
            {HORAIRES.map((ligne) => (
              <li key={ligne.jours} className="flex flex-col">
                <span className="font-medium text-white">{ligne.jours}</span>
                <span className="text-white/60">{ligne.heures}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="heading-display text-xs tracking-wider text-white/50">
            Contact
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a
                href={`tel:${PHONE_TEL}`}
                className="inline-flex items-center gap-2 text-white/80 transition-colors duration-200 hover:text-primary"
              >
                <Phone className="h-4 w-4 text-primary" aria-hidden="true" />
                {PHONE_DISPLAY}
              </a>
            </li>
            <li>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-white/80 transition-colors duration-200 hover:text-primary"
              >
                <MessageCircle className="h-4 w-4 text-primary" aria-hidden="true" />
                WhatsApp
              </a>
            </li>
          </ul>
          <p className="mt-4 inline-flex items-center rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-white/70">
            Paiement TWINT accepté
          </p>
        </div>

        <div>
          <h2 className="heading-display text-xs tracking-wider text-white/50">
            Navigation
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={() => scrollToTop()}
                  className="text-white/80 transition-colors duration-200 hover:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-6xl px-4 py-5">
          <p className="text-xs text-white/50">
            © {new Date().getFullYear()} Trottinette Service, Genève. Tous
            droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}
