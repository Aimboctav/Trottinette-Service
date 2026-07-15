/**
 * Génère les logos SVG de Trottinette Service puis exporte les PNG de contrôle.
 * Usage : node scripts/brand-build.mjs
 *
 * Couleurs prélevées sur le flyer officiel (src/assets/brand/sources/flyer-original.png) :
 * orange vif #F95B04 (texte SERVICE, potence, deck), orange profond #C64A02
 * (ombres des coups de pinceau), blanc cassé #EAE8E6 (TROTTINETTE, contours),
 * noir #0B0B0B (carrosserie), fond #0D0D0D (aligné sur la charte du site).
 *
 * Simplifications assumées par rapport au flyer :
 * - La texture granuleuse des coups de pinceau est réduite à des formes pleines
 *   effilées avec deux stries plus sombres : le grain fin disparaîtrait de toute
 *   façon sous 64 px et alourdirait le fichier.
 * - Les reflets et dégradés de la carrosserie sont ramenés à des aplats,
 *   les contours fins du flyer sont conservés via des halos de trait.
 * - logo-icon-mini : silhouette réduite à 5 formes pleines, aucun trait fin,
 *   pour rester net entre 16 et 32 px.
 *
 * Ajustements demandés par Octav le 9 juillet 2026 : les deux roues ont la même
 * taille, la potence penche vers la roue arrière, chaque version texte existe
 * en déclinaison fond clair (encres sombres), et l'icône mini reprend le badge
 * écusson TS du flyer (la silhouette 5 formes et la roue seule ont été
 * écartées).
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const BRAND = join(root, "src/assets/brand");
const EXPORTS = join(BRAND, "exports");

const ORANGE = "#F95B04";
const ORANGE_DEEP = "#C64A02";
const WHITE = "#EAE8E6";
const BLACK = "#0B0B0B";
const INK = "#141414"; // encre des déclinaisons fond clair
const BG = "#0D0D0D";

const FONT = `font-family="'Archivo Variable', Archivo, 'Arial Narrow', Impact, sans-serif" font-weight="900"`;
const SKEW = 0.1405; // tan(8°), compensation du skewX(-8) des textes

/* Roue à rayons avec liseré orange, centre (cx, 615), rayon 100.
   Les rayons restent blancs : ils vivent à l'intérieur de la jante noire. */
const wheel = (cx, line, fine) => `
  <g>
    <circle cx="${cx}" cy="615" r="100" fill="${BLACK}" stroke="${line}" stroke-width="${fine ? 6 : 8}"/>
    <circle cx="${cx}" cy="615" r="70" fill="none" stroke="${ORANGE}" stroke-width="${fine ? 10 : 13}"/>
    <circle cx="${cx}" cy="615" r="${fine ? 58 : 56}" fill="${BLACK}"/>
    <g stroke="${WHITE}" stroke-width="${fine ? 13 : 16}" stroke-linecap="round">
      <line x1="${cx}" y1="593" x2="${cx}" y2="563"/>
      <line x1="${cx + 21}" y1="608" x2="${cx + 49}" y2="599"/>
      <line x1="${cx + 13}" y1="632" x2="${cx + 30}" y2="657"/>
      <line x1="${cx - 13}" y1="632" x2="${cx - 30}" y2="657"/>
      <line x1="${cx - 21}" y1="608" x2="${cx - 49}" y2="599"/>
    </g>
    <circle cx="${cx}" cy="615" r="${fine ? 15 : 18}" fill="${ORANGE}"/>
    <circle cx="${cx}" cy="615" r="${fine ? 5 : 6}" fill="${BLACK}"/>
  </g>
`;

/* Trottinette vue de profil, boîte locale 0 0 960 830, sol vers y 715,
   coups de pinceau au sol entre y 720 et 812.
   fine=false (usage icône) : supprime câble, levier et stries fines, épaissit
   liserés et rayons ; ces détails deviennent du bruit sous 64 px.
   line : couleur des contours et halos, blanc cassé sur fond sombre,
   encre sombre pour les déclinaisons fond clair. */
