import type { HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "light" | "dark";
}

export function Card({ variant = "light", className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl p-6",
        variant === "light"
          ? "border border-dark/5 bg-white shadow-md shadow-dark/5"
          : "border border-white/10 bg-dark-card text-white",
        className,
      )}
      {...props}
    />
  );
}
