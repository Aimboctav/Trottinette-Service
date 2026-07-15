import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export type BadgeVariant = "pending" | "confirmed" | "refused" | "cancelled";

const variantClasses: Record<BadgeVariant, string> = {
  pending: "bg-warning/15 text-warning",
  confirmed: "bg-success/15 text-success",
  refused: "bg-danger/15 text-danger",
  cancelled: "bg-white/10 text-white/60",
};

const defaultLabels: Record<BadgeVariant, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  refused: "Refusée",
  cancelled: "Annulée",
};

export interface BadgeProps {
  variant: BadgeVariant;
  children?: ReactNode;
  className?: string;
}

export function Badge({ variant, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide",
        variantClasses[variant],
        className,
      )}
    >
      {children ?? defaultLabels[variant]}
    </span>
  );
}
