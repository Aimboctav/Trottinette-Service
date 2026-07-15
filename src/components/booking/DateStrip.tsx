import { cn } from "../../lib/utils";
import type { DayOption } from "../../hooks/useBookingFlow";

interface DateStripProps {
  days: DayOption[];
  selectedDate: string | null;
  onSelect: (date: string) => void;
}

/** Bande horizontale scrollable des 14 prochains jours. */
export function DateStrip({ days, selectedDate, onSelect }: DateStripProps) {
  return (
    <div
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:thin]"
      role="listbox"
      aria-label="Choix du jour"
    >
      {days.map((day) => {
        const selected = day.date === selectedDate;
        return (
          <button
            key={day.date}
            type="button"
            disabled={!day.open}
            onClick={() => onSelect(day.date)}
            role="option"
            aria-selected={selected}
            className={cn(
              "relative flex h-20 w-16 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl border transition-all duration-200",
              selected && "border-primary bg-primary text-white shadow-lg shadow-primary/25",
              !selected && day.open &&
                "border-dark/10 bg-white hover:border-primary hover:text-primary-hover",
              !day.open && "cursor-not-allowed border-transparent bg-dark/5 text-dark/35",
            )}
          >
            <span className="text-xs font-medium uppercase">{day.weekdayLabel}</span>
            <span className="heading-display text-xl leading-none">{day.dayNumber}</span>
            {day.open ? (
              day.isToday && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute right-2 top-2 h-1.5 w-1.5 rounded-full",
                    selected ? "bg-white" : "bg-primary",
                  )}
                />
              )
            ) : (
              <span className="text-[10px] font-medium uppercase tracking-wide">
                Fermé
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
