/**
 * Contrat de la couche de données des réservations.
 *
 * Les composants importent UNIQUEMENT ce module : l'interface, les erreurs,
 * et le singleton bookingRepository. L'implémentation concrète (mode démo
 * locale aujourd'hui, autre backend en Phase 2) s'échange ici, sur la seule
 * ligne d'import ci-dessous, sans toucher aux composants.
 */
import type {
  BlockedSlot,
  Booking,
  BookingFilter,
  BookingStatus,
  BusinessHours,
  NewBookingPayload,
} from "../types/booking";
import { LocalBookingRepository } from "./local-repository";

/** Changement survenu dans les données, local ou venu d'un autre onglet. */
export interface RepositoryChange {
  entity: "booking" | "blockedSlot";
  action: "created" | "updated" | "deleted";
  id: string;
}

export type RepositorySubscriber = (change: RepositoryChange) => void;

/** Le créneau demandé n'est pas ou plus réservable. */
export class SlotUnavailableError extends Error {
  constructor(message = "Ce créneau n'est plus disponible.") {
    super(message);
    this.name = "SlotUnavailableError";
  }
}

/** L'entité visée n'existe pas (ou plus). */
export class NotFoundError extends Error {
  constructor(message = "Élément introuvable.") {
    super(message);
    this.name = "NotFoundError";
  }
}

export interface BookingRepository {
  getBusinessHours(): Promise<BusinessHours>;

  /** Créneaux encore réservables pour un jour donné ("yyyy-MM-dd"). */
  getAvailableSlots(date: string): Promise<string[]>;

  /** Rejette avec SlotUnavailableError si le créneau vient d'être pris. */
  createBooking(payload: NewBookingPayload): Promise<Booking>;

  listBookings(filter?: BookingFilter): Promise<Booking[]>;

  updateBookingStatus(
    id: string,
    status: BookingStatus,
    refusalReason?: string,
  ): Promise<Booking>;

  blockSlot(date: string, startTime: string, reason?: string): Promise<BlockedSlot>;

  unblockSlot(id: string): Promise<void>;

  listBlockedSlots(): Promise<BlockedSlot[]>;

  /**
   * Prévient de tout changement de données, y compris ceux effectués dans
   * un autre onglet ou une autre fenêtre. Retourne la fonction de
   * désabonnement.
   */
  subscribe(callback: RepositorySubscriber): () => void;
}

const localRepository = new LocalBookingRepository();

/** Point d'accès unique aux données de réservation. */
export const bookingRepository: BookingRepository = localRepository;

/**
 * Outillage de démo uniquement : vide le stockage local et re-crée le jeu
 * de données. Utilisé par la page cachée /demo-reset, disparaîtra avec elle
 * en Phase 2.
 */
export function resetDemoData(): Promise<void> {
  return localRepository.resetDemoData();
}