const scooter = ({ ground = true, fine = true, line = WHITE } = {}) => `
  <!-- coups de pinceau au sol -->
  ${
    ground
      ? `<path fill="${ORANGE}" d="M 25 742 Q 240 718 520 728 T 940 745 Q 700 780 380 774 Q 145 768 25 742 Z"/>
  ${fine ? `<path fill="${ORANGE_DEEP}" opacity="0.85" d="M 180 748 L 700 752 L 688 761 L 200 757 Z"/>
  <path fill="${ORANGE_DEEP}" opacity="0.55" d="M 330 765 L 560 765 L 552 770 L 340 769 Z"/>` : ""}
  <path fill="${ORANGE}" opacity="0.92" d="M 150 795 Q 400 784 640 790 L 760 797 Q 500 812 280 806 Q 190 803 150 795 Z"/>`
      : ""
  }
  <!-- roue arrière, bras puis garde-boue -->
  ${wheel(770, line, fine)}
  <line x1="695" y1="606" x2="770" y2="615" stroke="${line}" stroke-width="28" stroke-linecap="round"/>
  <line x1="695" y1="606" x2="770" y2="615" stroke="${BLACK}" stroke-width="20" stroke-linecap="round"/>
  <path d="M 668 556 A 118 118 0 0 1 860 539" fill="none" stroke="${line}" stroke-width="7" stroke-linecap="round"/>
  <!-- deck : châssis noir puis lame orange façon pinceau -->
  <path fill="${BLACK}" stroke="${line}" stroke-width="4" d="M 300 585 L 700 594 L 700 616 L 300 607 Z"/>
  <path fill="${ORANGE}" d="M 250 593 Q 288 582 330 587 L 702 596 Q 716 612 706 640 L 332 630 Q 280 626 250 593 Z"/>
  ${fine ? `<path fill="${ORANGE_DEEP}" opacity="0.85" d="M 300 610 L 660 618 L 662 628 L 302 620 Z"/>` : ""}
  <!-- potence penchée vers la roue arrière : haut orange, collier de pliage
       noir, fourche vers le moyeu -->
  <line x1="310" y1="100" x2="276" y2="440" stroke="${line}" stroke-width="38" stroke-linecap="round"/>
  <line x1="310" y1="100" x2="276" y2="440" stroke="${ORANGE}" stroke-width="30" stroke-linecap="round"/>
  <line x1="276" y1="440" x2="262" y2="585" stroke="${line}" stroke-width="42" stroke-linecap="round"/>
  <line x1="276" y1="440" x2="262" y2="585" stroke="${BLACK}" stroke-width="34" stroke-linecap="round"/>
  <path d="M 268 592 Q 225 604 178 613" fill="none" stroke="${line}" stroke-width="24" stroke-linecap="round"/>
  <path d="M 268 592 Q 225 604 178 613" fill="none" stroke="${BLACK}" stroke-width="17" stroke-linecap="round"/>
  <!-- roue avant puis garde-boue -->
  ${wheel(175, line, fine)}
  <path d="M 59 561 A 128 128 0 0 1 291 561" fill="none" stroke="${BLACK}" stroke-width="24" stroke-linecap="round"/>
  <path d="M 52 556 A 140 140 0 0 1 302 556" fill="none" stroke="${line}" stroke-width="5" stroke-linecap="round"/>
  <!-- barre de guidon, poignées${fine ? ", levier de frein et câble" : ""} -->
  <line x1="223" y1="95" x2="368" y2="85" stroke="${line}" stroke-width="30" stroke-linecap="round"/>
  <line x1="223" y1="95" x2="368" y2="85" stroke="${ORANGE}" stroke-width="22" stroke-linecap="round"/>
  <line x1="223" y1="95" x2="260" y2="93" stroke="${BLACK}" stroke-width="24" stroke-linecap="round"/>
  <line x1="356" y1="86" x2="372" y2="84" stroke="${BLACK}" stroke-width="26" stroke-linecap="round"/>
  ${fine ? `<line x1="268" y1="105" x2="238" y2="130" stroke="${BLACK}" stroke-width="9" stroke-linecap="round"/>
  <path d="M 240 132 C 222 195 240 258 290 298" fill="none" stroke="${line}" stroke-width="5" opacity="0.9"/>` : ""}
`;

