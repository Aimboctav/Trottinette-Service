import { useLocation } from "react-router";
import { MessageCircle } from "lucide-react";
import { WHATSAPP_PREFILL_URL } from "../../lib/constants";

/** Bouton WhatsApp flottant, masqué sur /reserver pour ne pas gêner le
    parcours de réservation (l'espace /admin a son propre layout). */
export function FloatingWhatsApp() {
  const { pathname } = useLocation();
  if (pathname.startsWith("/reserver")) return null;

  return (
    <a
      href={WHATSAPP_PREFILL_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Écrire à l'atelier sur WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#1DA851] text-white shadow-xl shadow-black/25 transition-transform duration-200 hover:scale-105"
    >
      <MessageCircle className="h-6 w-6" aria-hidden="true" />
    </a>
  );
}
