// Page temporaire de validation des logos vectorisés. À supprimer après validation.
// Les SVG sont injectés inline pour être rendus avec la vraie Archivo Variable,
// comme ils le seront une fois intégrés au site.
import { cn } from "../lib/utils";
import logoFull from "../assets/brand/logo-full.svg?raw";
import logoFullLight from "../assets/brand/logo-full-light.svg?raw";
import logoHorizontal from "../assets/brand/logo-horizontal.svg?raw";
import logoHorizontalLight from "../assets/brand/logo-horizontal-light.svg?raw";
import logoIcon from "../assets/brand/logo-icon.svg?raw";
import logoIconMini from "../assets/brand/logo-icon-mini.svg?raw";
import logoOriginal from "../assets/brand/sources/logo-original.jpg";
import flyerOriginal from "../assets/brand/sources/flyer-original.png";

const exportUrls = import.meta.glob("../assets/brand/exports/*.png", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

const SIZES = [16, 32, 64, 200, 400];

const VERSIONS = [
  { name: "logo-full.svg", src: logoFull, note: "Version complète verticale, conçue pour fond sombre" },
  { name: "logo-full-light.svg", src: logoFullLight, note: "Déclinaison fond clair (encres sombres)" },
  { name: "logo-horizontal.svg", src: logoHorizontal, note: "Header : trottinette à gauche, textes à droite, fond sombre" },
  { name: "logo-horizontal-light.svg", src: logoHorizontalLight, note: "Déclinaison fond clair du logo horizontal" },
  { name: "logo-icon.svg", src: logoIcon, note: "Icône carrée : favicon et emails" },
  { name: "logo-icon-mini.svg", src: logoIconMini, note: "Ultra simplifiée, pensée pour 16 à 32 px" },
];

function SizeRow({ svg, dark }: { svg: string; dark: boolean }) {
  return (
    <div
      className={cn(
        "rounded-2xl p-6",
        dark ? "bg-dark" : "border border-dark/10 bg-white",
      )}
    >
      <p
        className={cn(
          "mb-4 text-xs font-semibold uppercase tracking-wider",
          dark ? "text-white/50" : "text-dark/50",
        )}
      >
        {dark ? "Fond noir" : "Fond clair"}
      </p>
      <div className="flex flex-wrap items-end gap-8 overflow-x-auto">
        {SIZES.map((size) => (
          <figure key={size} className="shrink-0">
            <div
              style={{ width: size }}
              className="[&_svg]:h-auto [&_svg]:w-full"
              dangerouslySetInnerHTML={{ __html: svg }}
            />
            <figcaption
              className={cn(
                "mt-2 text-xs",
                dark ? "text-white/60" : "text-dark/60",
              )}
            >
              {size} px
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export default function BrandPreview() {
  const exportEntries = Object.entries(exportUrls)
    .map(([path, url]) => ({ name: path.split("/").pop() ?? path, url }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="heading-display text-3xl md:text-4xl">
        Brand preview <span className="text-primary">(temporaire)</span>
      </h1>
      <p className="mt-4 max-w-2xl text-dark/60">
        Validation des 4 logos vectorisés : chaque version est affichée sur fond
        noir et sur fond clair, aux tailles 16, 32, 64, 200 et 400 px. En bas de
        page : les originaux pour comparaison et les exports PNG de contrôle.
      </p>

      {VERSIONS.map((version) => (
        <div key={version.name} className="mt-12">
          <h2 className="heading-display text-xl">{version.name}</h2>
          <p className="mt-1 text-sm text-dark/60">{version.note}</p>
          <div className="mt-4 grid gap-4">
            <SizeRow svg={version.src} dark />
            <SizeRow svg={version.src} dark={false} />
          </div>
        </div>
      ))}

      <div className="mt-16">
        <h2 className="heading-display text-xl">Originaux pour comparaison</h2>
        <div className="mt-4 flex flex-wrap items-start gap-6">
          <figure>
            <img
              src={logoOriginal}
              alt="Logo original"
              className="w-72 rounded-2xl border border-dark/10"
            />
            <figcaption className="mt-2 text-xs text-dark/60">
              logo-original.jpg (143 px, agrandi)
            </figcaption>
          </figure>
          <figure>
            <img
              src={flyerOriginal}
              alt="Flyer original"
              className="w-96 rounded-2xl border border-dark/10"
            />
            <figcaption className="mt-2 text-xs text-dark/60">
              flyer-original.png
            </figcaption>
          </figure>
        </div>
      </div>

      <div className="mt-16">
        <h2 className="heading-display text-xl">Exports PNG de contrôle</h2>
        <p className="mt-1 text-sm text-dark/60">
          Rendus sharp en 32, 64 et 400 px, plus zooms x8 du 32 px (pixel par
          pixel) et le 16 px du mini. Affichés sur gris moyen pour juger les
          deux familles de fonds.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-4 rounded-2xl bg-[#4a4a4a] p-6 sm:grid-cols-3 lg:grid-cols-4">
          {exportEntries.map((entry) => (
            <figure key={entry.name} className="flex flex-col items-center gap-2">
              <img
                src={entry.url}
                alt=""
                className="max-h-48 w-auto max-w-full"
                style={{ imageRendering: entry.name.includes("zoom") ? "pixelated" : "auto" }}
              />
              <figcaption className="break-all text-center text-xs text-white/70">
                {entry.name}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
