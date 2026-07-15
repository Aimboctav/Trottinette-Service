import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Badge } from "../ui/Badge";
import { STATUS_LABELS, SERVICE_LABELS } from "../../lib/labels";
import { capitalize, cn, formatDateFr } from "../../lib/utils";
import type { Booking, BookingStatus } from "../../types/booking";

interface HistoryListProps {
  bookings: Booking[];
  loading: boolean;
}

const FILTERS: Array<{ value: BookingStatus | "all"; label: string }> = [
  { value: "all", label: "Tous" },
  ...(Object.entries(STATUS_LABELS) as Array<[BookingStatus, string]>).map(
    ([value, label]) => ({ value, label }),
  ),
];

/** Onglet Historique : toutes les réservations, filtres et recherche. */
export function HistoryList({ bookings, loading }: HistoryListProps) {
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">("all");
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...bookings]
      .filter((b) => statusFilter === "all" || b.status === statusFilter)
      .filter(
        (b) =>
          !q ||
          b.customerName.toLowerCase().includes(q) ||
          b.customerPhone.replace(/\s/g, "").includes(q.replace(/\s/g, "")),
      )
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) || b.startTime.localeCompare(a.startTime),
      );
  }, [bookings, statusFilter, query]);

  return (
    <div>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un nom ou un téléphone"
          aria-label="Rechercher dans l'historique"
          className="h-12 w-full rounded-xl border border-white/15 bg-white/5 pl-11 pr-4 text-sm text-white placeholder:text-white/35 transition-colors duration-200 focus:border-primary focus:outline-none"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setStatusFilter(filter.value)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors duration-200",
              statusFilter === filter.value
                ? "border-primary bg-primary text-white"
                : "border-white/15 text-white/60 hover:border-primary hover:text-primary",
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {loading && bookings.length === 0 ? (
        <div className="mt-4 space-y-3" aria-hidden="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-white/5" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-white/10 bg-dark-card p-8 text-center text-sm text-white/50">
          Aucune réservation ne correspond.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {results.map((booking) => (
            <li
              key={booking.id}
              className="rounded-2xl border border-white/10 bg-dark-card p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{booking.customerName}</p>
                  <p className="mt-0.5 text-sm text-white/60">
                    {capitalize(formatDateFr(booking.date, "EEE d MMMM yyyy"))} à{" "}
                    {booking.startTime}
                  </p>
                </div>
                <Badge variant={booking.status} />
              </div>
              <p className="mt-2 text-xs text-white/50">
                {SERVICE_LABELS[booking.serviceType]}
                {booking.scooterBrand ? ` · ${booking.scooterBrand}` : ""}
                {" · "}
                {booking.customerPhone}
              </p>
              {booking.refusalReason && (
                <p className="mt-2 rounded-xl bg-danger/10 p-2.5 text-xs text-danger">
                  Motif du refus : {booking.refusalReason}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
