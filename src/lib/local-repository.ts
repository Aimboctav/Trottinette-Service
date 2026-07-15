/**
 * Implémentation MODE DÉMO du BookingRepository : tout vit dans le
 * navigateur, sans réseau. Persistance localStorage, temps réel simulé par
 * BroadcastChannel (deux onglets du même navigateur se synchronisent
 * instantanément), latence artificielle pour rendre les loaders crédibles.
 */
import { format } from "date-fns";
import type {
  BlockedSlot,
  Booking,
  BookingFilter,
  BookingStatus,
  BusinessHours,
  NewBookingPayload,
} from "../types/booking";
import {
  NotFoundError,
  SlotUnavailableError,
  type BookingRepository,
  type RepositoryChange,
  type RepositorySubscriber,
} from "./booking-repository";

const STORAGE_KEY = "ts-demo-data";
const SYNC_CHANNEL = "ts-demo-sync";

/** Horaires codés en dur : lu-ve 10h00-18h30, sa 10h00-16h00, di fermé.
    Créneaux de 30 minutes, dernier départ 17h00 en semaine et 15h00 le
    samedi. */
const BUSINESS_HOURS: BusinessHours = {
  slotDurationMinutes: 30,
  days: [
    ...[1, 2, 3, 4, 5].map((weekday) => ({
      weekday,
      open: "10:00",
      close: "18:30",
      lastSlotStart: "17:00",
    })),
    { weekday: 6, open: "10:00", close: "16:00", lastSlotStart: "15:00" },
  ],
};

interface DemoData {
  bookings: Booking[];
  blockedSlots: BlockedSlot[];
  seededAt: string;
}

const toMinutes = (time: string): number => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

const toTime = (minutes: number): string =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

const todayIso = (): string => format(new Date(), "yyyy-MM-dd");

/** Latence artificielle de 150 à 300 ms. */
const simulateLatency = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 150 + Math.random() * 150));

const minutesAgoIso = (minutes: number): string =>
  new Date(Date.now() - minutes * 60_000).toISOString();

const daysAgoIso = (days: number): string => minutesAgoIso(days * 24 * 60);

/** Prochains jours ouvrés (lundi à samedi) au format "yyyy-MM-dd". */
function nextOpenDates(count: number): string[] {
  const dates: string[] = [];
  const cursor = new Date();
  while (dates.length < count) {
    cursor.setDate(cursor.getDate() + 1);
    if (cursor.getDay() !== 0) dates.push(format(cursor, "yyyy-MM-dd"));
  }
  return dates;
}

/** Dernier jour ouvré passé, pour l'historique. */
function previousOpenDate(): string {
  const cursor = new Date();
  do {
    cursor.setDate(cursor.getDate() - 1);
  } while (cursor.getDay() === 0);
  return format(cursor, "yyyy-MM-dd");
}

