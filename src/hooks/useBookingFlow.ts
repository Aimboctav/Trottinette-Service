import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { addDays, format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  bookingRepository,
  SlotUnavailableError,
} from "../lib/booking-repository";
import { capitalize, minutesToTime, timeToMinutes } from "../lib/utils";
import type {
  Booking,
  BusinessHours,
  NewBookingPayload,
  ServiceType,
} from "../types/booking";

export type BookingStep = 1 | 2 | 3;

export interface BookingFormFields {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  scooterBrand: string;
  serviceType: ServiceType | "";
  message: string;
}

export type BookingFormErrors = Partial<Record<keyof BookingFormFields, string>>;

export interface DayOption {
  /** "yyyy-MM-dd" */
  date: string;
  /** "Lun", "Mar"... */
  weekdayLabel: string;
  /** "13", "14"... */
  dayNumber: string;
  open: boolean;
  isToday: boolean;
}

const EMPTY_FORM: BookingFormFields = {
  customerName: "",
  customerPhone: "",
  customerEmail: "",
  scooterBrand: "",
  serviceType: "",
  message: "",
};

function validateForm(form: BookingFormFields): BookingFormErrors {
  const errors: BookingFormErrors = {};

  if (form.customerName.trim().length < 2) {
    errors.customerName = "Indiquez votre nom complet.";
  }

  const phone = form.customerPhone.replace(/[\s.\-/]/g, "");
  if (!/^(?:\+41|0041)[1-9]\d{8}$/.test(phone) && !/^0[1-9]\d{8}$/.test(phone)) {
    errors.customerPhone = "Numéro suisse attendu, par exemple 077 527 90 71.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.customerEmail.trim())) {
    errors.customerEmail = "Adresse email invalide.";
  }

  if (!form.serviceType) {
    errors.serviceType = "Choisissez un type d'intervention.";
  }

  return errors;
}

/** Grille complète des créneaux d'un jour, dérivée des horaires d'ouverture. */
function slotGridFor(hours: BusinessHours, date: string): string[] {
  const weekday = new Date(`${date}T00:00:00`).getDay();
  const day = hours.days.find((d) => d.weekday === weekday);
  if (!day) return [];

  const slots: string[] = [];
  const last = timeToMinutes(day.lastSlotStart);
  for (let m = timeToMinutes(day.open); m <= last; m += hours.slotDurationMinutes) {
    slots.push(minutesToTime(m));
  }
  return slots;
}

