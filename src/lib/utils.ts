import { format } from "date-fns";
import { fr } from "date-fns/locale";

/** Concatène des classes CSS en ignorant les valeurs falsy. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Formate une date en français, ex. "mercredi 9 juillet 2026". */
export function formatDateFr(date: Date | string, pattern = "EEEE d MMMM yyyy"): string {
  const value = typeof date === "string" ? new Date(date) : date;
  return format(value, pattern, { locale: fr });
}

/** Met la première lettre en majuscule ("lundi 13" devient "Lundi 13"). */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "14:30" vers 870 minutes. */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** 870 minutes vers "14:30". */
export function minutesToTime(minutes: number): string {
  const h = String(Math.floor(minutes / 60)).padStart(2, "0");
  const m = String(minutes % 60).padStart(2, "0");
  return `${h}:${m}`;
}

/** Remonte en haut de page ; instantané lors d'un changement de route,
    animé quand on clique un lien vers la page déjà affichée. */
export function scrollToTop(behavior: ScrollBehavior = "smooth"): void {
  window.scrollTo({ top: 0, behavior });
}

/** Lien WhatsApp depuis un numéro suisse saisi librement. */
export function whatsappUrlFor(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const intl = digits.startsWith("0041")
    ? digits.slice(2)
    : digits.startsWith("41")
      ? digits
      : digits.startsWith("0")
        ? `41${digits.slice(1)}`
        : digits;
  return `https://wa.me/${intl}`;
}
