import { Check } from "lucide-react";
import { cn } from "../../lib/utils";
import type { BookingStep } from "../../hooks/useBookingFlow";

const STEPS: Array<{ n: BookingStep; label: string }> = [
  { n: 1, label: "Créneau" },
  { n: 2, label: "Vos infos" },
  { n: 3, label: "Confirmation" },
];

export function Stepper({ currentStep }: { currentStep: BookingStep }) {
  return (
    <ol className="flex items-center" aria-label="Étapes de la réservation">
      {STEPS.map((item, index) => {
        const done = item.n < currentStep;
        const active = item.n === currentStep;
        return (
          <li
            key={item.n}
            className={cn("flex items-center", index < STEPS.length - 1 && "flex-1")}
            aria-current={active ? "step" : undefined}
          >
            <div
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold transition-colors duration-200",
                done && "border-primary bg-primary text-white",
                active && "border-primary bg-white text-primary-hover",
                !done && !active && "border-dark/15 bg-white text-dark/40",
              )}
            >
              {done ? <Check className="h-4 w-4" aria-hidden="true" /> : item.n}
            </div>
            <span
              className={cn(
                "ml-2 text-xs font-semibold uppercase tracking-wide",
                active ? "block text-primary-hover" : "hidden text-dark/40 sm:block",
                done && "sm:text-dark/70",
              )}
            >
              {item.label}
            </span>
            {index < STEPS.length - 1 && (
              <div
                aria-hidden="true"
                className={cn(
                  "mx-3 h-0.5 flex-1 rounded-full transition-colors duration-200",
                  done ? "bg-primary" : "bg-dark/10",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