/** Jeu de données réaliste pour la démo client. */
function buildSeedData(): DemoData {
  const [d0, d1, d2, d3] = nextOpenDates(4);
  const past = previousOpenDate();

  const booking = (
    fields: Omit<Booking, "id" | "updatedAt"> & { updatedAt?: string },
  ): Booking => ({
    id: crypto.randomUUID(),
    updatedAt: fields.updatedAt ?? fields.createdAt,
    ...fields,
  });

  return {
    seededAt: new Date().toISOString(),
    bookings: [
      booking({
        date: d0,
        startTime: "10:00",
        customerName: "Julien Perret",
        customerPhone: "079 431 22 15",
        customerEmail: "julien.perret@gmail.com",
        scooterBrand: "Xiaomi",
        serviceType: "pneus",
        message: "Pneu arrière crevé, si possible en pneu plein.",
        status: "confirmed",
        createdAt: daysAgoIso(2),
        updatedAt: daysAgoIso(2),
      }),
      booking({
        date: d0,
        startTime: "14:00",
        customerName: "Sofia Almeida",
        customerPhone: "078 802 51 90",
        customerEmail: "sofia.almeida@bluewin.ch",
        scooterBrand: "Segway-Ninebot",
        serviceType: "freins",
        message: "Le frein arrière répond très mal.",
        status: "confirmed",
        createdAt: daysAgoIso(1),
        updatedAt: daysAgoIso(1),
      }),
      booking({
        date: d1,
        startTime: "11:30",
        customerName: "Karim Benali",
        customerPhone: "076 219 84 03",
        customerEmail: "karim.benali@outlook.com",
        scooterBrand: "INOKIM",
        serviceType: "entretien",
        status: "confirmed",
        createdAt: daysAgoIso(3),
        updatedAt: daysAgoIso(3),
      }),
      booking({
        date: d2,
        startTime: "14:30",
        customerName: "Elena Rossi",
        customerPhone: "079 640 77 28",
        customerEmail: "elena.rossi@gmail.com",
        scooterBrand: "Dualtron",
        serviceType: "diagnostic",
        message: "La batterie se vide beaucoup trop vite.",
        status: "confirmed",
        createdAt: daysAgoIso(1),
        updatedAt: daysAgoIso(1),
      }),
      booking({
        date: d1,
        startTime: "15:00",
        customerName: "Marc Nguyen",
        customerPhone: "077 355 10 62",
        customerEmail: "marc.nguyen@gmail.com",
        scooterBrand: "VMAX",
        serviceType: "pneus",
        message: "Crevaison à l'avant, pneu à remplacer.",
        status: "pending",
        createdAt: minutesAgoIso(6),
      }),
      booking({
        date: d2,
        startTime: "10:30",
        customerName: "Laura Schmid",
        customerPhone: "078 914 36 47",
        customerEmail: "laura.schmid@sunrise.ch",
        scooterBrand: "Xiaomi",
        serviceType: "autre",
        message: "Le guidon a du jeu, à resserrer.",
        status: "pending",
        createdAt: minutesAgoIso(2),
      }),
      booking({
        date: past,
        startTime: "14:00",
        customerName: "Pedro Costa",
        customerPhone: "076 587 29 11",
        customerEmail: "pedro.costa@gmail.com",
        scooterBrand: "Kaabo",
        serviceType: "diagnostic",
        message: "La trottinette ne s'allume plus du tout.",
        status: "refused",
        refusalReason:
          "Panne électronique complexe : ce modèle doit passer par le SAV du fabricant.",
        createdAt: daysAgoIso(4),
        updatedAt: daysAgoIso(3),
      }),
    ],
    blockedSlots: [
      {
        id: crypto.randomUUID(),
        date: d0,
        startTime: "12:00",
        reason: "Rendez-vous fournisseur",
        createdAt: daysAgoIso(2),
      },
      {
        id: crypto.randomUUID(),
        date: d3,
        startTime: "10:00",
        reason: "Absence exceptionnelle",
        createdAt: daysAgoIso(1),
      },
    ],
  };
}

export class LocalBookingRepository implements BookingRepository {
  private subscribers = new Set<RepositorySubscriber>();
  private channel: BroadcastChannel | null = null;

  constructor() {
    if (this.read() === null) {
      this.write(buildSeedData());
    }

    if (typeof BroadcastChannel !== "undefined") {
      this.channel = new BroadcastChannel(SYNC_CHANNEL);
      this.channel.onmessage = (event: MessageEvent<RepositoryChange>) => {
        this.emit(event.data);
      };
    } else {
      // Fallback : l'événement storage ne se déclenche que dans les autres
      // onglets, ce qui est exactement le comportement voulu.
      window.addEventListener("storage", (event) => {
        if (event.key === SYNC_CHANNEL && event.newValue) {
          this.emit((JSON.parse(event.newValue) as { change: RepositoryChange }).change);
        }
      });
    }
  }

  async getBusinessHours(): Promise<BusinessHours> {
    await simulateLatency();
    return BUSINESS_HOURS;
  }

  async getAvailableSlots(date: string): Promise<string[]> {
    await simulateLatency();
    const data = this.readOrSeed();
    const taken = new Set([
      ...data.bookings
        .filter(
          (b) =>
            b.date === date && (b.status === "pending" || b.status === "confirmed"),
        )
        .map((b) => b.startTime),
      ...data.blockedSlots.filter((s) => s.date === date).map((s) => s.startTime),
    ]);

    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    const isToday = date === todayIso();

    return this.slotsForDate(date).filter(
      (slot) => !taken.has(slot) && (!isToday || toMinutes(slot) > nowMinutes),
    );
  }

  async createBooking(payload: NewBookingPayload): Promise<Booking> {
    await simulateLatency();

    // Relecture juste avant écriture : vérification best-effort du créneau,
    // même comportement que la future contrainte d'unicité SQL.
    const data = this.readOrSeed();
    const { date, startTime } = payload;

    if (!this.slotsForDate(date).includes(startTime)) {
      throw new SlotUnavailableError(
        "Ce créneau n'existe pas dans les horaires d'ouverture.",
      );
    }

    const nowMinutes = new Date().getHours() * 60 + new Date().getMinutes();
    if (date < todayIso() || (date === todayIso() && toMinutes(startTime) <= nowMinutes)) {
      throw new SlotUnavailableError("Ce créneau est déjà passé.");
    }

    const conflict =
      data.bookings.some(
        (b) =>
          b.date === date &&
          b.startTime === startTime &&
          (b.status === "pending" || b.status === "confirmed"),
      ) || data.blockedSlots.some((s) => s.date === date && s.startTime === startTime);
    if (conflict) {
      throw new SlotUnavailableError(
        "Ce créneau vient d'être réservé. Choisissez-en un autre.",
      );
    }

    const now = new Date().toISOString();
    const booking: Booking = {
      ...payload,
      id: crypto.randomUUID(),
      status: "pending",
      createdAt: now,
      updatedAt: now,
    };

    data.bookings.push(booking);
    this.write(data);
    this.publish({ entity: "booking", action: "created", id: booking.id });
    return booking;
  }

