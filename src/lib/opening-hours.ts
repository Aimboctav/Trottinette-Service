import { format } from "date-fns";
import { fr } from "date-fns/locale";

/** Fenêtres d'ouverture de l'atelier, alignées sur la couche de données. */
const WINDOWS: Record<number, { open: string; close: string }> = {
  1: { open: "10:00", close: "18:30" },
  2: { open: "10:00", close: "18:30" },
  3: { open: "10:00", close: "18:30" },
  4: { open: "10:00", close: "18:30" },
  5: { open: "10:00", close: "18:30" },
  6: { open: "10:00", close: "16:00" },
};

const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

const toDisplay = (time: string) => time.replace(":", "h");

/** Heure courante dans le fuseau de l'atelier, quel que soit le visiteur. */
function zurichNow(): Date {
  return new Date(
    new Date().toLocaleString("en-US", { timeZone: "Europe/Zurich" }),
  );
}

export interface OpeningStatus {
  open: boolean;
  label: string;
}

/** "Ouvert actuellement" ou "Fermé, réouvre lundi à 10h00". */
export function getOpeningStatus(now: Date = zurichNow()): OpeningStatus {
  const minutes = now.getHours() * 60 + now.getMinutes();
  const today = WINDOWS[now.getDay()];

  if (today && minutes >= toMinutes(today.open) && minutes < toMinutes(today.close)) {
    return { open: true, label: "Ouvert actuellement" };
  }

  for (let offset = 0; offset <= 7; offset += 1) {
    const candidate = new Date(now);
    candidate.setDate(candidate.getDate() + offset);
    const window = WINDOWS[candidate.getDay()];
    if (!window) continue;
    if (offset === 0 && minutes >= toMinutes(window.open)) continue;

    const when =
      offset === 0
        ? `à ${toDisplay(window.open)}`
        : offset === 1
          ? `demain à ${toDisplay(window.open)}`
          : `${format(candidate, "EEEE", { locale: fr })} à ${toDisplay(window.open)}`;
    return { open: false, label: `Fermé, réouvre ${when}` };
  }

  return { open: false, label: "Fermé" };
}