/** Tout l'état du parcours de réservation en 3 étapes. */
export function useBookingFlow() {
  const [step, setStep] = useState<BookingStep>(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [hours, setHours] = useState<BusinessHours | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [conflictMessage, setConflictMessage] = useState<string | null>(null);
  const [form, setForm] = useState<BookingFormFields>(EMPTY_FORM);
  const [touched, setTouched] = useState<Partial<Record<keyof BookingFormFields, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  // Refs pour l'abonnement temps réel, afin de ne pas le recréer à chaque état.
  const stepRef = useRef(step);
  stepRef.current = step;
  const dateRef = useRef(selectedDate);
  dateRef.current = selectedDate;
  const requestId = useRef(0);

  /** Les 14 prochains jours pour la bande de dates. */
  const days: DayOption[] = useMemo(() => {
    const openWeekdays = new Set(
      (hours?.days ?? [1, 2, 3, 4, 5, 6].map((weekday) => ({ weekday }))).map(
        (d) => d.weekday,
      ),
    );
    const today = new Date();
    return Array.from({ length: 14 }, (_, i) => {
      const d = addDays(today, i);
      return {
        date: format(d, "yyyy-MM-dd"),
        weekdayLabel: capitalize(format(d, "EEE", { locale: fr }).replace(".", "")),
        dayNumber: format(d, "d"),
        open: openWeekdays.has(d.getDay()),
        isToday: i === 0,
      };
    });
  }, [hours]);

  /** Grille complète du jour choisi, créneaux pris compris. */
  const slotGrid = useMemo(
    () => (hours && selectedDate ? slotGridFor(hours, selectedDate) : []),
    [hours, selectedDate],
  );

  const formErrors = useMemo(() => validateForm(form), [form]);
  const isFormValid = Object.keys(formErrors).length === 0;

  const refreshSlots = useCallback(async (date: string) => {
    const id = ++requestId.current;
    setLoadingSlots(true);
    try {
      const slots = await bookingRepository.getAvailableSlots(date);
      if (id !== requestId.current) return;
      setAvailableSlots(slots);
      // Le créneau retenu a pu être pris entre-temps.
      setSelectedTime((t) => (t && !slots.includes(t) ? null : t));
    } finally {
      if (id === requestId.current) setLoadingSlots(false);
    }
  }, []);

  // Horaires puis présélection du premier jour ouvert.
  useEffect(() => {
    let active = true;
    void bookingRepository.getBusinessHours().then((h) => {
      if (!active) return;
      setHours(h);
      const openWeekdays = new Set(h.days.map((d) => d.weekday));
      for (let i = 0; i < 14; i += 1) {
        const d = addDays(new Date(), i);
        if (openWeekdays.has(d.getDay())) {
          setSelectedDate((current) => current ?? format(d, "yyyy-MM-dd"));
          break;
        }
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Recharge les disponibilités au choix d'un jour et à chaque retour à l'étape 1.
  useEffect(() => {
    if (step === 1 && selectedDate) void refreshSlots(selectedDate);
  }, [step, selectedDate, refreshSlots]);

  // Temps réel : une écriture ailleurs (autre onglet compris) rafraîchit l'étape 1.
  useEffect(
    () =>
      bookingRepository.subscribe(() => {
        if (stepRef.current === 1 && dateRef.current) {
          void refreshSlots(dateRef.current);
        }
      }),
    [refreshSlots],
  );

  const goToStep = useCallback((target: BookingStep, dir: 1 | -1) => {
    setDirection(dir);
    setStep(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const selectDate = useCallback((date: string) => {
    setSelectedDate(date);
    setSelectedTime(null);
    setConflictMessage(null);
  }, []);

  const selectSlot = useCallback(
    (time: string) => {
      setSelectedTime(time);
      setConflictMessage(null);
      goToStep(2, 1);
    },
    [goToStep],
  );

  const backToSlots = useCallback(() => {
    goToStep(1, -1);
  }, [goToStep]);

  const setField = useCallback(
    <K extends keyof BookingFormFields>(key: K, value: BookingFormFields[K]) => {
      setForm((f) => ({ ...f, [key]: value }));
    },
    [],
  );

  const markTouched = useCallback((key: keyof BookingFormFields) => {
    setTouched((t) => ({ ...t, [key]: true }));
  }, []);

  const submit = useCallback(async () => {
    if (!selectedDate || !selectedTime || !isFormValid || submitting) return;
    setSubmitting(true);
    setSubmitError(null);

    const payload: NewBookingPayload = {
      date: selectedDate,
      startTime: selectedTime,
      customerName: form.customerName.trim(),
      customerPhone: form.customerPhone.trim(),
      customerEmail: form.customerEmail.trim(),
      serviceType: form.serviceType as ServiceType,
      ...(form.scooterBrand.trim() ? { scooterBrand: form.scooterBrand.trim() } : {}),
      ...(form.message.trim() ? { message: form.message.trim() } : {}),
    };

    try {
      const booking = await bookingRepository.createBooking(payload);
      setConfirmedBooking(booking);
      goToStep(3, 1);
    } catch (error) {
      if (error instanceof SlotUnavailableError) {
        setConflictMessage("Ce créneau vient d'être réservé, choisissez-en un autre.");
        setSelectedTime(null);
        goToStep(1, -1);
      } else {
        setSubmitError("L'envoi a échoué. Réessayez dans un instant.");
      }
    } finally {
      setSubmitting(false);
    }
  }, [selectedDate, selectedTime, isFormValid, submitting, form, goToStep]);

  return {
    step,
    direction,
    days,
    selectedDate,
    selectedTime,
    slotGrid,
    availableSlots,
    loadingSlots,
    conflictMessage,
    form,
    formErrors,
    touched,
    isFormValid,
    submitting,
    submitError,
    confirmedBooking,
    selectDate,
    selectSlot,
    backToSlots,
    setField,
    markTouched,
    submit,
  };
}

export type BookingFlow = ReturnType<typeof useBookingFlow>;
