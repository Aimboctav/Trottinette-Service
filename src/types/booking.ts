/** Types du système de réservation. Mêmes formes que les futures tables SQL. */

export type ServiceType = "pneus" | "freins" | "entretien" | "diagnostic" | "autre";

export type BookingStatus = "pending" | "confirmed" | "refused" | "cancelled";

export interface Booking {
  id: string;
  /** Jour du rendez-vous, format ISO "yyyy-MM-dd". */
  date: string;
  /** Heure de début du créneau, format "HH:mm". */
  startTime: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  scooterBrand?: string;
  serviceType: ServiceType;
  message?: string;
  status: BookingStatus;
  /** Renseigné uniquement quand status vaut "refused". */
  refusalReason?: string;
  /** Horodatages ISO 8601. */
  createdAt: string;
  updatedAt: string;
}

/** Champs fournis par le client au moment de la réservation. */
export type NewBookingPayload = Omit<
  Booking,
  "id" | "status" | "refusalReason" | "createdAt" | "updatedAt"
>;

export interface BookingFilter {
  status?: BookingStatus;
  /** Limite aux réservations d'un jour précis, format "yyyy-MM-dd". */
  date?: string;
}

/** Horaires d'un jour ouvré. Les jours absents de la liste sont fermés. */
export interface BusinessDayHours {
  /** Jour de la semaine, convention Date.getDay() : 0 dimanche, 6 samedi. */
  weekday: number;
  /** Heures "HH:mm". */
  open: string;
  close: string;
  /** Dernier départ de créneau réservable. */
  lastSlotStart: string;
}

export interface BusinessHours {
  /** Pas de la grille de créneaux, en minutes. */
  slotDurationMinutes: number;
  days: BusinessDayHours[];
}

/** Créneau fermé à la réservation par l'atelier. */
export interface BlockedSlot {
  id: string;
  date: string;
  startTime: string;
  reason?: string;
  createdAt: string;
}
