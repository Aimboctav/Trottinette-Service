/* Smoke test de la couche de données démo, exécuté en Node avec un shim
   localStorage. Lancer : voir scripts/run-smoke-booking (bundle esbuild). */

const store = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => void store.clear(),
  key: () => null,
  length: 0,
} as Storage;

const { bookingRepository, SlotUnavailableError, NotFoundError } = await import(
  "../src/lib/booking-repository"
);
const { LocalBookingRepository } = await import("../src/lib/local-repository");
const { format } = await import("date-fns");

let failures = 0;
function check(label: string, ok: boolean, detail?: unknown) {
  if (ok) {
    console.log("OK ", label);
  } else {
    failures += 1;
    console.error("ÉCHEC", label, detail ?? "");
  }
}

function nextOpenDates(count: number): string[] {
  const dates: string[] = [];
  const cursor = new Date();
  while (dates.length < count) {
    cursor.setDate(cursor.getDate() + 1);
    if (cursor.getDay() !== 0) dates.push(format(cursor, "yyyy-MM-dd"));
  }
  return dates;
}

function nextSunday(): string {
  const cursor = new Date();
  do {
    cursor.setDate(cursor.getDate() + 1);
  } while (cursor.getDay() !== 0);
  return format(cursor, "yyyy-MM-dd");
}

const [d0, d1] = nextOpenDates(2);

// 1. Horaires
const hours = await bookingRepository.getBusinessHours();
check("créneaux de 30 minutes", hours.slotDurationMinutes === 30);
check("6 jours ouverts", hours.days.length === 6);
check(
  "samedi dernier départ 15:00",
  hours.days.find((d) => d.weekday === 6)?.lastSlotStart === "15:00",
);

// 2. Seed
const all = await bookingRepository.listBookings();
const byStatus = (s: string) => all.filter((b) => b.status === s).length;
check("seed : 7 réservations", all.length === 7, all.length);
check("seed : 4 confirmées", byStatus("confirmed") === 4);
check("seed : 2 en attente", byStatus("pending") === 2);
check("seed : 1 refusée avec motif", byStatus("refused") === 1 && all.some((b) => b.refusalReason));
const blocked = await bookingRepository.listBlockedSlots();
check("seed : 2 créneaux bloqués", blocked.length === 2, blocked.length);

// 3. Créneaux disponibles de d0 : 10:00 réservé, 14:00 réservé, 12:00 bloqué
const slots0 = await bookingRepository.getAvailableSlots(d0);
const gridLen = new Date(`${d0}T00:00:00`).getDay() === 6 ? 11 : 15;
check("d0 : créneaux pris retirés", slots0.length === gridLen - 3, slots0);
check("d0 : 10:00 retiré (réservé)", !slots0.includes("10:00"));
check("d0 : 12:00 retiré (bloqué)", !slots0.includes("12:00"));
check("d0 : 11:00 disponible", slots0.includes("11:00"));
check("dimanche : aucun créneau", (await bookingRepository.getAvailableSlots(nextSunday())).length === 0);

// 4. Création puis conflit
const created = await bookingRepository.createBooking({
  date: d0,
  startTime: "13:00",
  customerName: "Test Client",
  customerPhone: "079 000 00 00",
  customerEmail: "test@example.com",
  serviceType: "pneus",
});
check("création : statut pending", created.status === "pending");
check(
  "création : créneau retiré des disponibilités",
  !(await bookingRepository.getAvailableSlots(d0)).includes("13:00"),
);
const conflict = await bookingRepository
  .createBooking({ ...created, startTime: "13:00" })
  .then(() => null)
  .catch((e: unknown) => e);
check("doublon rejeté (SlotUnavailableError)", conflict instanceof SlotUnavailableError);
const past = await bookingRepository
  .createBooking({ ...created, date: "2020-01-06", startTime: "10:00" })
  .then(() => null)
  .catch((e: unknown) => e);
check("date passée rejetée", past instanceof SlotUnavailableError);

// 5. Changement de statut
const confirmed = await bookingRepository.updateBookingStatus(created.id, "confirmed");
check("passage en confirmed", confirmed.status === "confirmed");
const refused = await bookingRepository.updateBookingStatus(created.id, "refused", "Test motif");
check("motif de refus enregistré", refused.refusalReason === "Test motif");
const missing = await bookingRepository
  .updateBookingStatus("id-inexistant", "confirmed")
  .then(() => null)
  .catch((e: unknown) => e);
check("id inconnu : NotFoundError", missing instanceof NotFoundError);

// 6. Blocage et déblocage
const newBlock = await bookingRepository.blockSlot(d1, "12:00", "Test");
const dupBlock = await bookingRepository
  .blockSlot(d1, "12:00")
  .then(() => null)
  .catch((e: unknown) => e);
check("double blocage rejeté", dupBlock instanceof SlotUnavailableError);
check(
  "créneau bloqué retiré des disponibilités",
  !(await bookingRepository.getAvailableSlots(d1)).includes("12:00"),
);
await bookingRepository.unblockSlot(newBlock.id);
check(
  "déblocage : créneau de nouveau disponible",
  (await bookingRepository.getAvailableSlots(d1)).includes("12:00"),
);

// 7. Abonnements locaux et synchro inter-instances (BroadcastChannel)
const secondInstance = new LocalBookingRepository();
const localEvents: string[] = [];
const remoteEvents: string[] = [];
const unsubLocal = bookingRepository.subscribe((c) => localEvents.push(`${c.entity}:${c.action}`));
secondInstance.subscribe((c) => remoteEvents.push(`${c.entity}:${c.action}`));

await bookingRepository.blockSlot(d1, "14:00", "Sync test");
await new Promise((r) => setTimeout(r, 100));
check("subscriber local prévenu", localEvents.includes("blockedSlot:created"), localEvents);
check(
  "seconde instance prévenue via BroadcastChannel",
  remoteEvents.includes("blockedSlot:created"),
  remoteEvents,
);
unsubLocal();
const before = localEvents.length;
await bookingRepository.blockSlot(d1, "12:00", "Après désabonnement");
await new Promise((r) => setTimeout(r, 100));
check("désabonnement effectif", localEvents.length === before);

console.log(failures === 0 ? "\nTOUT EST VERT" : `\n${failures} ÉCHEC(S)`);
process.exit(failures === 0 ? 0 : 1);
