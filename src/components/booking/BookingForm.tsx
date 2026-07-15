import type { FormEvent } from "react";
import { CalendarDays } from "lucide-react";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Spinner } from "../ui/Spinner";
import { Textarea } from "../ui/Textarea";
import { SERVICE_LABELS } from "../../lib/labels";
import { capitalize, formatDateFr } from "../../lib/utils";
import type { BookingFlow } from "../../hooks/useBookingFlow";
import type { ServiceType } from "../../types/booking";

/** Étape 2 : rappel du créneau choisi et formulaire client. */
export function BookingForm({ flow }: { flow: BookingFlow }) {
  const {
    selectedDate,
    selectedTime,
    form,
    formErrors,
    touched,
    isFormValid,
    submitting,
    submitError,
    setField,
    markTouched,
    submit,
    backToSlots,
  } = flow;

  const errorFor = (key: keyof typeof form) =>
    touched[key] ? formErrors[key] : undefined;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submit();
  };

  return (
    <div>
      {/* Rappel du créneau, collant sous le header pendant la saisie */}
      <div className="sticky top-20 z-20">
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-dark p-4 text-white shadow-lg shadow-dark/20">
          <div className="flex items-center gap-3">
            <CalendarDays className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <p className="text-xs uppercase tracking-wide text-white/50">
                Votre créneau
              </p>
              <p className="text-sm font-semibold">
                {selectedDate && capitalize(formatDateFr(selectedDate, "EEEE d MMMM"))}
                {" à "}
                {selectedTime}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={backToSlots}
            className="text-sm font-semibold uppercase tracking-wide text-primary transition-colors duration-200 hover:text-primary-hover"
          >
            Modifier
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <Input
          label="Nom complet*"
          autoComplete="name"
          value={form.customerName}
          error={errorFor("customerName")}
          onChange={(e) => setField("customerName", e.target.value)}
          onBlur={() => markTouched("customerName")}
        />
        <Input
          label="Téléphone*"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="077 527 90 71"
          value={form.customerPhone}
          error={errorFor("customerPhone")}
          onChange={(e) => setField("customerPhone", e.target.value)}
          onBlur={() => markTouched("customerPhone")}
        />
        <Input
          label="Email*"
          type="email"
          autoComplete="email"
          placeholder="vous@exemple.ch"
          value={form.customerEmail}
          error={errorFor("customerEmail")}
          onChange={(e) => setField("customerEmail", e.target.value)}
          onBlur={() => markTouched("customerEmail")}
        />
        <Input
          label="Marque & modèle de la trottinette"
          placeholder="Xiaomi Pro 2, INOKIM OXO..."
          value={form.scooterBrand}
          onChange={(e) => setField("scooterBrand", e.target.value)}
        />
        <Select
          label="Type d'intervention*"
          value={form.serviceType}
          error={errorFor("serviceType")}
          onChange={(e) => setField("serviceType", e.target.value as ServiceType | "")}
          onBlur={() => markTouched("serviceType")}
        >
          <option value="" disabled>
            Choisissez une intervention
          </option>
          {Object.entries(SERVICE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <Textarea
          label="Message"
          placeholder="Décrivez le problème en quelques mots"
          value={form.message}
          onChange={(e) => setField("message", e.target.value)}
        />

        {submitError && (
          <p className="rounded-xl border border-danger/20 bg-danger/10 p-4 text-sm font-medium text-danger">
            {submitError}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          className="w-full sm:w-auto"
          disabled={!isFormValid || submitting}
        >
          {submitting ? (
            <>
              <Spinner size="sm" className="border-white border-t-transparent" />
              Envoi en cours
            </>
          ) : (
            "Envoyer ma demande"
          )}
        </Button>
      </form>
    </div>
  );
}
