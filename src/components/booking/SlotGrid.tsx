import { cn, timeToMinutes } from "../../lib/utils";

interface SlotGridProps {
  /** Grille complète du jour, créneaux pris compris. */
  grid: string[];
  available: string[];
  selectedTime: string | null;
  isToday: boolean;
  loading: boolean;
  onSelect: (time: string) => void;
}

/** Grille des créneaux de 30 minutes avec leurs quatre états visuels. */
export function SlotGrid({
  grid,
  available,
  selectedTime,
  isToday,
  loading,
  onSelect,
}: SlotGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="h-11 animate-pulse rounded-xl bg-dark/10" />
        ))}
      </div>
    );
  }

  if (available.length === 0) {
    return (
      <p className="rounded-2xl border border-dark/10 bg-white p-6 text-center text-sm text-dark/60">
        Plus de créneau ce jour, essayez le lendemain.
      </p>
    );
  }

  const availableSet = new Set(available);
  const nowMinutes = new Date().getHours() * 60 + new Date().getMinutes();

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" role="listbox" aria-label="Choix de l'heure">
      {grid.map((time) => {
        const isAvailable = availableSet.has(time);
        const isPast = isToday && timeToMinutes(time) <= nowMinutes;
        const selected = time === selectedTime;

        if (isAvailable) {
          return (
            <button
              key={time}
              type="button"
              role="option"
              aria-selected={selected}
              onClick={() => onSelect(time)}
              className={cn(
                "h-11 rounded-xl border text-sm font-semibold transition-all duration-200",
                selected
                  ? "scale-[1.04] border-primary bg-primary text-white shadow-lg shadow-primary/25"
                  : "border-dark/15 bg-white hover:border-primary hover:text-primary-hover",
              )}
            >
              {time}
            </button>
          );
        }

        return (
          <span
            key={time}
            aria-disabled="true"
            className={cn(
              "flex h-11 cursor-not-allowed items-center justify-center rounded-xl bg-dark/5 text-sm font-medium text-dark/35",
              !isPast && "line-through",
            )}
          >
            {time}
          </span>
        );
      })}
    </div>
  );
}