  async listBookings(filter?: BookingFilter): Promise<Booking[]> {
    await simulateLatency();
    return this.readOrSeed()
      .bookings.filter(
        (b) =>
          (!filter?.status || b.status === filter.status) &&
          (!filter?.date || b.date === filter.date),
      )
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime),
      );
  }

  async updateBookingStatus(
    id: string,
    status: BookingStatus,
    refusalReason?: string,
  ): Promise<Booking> {
    await simulateLatency();
    const data = this.readOrSeed();
    const booking = data.bookings.find((b) => b.id === id);
    if (!booking) {
      throw new NotFoundError("Cette réservation n'existe pas ou plus.");
    }

    booking.status = status;
    booking.refusalReason = status === "refused" ? refusalReason : undefined;
    booking.updatedAt = new Date().toISOString();

    this.write(data);
    this.publish({ entity: "booking", action: "updated", id });
    return booking;
  }

  async blockSlot(
    date: string,
    startTime: string,
    reason?: string,
  ): Promise<BlockedSlot> {
    await simulateLatency();
    const data = this.readOrSeed();
    if (data.blockedSlots.some((s) => s.date === date && s.startTime === startTime)) {
      throw new SlotUnavailableError("Ce créneau est déjà bloqué.");
    }

    const slot: BlockedSlot = {
      id: crypto.randomUUID(),
      date,
      startTime,
      reason,
      createdAt: new Date().toISOString(),
    };
    data.blockedSlots.push(slot);
    this.write(data);
    this.publish({ entity: "blockedSlot", action: "created", id: slot.id });
    return slot;
  }

  async unblockSlot(id: string): Promise<void> {
    await simulateLatency();
    const data = this.readOrSeed();
    const index = data.blockedSlots.findIndex((s) => s.id === id);
    if (index === -1) {
      throw new NotFoundError("Ce créneau bloqué n'existe pas ou plus.");
    }

    data.blockedSlots.splice(index, 1);
    this.write(data);
    this.publish({ entity: "blockedSlot", action: "deleted", id });
  }

  async listBlockedSlots(): Promise<BlockedSlot[]> {
    await simulateLatency();
    return [...this.readOrSeed().blockedSlots].sort(
      (a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime),
    );
  }

  subscribe(callback: RepositorySubscriber): () => void {
    this.subscribers.add(callback);
    return () => {
      this.subscribers.delete(callback);
    };
  }

  /** Démo uniquement : repart d'un jeu de données propre. */
  async resetDemoData(): Promise<void> {
    await simulateLatency();
    this.write(buildSeedData());
    this.publish({ entity: "booking", action: "updated", id: "demo-reset" });
  }

  /** Grille complète des créneaux d'un jour, réservés ou non. */
  private slotsForDate(date: string): string[] {
    const weekday = new Date(`${date}T00:00:00`).getDay();
    const day = BUSINESS_HOURS.days.find((d) => d.weekday === weekday);
    if (!day) return [];

    const slots: string[] = [];
    const last = toMinutes(day.lastSlotStart);
    for (let m = toMinutes(day.open); m <= last; m += BUSINESS_HOURS.slotDurationMinutes) {
      slots.push(toTime(m));
    }
    return slots;
  }

  private read(): DemoData | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as DemoData;
    } catch {
      return null;
    }
  }

  private readOrSeed(): DemoData {
    const data = this.read();
    if (data) return data;
    const seed = buildSeedData();
    this.write(seed);
    return seed;
  }

  private write(data: DemoData): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  /** Prévient les abonnés locaux puis les autres onglets. */
  private publish(change: RepositoryChange): void {
    this.emit(change);
    if (this.channel) {
      this.channel.postMessage(change);
    } else {
      localStorage.setItem(
        SYNC_CHANNEL,
        JSON.stringify({ change, at: Date.now(), nonce: Math.random() }),
      );
    }
  }

  private emit(change: RepositoryChange): void {
    for (const subscriber of this.subscribers) {
      try {
        subscriber(change);
      } catch {
        // Un abonné défaillant ne doit pas bloquer les autres.
      }
    }
  }
}
