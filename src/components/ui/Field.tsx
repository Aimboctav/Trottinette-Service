import type { ReactNode } from "react";

/** Styles partagés par Input, Textarea et Select. */
export const fieldClasses =
  "w-full rounded-xl border border-dark/10 bg-white px-4 py-3 text-sm text-dark placeholder:text-dark/40 transition-colors duration-200 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 disabled:cursor-not-allowed disabled:opacity-50";

export const fieldErrorClasses =
  "border-danger focus:border-danger focus:ring-danger/25";

export interface FieldProps {
  label?: string;
  error?: string;
  htmlFor?: string;
  children: ReactNode;
}

/** Enveloppe un champ de formulaire avec son libellé et son message d'erreur. */
export function Field({ label, error, htmlFor, children }: FieldProps) {
  return (
    <div className="flex w-full flex-col gap-1.5">
      {label && (
        <label htmlFor={htmlFor} className="text-sm font-medium text-dark">
          {label}
        </label>
      )}
      {children}
      {error && <p className="text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}