/* Bloc texte justifié comme sur le flyer : les trois lignes partagent la même
   largeur width via textLength (ajustement d'interlettrage seul, glyphes
   intacts), ce qui garantit aussi qu'aucune police de repli ne déborde du
   viewBox. x est le bord visuel voulu, corrigé de tan(8°) x y pour le skew.
   ink : couleur des textes non orange (blanc cassé ou encre sombre). */
const textBlock = ({ anchor, xBase, width, yTitle, fsTitle, ySub, fsSub, yRule, xRule, yTag, fsTag, ink }) => `
  <g transform="skewX(-8)" ${FONT} style="font-stretch:82%">
    <text x="${xBase + SKEW * yTitle}" y="${yTitle}" font-size="${fsTitle}" fill="${ink}" text-anchor="${anchor}" textLength="${width}">TROTTINETTE</text>
    <text x="${xBase + SKEW * ySub}" y="${ySub}" font-size="${fsSub}" fill="${ORANGE}" text-anchor="${anchor}" textLength="${width}">SERVICE</text>
    <rect x="${xRule + SKEW * yRule}" y="${yRule}" width="${width}" height="5" fill="${ink}" opacity="0.75"/>
    <text x="${xBase + SKEW * yTag}" y="${yTag}" font-size="${fsTag}" fill="${ink}" text-anchor="${anchor}" textLength="${width}">ATELIER <tspan fill="${ORANGE}">•</tspan> RÉPARATION <tspan fill="${ORANGE}">•</tspan> ENTRETIEN</text>
  </g>
`;

