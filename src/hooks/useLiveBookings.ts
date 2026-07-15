import { useCallback, useEffect, useRef, useState } from "react";
import {
  bookingRepository,
  type RepositoryChange,
} from "../lib/booking-repository";
import type { BlockedSlot, Booking } from "../types/booking";

interface UseLiveBookingsOptions {
  /** Appelé à chaque changement de données, avant le rechargement. */
  onChange?: (change: RepositoryChange) => void;
}

/**
 * Réservations et créneaux bloqués maintenus à jour en continu :
 * abonnement au repository (y compris les écritures d'autres onglets via
 * BroadcastChannel) et rechargement au retour du focus sur l'onglet.
 */
export function useLiveBookings(options?: UseLiveBookingsOptions) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const onChangeRef = useRef(options?.onChange);
  onChangeRef.current = options?.onChange;
  const requestSeq = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++requestSeq.current;
    try {
      const [nextBookings, nextBlocked] = await Promise.all([
        bookingRepository.listBookings(),
        bookingRepository.listBlockedSlots(),
      ]);
      if (id !== requestSeq.current) return;
      setBookings(nextBookings);
      setBlockedSlots(nextBlocked);
      setError(null);
    } catch {
      if (id === requestSeq.current) {
        setError("Impossible de charger les réservations. Réessayez.");
      }
    } finally {
      if (id === requestSeq.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(
    () =>
      bookingRepository.subscribe((change) => {
        onChangeRef.current?.(change);
        void refresh();
      }),
    [refresh],
  );

  useEffect(() => {
    const onFocus = () => void refresh();
    const onVisible = () => {
      if (!document.hidden) void refresh();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  return { bookings, blockedSlots, loading, error, refresh };
}
