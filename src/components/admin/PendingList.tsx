import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";
import { Inbox, MessageCircle, Phone } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "../ui/Button";
import { Spinner } from "../ui/Spinner";
import { Textarea } from "../ui/Textarea";
import { bookingRepository } from "../../lib/booking-repository";
import { SERVICE_LABELS } from "../../lib/labels";
import { capitalize, cn, formatDateFr, whatsappUrlFor } from "../../lib/utils";
import type { Booking } from "../../types/booking";

const REFUSAL_SUGGESTIONS = [
  "Créneau plus disponible",
  "Panne hors de nos compétences",
  "Fermeture exceptionnelle",
];

const EMAIL_DEMO_NOTE =
  "En production, le client reçoit un email automatique.";

interface PendingListProps {
  pending: Booking[];
  loading: boolean;
  pushToast: (message: string, tone?: "success" | "error") => void;
}

/** Onglet Demandes : accepter ou refuser les réservations en attente. */
export function PendingList({ pending, loading, pushToast }: PendingListProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toRefuse, setToRefuse] = useState<Booking | null>(null);
  const [refusalReason, setRefusalReason] = useState("");

  const accept = async (booking: Booking) => {
    setBusyId(booking.id);
    try {
      await bookingRepository.updateBookingStatus(booking.id, "confirmed");
      pushToast(
        `Demande de ${booking.customerName} acceptée. ${EMAIL_DEMO_NOTE}`,
      );
    } catch {
      pushToast("L'acceptation a échoué. Réessayez.", "error");
    } finally {
      setBusyId(null);
    }
  };

  const confirmRefusal = async () => {
    if (!toRefuse) return;
    setBusyId(toRefuse.id);
    try {
      await bookingRepository.updateBookingStatus(
        toRefuse.id,
        "refused",
        refusalReason.trim() || undefined,
      );
      pushToast(
        `Demande de ${toRefuse.customerName} refusée. ${EMAIL_DEMO_NOTE}`,
      );
      setToRefuse(null);
      setRefusalReason("");
    } catch {
      pushToast("Le refus a échoué. Réessayez.", "error");
    } finally {
      setBusyId(null);
    }
  };

  if (loading && pending.length === 0) {
    return (
      <div className="space-y-3" aria-hidden="true">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-52 animate-pulse rounded-2xl bg-white/5" />
        ))}
      </div>
    );
  }

  if (pending.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-dark-card p-10 text-center">
        <Inbox className="mx-auto h-8 w-8 text-white/30" aria-hidden="true" />
        <p className="mt-4 font-semibold">Aucune demande en attente</p>
        <p className="mt-1 text-sm text-white/50">
          Les nouvelles demandes apparaissent ici en temps réel.
        </p>
      </div>
    );
  }

  return (
    <>
      <ul className="space-y-3">
        <AnimatePresence initial={false}>
          {pending.map((booking) => (
            <motion.li
              key={booking.id}
              layout
              initial={{ opacity: 0, y: -20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 96 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="rounded-2xl border border-white/10 bg-dark-card p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="heading-display text-2xl leading-none text-primary">
                    {booking.startTime}
                  </p>
                  <p className="mt-1 font-semibold">
                    {capitalize(formatDateFr(booking.date, "EEEE d MMMM"))}
                  </p>
                </div>
                <p className="shrink-0 text-xs text-white/40">
                  {formatDistanceToNow(new Date(booking.createdAt), {
                    addSuffix: true,
                    locale: fr,
                  })}
                </p>
              </div>

              <p className="mt-3 text-sm font-semibold">{booking.customerName}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-primary/15 px-2.5 py-1 font-medium text-primary">
                  {SERVICE_LABELS[booking.serviceType]}
                </span>
                {booking.scooterBrand && (
                  <span className="rounded-full bg-white/10 px-2.5 py-1 font-medium text-white/70">
                    {booking.scooterBrand}
                  </span>
                )}
              </div>
              {booking.message && (
                <p className="mt-3 rounded-xl bg-white/5 p-3 text-sm leading-relaxed text-white/70">
                  {booking.message}
                </p>
              )}

              <div className="mt-3 flex gap-2">
                <a
                  href={`tel:${booking.customerPhone.replace(/\s/g, "")}`}
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 text-sm font-medium text-white/80 transition-colors duration-200 hover:border-primary hover:text-primary"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {booking.customerPhone}
                </a>
                <a
                  href={whatsappUrlFor(booking.customerPhone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`WhatsApp de ${booking.customerName}`}
                  className="flex h-11 w-14 items-center justify-center rounded-xl border border-white/15 text-white/80 transition-colors duration-200 hover:border-primary hover:text-primary"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={busyId === booking.id}
                  onClick={() => void accept(booking)}
                  className={cn(
                    "flex h-12 items-center justify-center gap-2 rounded-xl bg-success text-sm font-semibold uppercase tracking-wide text-white transition-all duration-200 hover:bg-success/85",
                    busyId === booking.id && "pointer-events-none opacity-60",
                  )}
                >
                  {busyId === booking.id ? (
                    <Spinner size="sm" className="border-white border-t-transparent" />
                  ) : (
                    "Accepter"
                  )}
                </button>
                <button
                  type="button"
                  disabled={busyId === booking.id}
                  onClick={() => {
                    setToRefuse(booking);
                    setRefusalReason("");
                  }}
                  className="flex h-12 items-center justify-center rounded-xl border-2 border-danger text-sm font-semibold uppercase tracking-wide text-danger transition-colors duration-200 hover:bg-danger hover:text-white disabled:opacity-60"
                >
                  Refuser
                </button>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <Modal
        open={toRefuse !== null}
        title="Refuser la demande"
        onClose={() => setToRefuse(null)}
      >
        <p className="text-sm text-dark/60">
          {toRefuse?.customerName}, le{" "}
          {toRefuse && formatDateFr(toRefuse.date, "d MMMM")} à{" "}
          {toRefuse?.startTime}.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {REFUSAL_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setRefusalReason(suggestion)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-200",
                refusalReason === suggestion
                  ? "border-primary bg-primary text-white"
                  : "border-dark/15 text-dark/70 hover:border-primary hover:text-primary",
              )}
            >
              {suggestion}
            </button>
          ))}
        </div>
        <div className="mt-4">
          <Textarea
            label="Motif (optionnel, envoyé au client)"
            value={refusalReason}
            onChange={(e) => setRefusalReason(e.target.value)}
            placeholder="Expliquez en une phrase"
          />
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button variant="ghost" onClick={() => setToRefuse(null)}>
            Annuler
          </Button>
          <Button
            variant="danger"
            disabled={busyId !== null}
            onClick={() => void confirmRefusal()}
          >
            {busyId ? (
              <Spinner size="sm" className="border-white border-t-transparent" />
            ) : (
              "Refuser"
            )}
          </Button>
        </div>
      </Modal>
    </>
  );
}
