import { useEffect, useMemo, useState } from "react";
import { addDays, addWeeks, format, startOfWeek } from "date-fns";
import { fr } from "date-fns/locale";
import { CalendarOff, ChevronLeft, ChevronRight } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Spinner } from "../ui/Spinner";
import { bookingRepository } from "../../lib/booking-repository";
import { SERVICE_LABELS } from "../../lib/labels";
import {
  capitalize,
  cn,
  formatDateFr,
  minutesToTime,
  timeToMinutes,
} from "../../lib/utils";
import type {
  BlockedSlot,
  Booking,
  BusinessHours,
} from "../../types/booking";

type CellDetail =
  | { kind: "booking"; booking: Booking }
  | { kind: "blocked"; slot: BlockedSlot }
  | { kind: "free"; date: string; time: string };

interface PlanningWeekProps {
  bookings: Booking[];
  blockedSlots: BlockedSlot[];
  pushToast: (message: string, tone?: "success" | "error") => void;
}

const HATCHED =
  "bg-[repeating-linear-gradient(45deg,rgba(255,107,26,0.4)_0px,rgba(255,107,26,0.4)_5px,rgba(255,107,26,0.12)_5px,rgba(255,107,26,0.12)_10px)]";

/** Onglet Planning : semaine de lundi à samedi, grille des créneaux. */
export function PlanningWeek({ bookings, blockedSlots, pushToast }: PlanningWeekProps) {
  const [hours, setHours] = useState<BusinessHours | null>(null);
  const [weekStart, setWeekStart] = useState(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 }),
  );
  const [detail, setDetail] = useState<CellDetail | null>(null);
  const [blockReason, setBlockReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [dayModalOpen, setDayModalOpen] = useState(false);
  const [dayToBlock, setDayToBlock] = useState("");
  const [dayReason, setDayReason] = useState("");

  useEffect(() => {
    let active = true;
    void bookingRepository.getBusinessHours().then((h) => {
      if (active) setHours(h);
    });
    return () => {
      active = false;
    };
  }, []);

  /** Lundi à samedi de la semaine affichée. */
  const days = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => {
        const d = addDays(weekStart, i);
        return {
          date: format(d, "yyyy-MM-dd"),
          weekday: d.getDay(),
          label: capitalize(format(d, "EEE d", { locale: fr }).replace(".", "")),
          isToday: format(d, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd"),
        };
      }),
    [weekStart],
  );

  /** Lignes de la grille : les créneaux du jour le plus long (semaine). */
  const rows = useMemo(() => {
    const weekdayConfig = hours?.days.find((d) => d.weekday === 1);
    if (!hours || !weekdayConfig) return [];
    const out: string[] = [];
    const last = timeToMinutes(weekdayConfig.lastSlotStart);
    for (let m = timeToMinutes(weekdayConfig.open); m <= last; m += hours.slotDurationMinutes) {
      out.push(minutesToTime(m));
    }
    return out;
  }, [hours]);

  const bookingAt = useMemo(() => {
    const map = new Map<string, Booking>();
    for (const b of bookings) {
      if (b.status === "pending" || b.status === "confirmed") {
        map.set(`${b.date}|${b.startTime}`, b);
      }
    }
    return map;
  }, [bookings]);

  const blockedAt = useMemo(() => {
    const map = new Map<string, BlockedSlot>();
    for (const s of blockedSlots) map.set(`${s.date}|${s.startTime}`, s);
    return map;
  }, [blockedSlots]);

  const isValidCell = (weekday: number, time: string): boolean => {
    const day = hours?.days.find((d) => d.weekday === weekday);
    return !!day && timeToMinutes(time) <= timeToMinutes(day.lastSlotStart);
  };

  const isPastCell = (date: string, time: string): boolean =>
    new Date(`${date}T${time}:00`) < new Date();

  const closeDetail = () => {
    setDetail(null);
    setBlockReason("");
  };

  const run = async (action: () => Promise<void>, successMessage: string) => {
    setBusy(true);
    try {
      await action();
      pushToast(successMessage);
      closeDetail();
      setDayModalOpen(false);
    } catch {
      pushToast("L'opération a échoué. Réessayez.", "error");
    } finally {
      setBusy(false);
    }
  };

  const freeSlotsOf = (date: string): string[] => {
    const weekday = new Date(`${date}T00:00:00`).getDay();
    return rows.filter(
      (time) =>
        isValidCell(weekday, time) &&
        !isPastCell(date, time) &&
        !bookingAt.has(`${date}|${time}`) &&
        !blockedAt.has(`${date}|${time}`),
    );
  };

  const blockWholeDay = async () => {
    const slots = freeSlotsOf(dayToBlock);
    if (slots.length === 0) {
      pushToast("Aucun créneau libre à bloquer ce jour.", "error");
      return;
    }
    await run(
      async () => {
        await Promise.all(
          slots.map((time) =>
            bookingRepository.blockSlot(dayToBlock, time, dayReason.trim() || "Journée bloquée"),
          ),
        );
      },
      `${slots.length} créneaux bloqués le ${formatDateFr(dayToBlock, "d MMMM")}.`,
    );
  };

  if (!hours) {
    return <div className="h-96 animate-pulse rounded-2xl bg-white/5" aria-hidden="true" />;
  }

  return (
    <div>
      {/* Navigation de semaine */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setWeekStart((w) => addWeeks(w, -1))}
          aria-label="Semaine précédente"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 transition-colors duration-200 hover:border-primary hover:text-primary"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <p className="text-sm font-semibold">
          Du {format(weekStart, "d MMMM", { locale: fr })} au{" "}
          {format(addDays(weekStart, 5), "d MMMM", { locale: fr })}
        </p>
        <button
          type="button"
          onClick={() => setWeekStart((w) => addWeeks(w, 1))}
          aria-label="Semaine suivante"
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 transition-colors duration-200 hover:border-primary hover:text-primary"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        onClick={() => {
          setDayToBlock(days.find((d) => freeSlotsOf(d.date).length > 0)?.date ?? days[0].date);
          setDayReason("");
          setDayModalOpen(true);
        }}
        className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/15 text-sm font-semibold text-white/80 transition-colors duration-200 hover:border-primary hover:text-primary"
      >
        <CalendarOff className="h-4 w-4" aria-hidden="true" />
        Bloquer une journée entière
      </button>

      {/* Grille : colonne des heures figée, jours scrollables sur mobile */}
      <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10 bg-dark-card">
        <div className="min-w-[560px] p-3">
          <div className="grid grid-cols-[44px_repeat(6,1fr)] gap-1">
            <div />
            {days.map((day) => (
              <p
                key={day.date}
                className={cn(
                  "pb-1 text-center text-xs font-semibold",
                  day.isToday ? "text-primary" : "text-white/50",
                )}
              >
                {day.label}
              </p>
            ))}

            {rows.map((time) => (
              <div key={time} className="contents">
                <p className="flex items-center justify-end pr-1.5 text-[10px] font-medium text-white/40">
                  {time}
                </p>
                {days.map((day) => {
                  const key = `${day.date}|${time}`;
                  if (!isValidCell(day.weekday, time)) {
                    return <div key={key} className="h-9 rounded-lg bg-white/[0.03]" />;
                  }

                  const booking = bookingAt.get(key);
                  const blocked = blockedAt.get(key);
                  const past = isPastCell(day.date, time);

                  if (booking) {
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setDetail({ kind: "booking", booking })}
                        title={booking.customerName}
                        className={cn(
                          "h-9 truncate rounded-lg px-1 text-[10px] font-semibold leading-9 transition-opacity duration-200",
                          booking.status === "confirmed"
                            ? "bg-primary text-white"
                            : cn(HATCHED, "border border-primary/50 text-white"),
                          past && "opacity-50",
                        )}
                      >
                        {booking.customerName.split(" ")[0]}
                      </button>
                    );
                  }

                  if (blocked) {
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setDetail({ kind: "blocked", slot: blocked })}
                        title={blocked.reason ?? "Bloqué"}
                        className={cn(
                          "h-9 rounded-lg bg-white/15 text-[10px] font-medium text-white/50",
                          past && "opacity-50",
                        )}
                      >
                        Bloqué
                      </button>
                    );
                  }

                  if (past) {
                    return <div key={key} className="h-9 rounded-lg bg-white/[0.03]" />;
                  }

                  return (
                    <button
                      key={key}
                      type="button"
                      aria-label={`Bloquer le ${day.label} à ${time}`}
                      onClick={() => setDetail({ kind: "free", date: day.date, time })}
                      className="h-9 rounded-lg border border-white/10 transition-colors duration-200 hover:border-primary/60 hover:bg-primary/10"
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Légende */}
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-white/50">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-primary" /> Confirmé
        </span>
        <span className="flex items-center gap-1.5">
          <span className={cn("h-3 w-3 rounded border border-primary/50", HATCHED)} /> En attente
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-white/15" /> Bloqué
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-white/10" /> Libre
        </span>
      </div>

      {/* Détail d'une cellule */}
      <Modal
        open={detail !== null}
        title={
          detail?.kind === "booking"
            ? "Rendez-vous"
            : detail?.kind === "blocked"
              ? "Créneau bloqué"
              : "Bloquer ce créneau"
        }
        onClose={closeDetail}
      >
        {detail?.kind === "booking" && (
          <div className="space-y-3 text-sm">
            <p>
              <span className="font-semibold">{detail.booking.customerName}</span>
              <span className="text-dark/50"> · {detail.booking.customerPhone}</span>
            </p>
            <p className="text-dark/70">
              {capitalize(formatDateFr(detail.booking.date, "EEEE d MMMM"))} à{" "}
              {detail.booking.startTime} · {SERVICE_LABELS[detail.booking.serviceType]}
            </p>
            {detail.booking.message && (
              <p className="rounded-xl bg-dark/5 p-3 text-dark/70">{detail.booking.message}</p>
            )}
            {detail.booking.status === "pending" ? (
              <p className="rounded-xl bg-warning/10 p-3 text-xs font-medium text-warning">
                Demande en attente : à traiter dans l'onglet Demandes.
              </p>
            ) : (
              <Button
                variant="danger"
                className="w-full"
                disabled={busy}
                onClick={() =>
                  void run(
                    async () => {
                      await bookingRepository.updateBookingStatus(
                        detail.booking.id,
                        "cancelled",
                      );
                    },
                    `Rendez-vous de ${detail.booking.customerName} annulé. En production, le client reçoit un email automatique.`,
                  )
                }
              >
                {busy ? <Spinner size="sm" className="border-white border-t-transparent" /> : "Annuler le rendez-vous"}
              </Button>
            )}
          </div>
        )}

        {detail?.kind === "blocked" && (
          <div className="space-y-4 text-sm">
            <p className="text-dark/70">
              {capitalize(formatDateFr(detail.slot.date, "EEEE d MMMM"))} à{" "}
              {detail.slot.startTime}
              {detail.slot.reason ? ` · ${detail.slot.reason}` : ""}
            </p>
            <Button
              className="w-full"
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await bookingRepository.unblockSlot(detail.slot.id);
                }, "Créneau débloqué.")
              }
            >
              {busy ? <Spinner size="sm" className="border-white border-t-transparent" /> : "Débloquer"}
            </Button>
          </div>
        )}

        {detail?.kind === "free" && (
          <div className="space-y-4">
            <p className="text-sm text-dark/70">
              {capitalize(formatDateFr(detail.date, "EEEE d MMMM"))} à {detail.time}
            </p>
            <Input
              label="Motif (optionnel)"
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder="Pause, absence, fournisseur..."
            />
            <Button
              className="w-full"
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await bookingRepository.blockSlot(
                    detail.date,
                    detail.time,
                    blockReason.trim() || undefined,
                  );
                }, "Créneau bloqué.")
              }
            >
              {busy ? <Spinner size="sm" className="border-white border-t-transparent" /> : "Bloquer ce créneau"}
            </Button>
          </div>
        )}
      </Modal>

      {/* Blocage d'une journée entière */}
      <Modal
        open={dayModalOpen}
        title="Bloquer une journée entière"
        onClose={() => setDayModalOpen(false)}
      >
        <div className="space-y-4">
          <Select
            label="Journée"
            value={dayToBlock}
            onChange={(e) => setDayToBlock(e.target.value)}
          >
            {days.map((day) => (
              <option
                key={day.date}
                value={day.date}
                disabled={freeSlotsOf(day.date).length === 0}
              >
                {capitalize(formatDateFr(day.date, "EEEE d MMMM"))} (
                {freeSlotsOf(day.date).length} créneaux libres)
              </option>
            ))}
          </Select>
          <Input
            label="Motif (optionnel)"
            value={dayReason}
            onChange={(e) => setDayReason(e.target.value)}
            placeholder="Vacances, salon, inventaire..."
          />
          <Button className="w-full" disabled={busy} onClick={() => void blockWholeDay()}>
            {busy ? <Spinner size="sm" className="border-white border-t-transparent" /> : "Bloquer tous les créneaux libres"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
