import type { BookingStatus, ServiceType } from "../types/booking";

/** Libellés affichés pour les types d'intervention. */
export const SERVICE_LABELS: Record<ServiceType, string> = {
  pneus: "Pneus / crevaison",
  freins: "Freins",
  entretien: "Entretien complet",
  diagnostic: "Diagnostic électrique / batterie",
  autre: "Autre",
};

/** Libellés affichés pour les statuts de réservation. */
export const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  refused: "Refusée",
  cancelled: "Annulée",
};
