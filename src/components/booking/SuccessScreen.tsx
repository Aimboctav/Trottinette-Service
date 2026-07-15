import { Link } from "react-router";
import { motion } from "framer-motion";
import { Check, Clock, MessageCircle } from "lucide-react";
import { buttonVariants } from "../ui/Button";
import { Card } from "../ui/Card";
import { SERVICE_LABELS } from "../../lib/labels";
import { PHONE_DISPLAY, WHATSAPP_PREFILL_URL } from "../../lib/constants";
import { capitalize, formatDateFr } from "../../lib/utils";
import type { Booking } from "../../types/booking";

/** Étape 3 : confirmation de l'envoi de la demande. */
export function SuccessScreen({ booking }: { booking: Booking }) {
  return (
    <div className="text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 14, delay: 0.1 }}
        className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success/15"
      >
        <Check className="h-10 w-10 text-success" strokeWidth={3} aria-hidden="true" />
      </motion.div>

      <h2 className="heading-display mt-6 text-3xl md:text-4xl">
        Demande envoyée&nbsp;!
      </h2>

      <Card className="mt-8 text-left">
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-dark/50">Date</dt>
            <dd className="font-semibold">
              {capitalize(formatDateFr(booking.date))}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-dark/50">Heure</dt>
            <dd className="font-semibold">{booking.startTime}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-dark/50">Intervention</dt>
            <dd className="font-semibold">{SERVICE_LABELS[booking.serviceType]}</dd>
          </div>
          {booking.scooterBrand && (
            <div className="flex justify-between gap-4">
              <dt className="text-dark/50">Trottinette</dt>
              <dd className="font-semibold">{booking.scooterBrand}</dd>
            </div>
          )}
        </dl>
      </Card>

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary/10 p-4 text-left">
        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-sm leading-relaxed text-dark/80">
          Votre créneau est <strong>en attente de confirmation</strong>. Vous
          recevrez un email dès que l'atelier aura validé votre demande,
          généralement sous quelques heures.
        </p>
      </div>

      <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
        <Link to="/" className={buttonVariants({ className: "w-full sm:w-auto" })}>
          Retour à l'accueil
        </Link>
        <a
          href={WHATSAPP_PREFILL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({
            variant: "secondary",
            className: "w-full sm:w-auto",
          })}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Une urgence&nbsp;? WhatsApp {PHONE_DISPLAY}
        </a>
      </div>
    </div>
  );
}
