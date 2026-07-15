export const PHONE_DISPLAY = "077 527 90 71";
export const PHONE_TEL = "+41775279071";
export const WHATSAPP_URL = "https://wa.me/41775279071";

/** Lien WhatsApp avec message pré-rempli pour les questions courantes. */
export const WHATSAPP_PREFILL_URL = `${WHATSAPP_URL}?text=${encodeURIComponent(
  "Bonjour, j'ai une question concernant ma trottinette",
)}`;

/** Lien avis Google : placeholder, à remplacer par le lien court de la fiche. */
export const GOOGLE_REVIEW_URL = "https://search.google.com/local/writereview";

/** Adresse de l'atelier : PLACEHOLDER, à confirmer avec le client. */
export const ADDRESS_LINE = "Genève, adresse exacte à confirmer";

/** Carte OpenStreetMap centrée sur Genève : à recadrer sur l'adresse réelle. */
export const OSM_EMBED_URL =
  "https://www.openstreetmap.org/export/embed.html?bbox=6.13,46.195,6.17,46.215&layer=mapnik&marker=46.2044,6.1432";

export const HORAIRES = [
  { jours: "Lundi à vendredi", heures: "10h00 à 18h30" },
  { jours: "Samedi", heures: "10h00 à 16h00" },
] as const;
