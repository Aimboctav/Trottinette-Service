/* Trottinette stylisée maison, dérivée du dessin de la marque :
   carrosserie sombre à contours clairs, accents orange, coups de pinceau.
   Les rayons tournent au survol du wrapper (classe group). */

function Wheel({ cx }: { cx: number }) {
  return (
    <g>
      <circle cx={cx} cy={615} r={100} strokeWidth={6} className="fill-dark stroke-light" />
      <circle cx={cx} cy={615} r={70} strokeWidth={10} className="fill-none stroke-primary" />
      <circle cx={cx} cy={615} r={58} className="fill-dark" />
      <g className="origin-center [transform-box:fill-box] transition-transform duration-700 ease-out group-hover:rotate-45">
        <g strokeWidth={13} strokeLinecap="round" className="stroke-light">
          <line x1={cx} y1={593} x2={cx} y2={563} />
          <line x1={cx + 21} y1={608} x2={cx + 49} y2={599} />
          <line x1={cx + 13} y1={632} x2={cx + 30} y2={657} />
          <line x1={cx - 13} y1={632} x2={cx - 30} y2={657} />
          <line x1={cx - 21} y1={608} x2={cx - 49} y2={599} />
        </g>
      </g>
      <circle cx={cx} cy={615} r={15} className="fill-primary" />
      <circle cx={cx} cy={615} r={5} className="fill-dark" />
    </g>
  );
}

export function ScooterIllustration() {
  return (
    <div className="group mx-auto w-full max-w-sm lg:max-w-lg">
      <svg viewBox="0 0 960 830" role="img" aria-label="Trottinette électrique stylisée">
        <path
          d="M 100 380 A 390 390 0 0 1 880 400"
          strokeWidth={7}
          strokeLinecap="round"
          opacity={0.9}
          className="fill-none stroke-primary"
        />
        <path className="fill-primary" opacity={0.95} d="M 60 330 Q 300 298 620 308 L 930 324 Q 640 346 340 342 Q 160 338 60 330 Z" />
        <path className="fill-primary" d="M 25 742 Q 240 718 520 728 T 940 745 Q 700 780 380 774 Q 145 768 25 742 Z" />
        <path className="fill-primary-hover" opacity={0.85} d="M 180 748 L 700 752 L 688 761 L 200 757 Z" />
        <path className="fill-primary" opacity={0.92} d="M 150 795 Q 400 784 640 790 L 760 797 Q 500 812 280 806 Q 190 803 150 795 Z" />
        <Wheel cx={770} />
        <line x1={695} y1={606} x2={770} y2={615} strokeWidth={28} strokeLinecap="round" className="stroke-light" />
        <line x1={695} y1={606} x2={770} y2={615} strokeWidth={20} strokeLinecap="round" className="stroke-dark" />
        <path d="M 668 556 A 118 118 0 0 1 860 539" strokeWidth={7} strokeLinecap="round" className="fill-none stroke-light" />
        <path strokeWidth={4} className="fill-dark stroke-light" d="M 300 585 L 700 594 L 700 616 L 300 607 Z" />
        <path className="fill-primary" d="M 250 593 Q 288 582 330 587 L 702 596 Q 716 612 706 640 L 332 630 Q 280 626 250 593 Z" />
        <path className="fill-primary-hover" opacity={0.85} d="M 300 610 L 660 618 L 662 628 L 302 620 Z" />
        <line x1={310} y1={100} x2={276} y2={440} strokeWidth={38} strokeLinecap="round" className="stroke-light" />
        <line x1={310} y1={100} x2={276} y2={440} strokeWidth={30} strokeLinecap="round" className="stroke-primary" />
        <line x1={276} y1={440} x2={262} y2={585} strokeWidth={42} strokeLinecap="round" className="stroke-light" />
        <line x1={276} y1={440} x2={262} y2={585} strokeWidth={34} strokeLinecap="round" className="stroke-dark" />
        <path d="M 268 592 Q 225 604 178 613" strokeWidth={24} strokeLinecap="round" className="fill-none stroke-light" />
        <path d="M 268 592 Q 225 604 178 613" strokeWidth={17} strokeLinecap="round" className="fill-none stroke-dark" />
        <Wheel cx={175} />
        <path d="M 59 561 A 128 128 0 0 1 291 561" strokeWidth={24} strokeLinecap="round" className="fill-none stroke-dark" />
        <path d="M 52 556 A 140 140 0 0 1 302 556" strokeWidth={5} strokeLinecap="round" className="fill-none stroke-light" />
        <line x1={223} y1={95} x2={368} y2={85} strokeWidth={30} strokeLinecap="round" className="stroke-light" />
        <line x1={223} y1={95} x2={368} y2={85} strokeWidth={22} strokeLinecap="round" className="stroke-primary" />
        <line x1={223} y1={95} x2={260} y2={93} strokeWidth={24} strokeLinecap="round" className="stroke-dark" />
        <line x1={356} y1={86} x2={372} y2={84} strokeWidth={26} strokeLinecap="round" className="stroke-dark" />
        <line x1={268} y1={105} x2={238} y2={130} strokeWidth={9} strokeLinecap="round" className="stroke-dark" />
        <path d="M 240 132 C 222 195 240 258 290 298" strokeWidth={5} opacity={0.9} className="fill-none stroke-light" />
      </svg>
    </div>
  );
}