const makeFull = ({ line, ink, note }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1250">
  <!-- Trottinette Service, logo complet vertical. ${note}
       Couleurs prélevées sur le flyer officiel. La texture granuleuse des coups
       de pinceau est simplifiée en formes pleines effilées avec stries sombres.
       Les textes utilisent Archivo Variable (chargée par le site) avec un
       oblique synthétique skewX(-8) fidèle à l'italique du flyer. -->
  <path d="M 100 380 A 390 390 0 0 1 880 400" fill="none" stroke="${ORANGE}" stroke-width="7" stroke-linecap="round" opacity="0.9"/>
  <path fill="${ORANGE}" d="M 60 330 Q 300 298 620 308 L 930 324 Q 640 346 340 342 Q 160 338 60 330 Z" opacity="0.95"/>
  <g transform="translate(10 30) scale(0.98)">${scooter({ line })}</g>
  ${textBlock({ anchor: "middle", xBase: 500, width: 600, yTitle: 990, fsTitle: 110, ySub: 1118, fsSub: 168, yRule: 1140, xRule: 200, yTag: 1205, fsTag: 37, ink })}
</svg>
`;

const makeHorizontal = ({ line, ink, note }) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1800 640">
  <!-- Trottinette Service, logo horizontal pour le header. ${note}
       Mêmes conventions que logo-full.svg : couleurs du flyer, coups de pinceau
       simplifiés en aplats effilés, textes en Archivo Variable avec skewX(-8). -->
  <path d="M 640 360 A 500 500 0 0 1 1580 385" fill="none" stroke="${ORANGE}" stroke-width="6" stroke-linecap="round" opacity="0.9"/>
  <path fill="${ORANGE}" d="M 640 145 Q 900 120 1300 130 L 1750 145 Q 1350 172 1000 168 Q 770 163 640 145 Z" opacity="0.95"/>
  <g transform="translate(20 70) scale(0.62)">${scooter({ line })}</g>
  ${textBlock({ anchor: "start", xBase: 680, width: 780, yTitle: 300, fsTitle: 143, ySub: 472, fsSub: 215, yRule: 494, xRule: 680, yTag: 565, fsTag: 48, ink })}
</svg>
`;

const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <!-- Trottinette Service, icône carrée : la trottinette seule sur fond sombre.
       Simplifié par rapport au logo complet : câble et levier de frein retirés,
       stries des coups de pinceau supprimées, liserés orange, rayons et moyeux
       épaissis. Ces détails fins devenaient du bruit sous 64 px. -->
  <rect width="512" height="512" rx="100" fill="${BG}"/>
  <g transform="translate(32 55) scale(0.467)">${scooter({ fine: false })}</g>
</svg>
`;

const svgIconMini = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <!-- Trottinette Service, icône mini pour 16 à 32 px : le badge écusson TS du
       flyer, concept retenu par Octav. Simplifications pour les petites
       tailles : écusson plein blanc avec monogramme en creux au lieu du style
       filaire du flyer (les contours fins deviennent gris et baveux sous
       32 px), texte courbe "Trottinette Service" supprimé (illisible sous
       64 px), entrelacs du S et du T suggéré par un filet blanc à la
       traversée de la potence du T. -->
  <rect width="512" height="512" rx="100" fill="${BG}"/>
  <!-- écusson en contour blanc, comme sur le flyer -->
  <path fill="${BG}" stroke="${WHITE}" stroke-width="30" stroke-linejoin="miter" d="M 140 84 L 372 84 L 414 128 L 414 310 L 256 434 L 98 310 L 98 128 Z"/>
  <!-- S angulaire en blanc : barre haute à gauche, crochet à droite de la
       potence, diagonale, barre basse -->
  <path fill="${WHITE}" d="M 148 200 L 258 200 L 258 242 L 148 242 Z"/>
  <path fill="${WHITE}" d="M 322 200 L 364 200 L 364 254 L 322 236 Z"/>
  <path fill="${WHITE}" d="M 176 206 L 318 308 L 290 340 L 148 238 Z"/>
  <path fill="${WHITE}" d="M 166 300 L 320 300 L 320 342 L 166 342 Z"/>
  <!-- T : traverse blanche, canal sombre puis potence blanche par-dessus le S,
       l'entrelacs du badge en version simplifiée -->
  <path fill="${WHITE}" d="M 148 130 L 364 130 L 364 174 L 148 174 Z"/>
  <path fill="${BG}" d="M 252 174 L 332 174 L 332 300 L 252 316 Z"/>
  <path fill="${WHITE}" d="M 266 174 L 318 174 L 318 288 L 266 306 Z"/>
</svg>
`;

mkdirSync(EXPORTS, { recursive: true });

const files = {
  "logo-full.svg": makeFull({ line: WHITE, ink: WHITE, note: "Conçu pour fond sombre." }),
  "logo-full-light.svg": makeFull({ line: INK, ink: INK, note: "Déclinaison pour fond clair." }),
  "logo-horizontal.svg": makeHorizontal({ line: WHITE, ink: WHITE, note: "Conçu pour fond sombre." }),
  "logo-horizontal-light.svg": makeHorizontal({ line: INK, ink: INK, note: "Déclinaison pour fond clair." }),
  "logo-icon.svg": svgIcon,
  "logo-icon-mini.svg": svgIconMini,
};

for (const [name, content] of Object.entries(files)) {
  writeFileSync(join(BRAND, name), content, "utf8");
  console.log("écrit", name);
}

/* Exports PNG de contrôle : 32 et 64 px (boîte englobante), plus un zoom x8
   au plus proche voisin du rendu 32 px pour juger la netteté pixel par pixel,
   et un rendu 400 px pour vérifier les formes. */
for (const name of Object.keys(files)) {
  const base = name.replace(".svg", "");
  const svgPath = join(BRAND, name);
  for (const size of [32, 64, 400]) {
    const png = join(EXPORTS, `${base}-${size}.png`);
    await sharp(svgPath, { density: 300 })
      .resize(size, size, { fit: "inside" })
      .png()
      .toFile(png);
  }
  await sharp(join(EXPORTS, `${base}-32.png`))
    .resize({ width: 256, kernel: "nearest" })
    .png()
    .toFile(join(EXPORTS, `${base}-32-zoom.png`));
  console.log("exporté", base, "en 32, 64, 400 px et zoom x8");
}
