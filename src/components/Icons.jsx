function Svg({ size = 22, strokeWidth = 2, children, className = "", ...rest }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const XIcon = (p) => (
  <Svg {...p}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></Svg>
);
export const SearchIcon = (p) => (
  <Svg {...p}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></Svg>
);
export const ChevronRightIcon = (p) => (<Svg {...p}><path d="m9 18 6-6-6-6" /></Svg>);
export const ChevronDownIcon = (p) => (<Svg {...p}><path d="m6 9 6 6 6-6" /></Svg>);
export const ArrowLeftIcon = (p) => (
  <Svg {...p}><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></Svg>
);
export const FilterIcon = (p) => (
  <Svg {...p}>
    <line x1="21" x2="14" y1="4" y2="4" /><line x1="10" x2="3" y1="4" y2="4" />
    <line x1="21" x2="12" y1="12" y2="12" /><line x1="8" x2="3" y1="12" y2="12" />
    <line x1="21" x2="16" y1="20" y2="20" /><line x1="12" x2="3" y1="20" y2="20" />
    <line x1="14" x2="14" y1="2" y2="6" /><line x1="8" x2="8" y1="10" y2="14" />
    <line x1="16" x2="16" y1="18" y2="22" />
  </Svg>
);
export const LeafIcon = (p) => (
  <Svg {...p}>
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
  </Svg>
);
export const SproutIcon = (p) => (
  <Svg {...p}>
    <path d="M7 20h10" />
    <path d="M10 20c5.5-2.5.8-6.4 3-10" />
    <path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" />
    <path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
  </Svg>
);
export const FlameIcon = (p) => (
  <Svg {...p}>
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </Svg>
);
export const WheatIcon = (p) => (
  <Svg {...p}>
    <path d="M2 22 16 8" />
    <path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z" />
    <path d="M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z" />
    <path d="M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z" />
    <path d="M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z" />
    <path d="M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z" />
    <path d="M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z" />
    <path d="M19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z" />
  </Svg>
);
export const MilkIcon = (p) => (
  <Svg {...p}>
    <path d="M8 2h8" />
    <path d="M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2" />
    <path d="M7 15a6.472 6.472 0 0 1 5 0 6.47 6.47 0 0 0 5 0" />
  </Svg>
);
export const NutIcon = (p) => (
  <Svg {...p}>
    <path d="M10.165 6.598C9.954 7.478 9.64 8.36 9 9c-.64.64-1.521.954-2.402 1.165A6 6 0 0 0 8 22c7.732 0 14-6.268 14-14a6 6 0 0 0-11.835-1.402Z" />
    <path d="M5.341 10.62a4 4 0 1 0 5.279-5.28" />
  </Svg>
);
export const EggIcon = (p) => (
  <Svg {...p}>
    <path d="M12 22c6.23-.05 7.87-5.57 7.5-10-.36-4.34-3.95-9.96-7.5-10-3.55.04-7.14 5.66-7.5 10-.37 4.43 1.27 9.95 7.5 10z" />
  </Svg>
);
export const DropletIcon = (p) => (
  <Svg {...p}>
    <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
  </Svg>
);
export const CoffeeIcon = (p) => (
  <Svg {...p}>
    <path d="M10 2v2" /><path d="M14 2v2" /><path d="M6 2v2" />
    <path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" />
  </Svg>
);
export const HeartIcon = (p) => (
  <Svg {...p}>
    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
  </Svg>
);
export const ShareIcon = (p) => (
  <Svg {...p}>
    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
    <polyline points="16 6 12 2 8 6" />
    <line x1="12" x2="12" y1="2" y2="15" />
  </Svg>
);
export const ClockIcon = (p) => (
  <Svg {...p}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></Svg>
);
export const CheckIcon = (p) => (<Svg {...p}><path d="M20 6 9 17l-5-5" /></Svg>);
export const PlusIcon = (p) => (<Svg {...p}><path d="M5 12h14" /><path d="M12 5v14" /></Svg>);
// The quantity stepper in the dish sheet (SPEC §3) needs the other half of
// the pair; "−" as a glyph would be a hyphen in some fonts and an em dash in
// others, so it is drawn like every other icon in the set.
export const MinusIcon = (p) => (<Svg {...p}><path d="M5 12h14" /></Svg>);
export const BagIcon = (p) => (
  <Svg {...p}>
    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
    <path d="M3 6h18" />
    <path d="M16 10a4 4 0 0 1-8 0" />
  </Svg>
);
export const StarIcon = (p) => (
  <Svg {...p}>
    <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.726 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.49 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
  </Svg>
);
export const MapPinIcon = (p) => (
  <Svg {...p}>
    <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
    <circle cx="12" cy="10" r="3" />
  </Svg>
);
export const BeefIcon = (p) => (
  <Svg {...p}>
    <circle cx="12.5" cy="8.5" r="2.5" />
    <path d="M12.5 2a6.5 6.5 0 0 0-6.22 4.6c-1.1 3.13-.78 3.9-3.18 6.08A3 3 0 0 0 5 18c4 0 8.4-1.8 11.4-4.3a6.5 6.5 0 0 0 .8-9.4A6.5 6.5 0 0 0 12.5 2Z" />
    <path d="m18.5 6 2.19 4.5a6.48 6.48 0 0 1 .31 2 6.49 6.49 0 0 1-2.6 5.2C15.4 20.2 11 22 7 22a3 3 0 0 1-2.68-1.66L2.4 16.5" />
  </Svg>
);
export const HalalIcon = (p) => (
  <Svg {...p}>
    <path d="M20 13.5A7.5 7.5 0 1 1 10.5 4 6 6 0 0 0 20 13.5Z" />
    <path d="m18.7 3 .85 1.7 1.9.27-1.37 1.32.32 1.88-1.7-.9-1.7.9.32-1.88L15.92 4.97l1.9-.27Z" />
  </Svg>
);

/* ---- Real-food benefit icons ---- */
export const BoltIcon = (p) => (
  <Svg {...p}><path d="M13 2 4.5 13.5a.7.7 0 0 0 .56 1.12H11l-1 7.38 8.5-11.5a.7.7 0 0 0-.56-1.12H12Z" /></Svg>
);
export const ShieldIcon = (p) => (
  <Svg {...p}>
    <path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 7.9 7.5 9.5 4.3-1.6 7.5-4.9 7.5-9.5v-6Z" />
    <path d="m9 12 2 2 4-4" />
  </Svg>
);
export const SparkleIcon = (p) => (
  <Svg {...p}>
    <path d="M12 3c.5 3.8 1.7 5 5.5 5.5-3.8.5-5 1.7-5.5 5.5-.5-3.8-1.7-5-5.5-5.5C10.3 8 11.5 6.8 12 3Z" />
    <path d="M18.5 14c.3 1.9.9 2.5 2.8 2.8-1.9.3-2.5.9-2.8 2.8-.3-1.9-.9-2.5-2.8-2.8 1.9-.3 2.5-.9 2.8-2.8Z" />
  </Svg>
);
export const WavesIcon = (p) => (
  <Svg {...p}>
    <path d="M2 7c1.5 0 1.5 1.5 3 1.5S8.5 7 10 7s1.5 1.5 3 1.5S16.5 7 18 7s1.5 1.5 3 1.5" />
    <path d="M2 12c1.5 0 1.5 1.5 3 1.5S8.5 12 10 12s1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5" />
    <path d="M2 17c1.5 0 1.5 1.5 3 1.5S8.5 17 10 17s1.5 1.5 3 1.5 1.5-1.5 3-1.5 1.5 1.5 3 1.5" />
  </Svg>
);
export const BoneIcon = (p) => (
  <Svg {...p}>
    <path d="M17 10c1.5 0 3-1 3-3a2.5 2.5 0 0 0-4.6-1.4A2.5 2.5 0 0 0 11 7c0 .7.3 1.3.7 1.8L8.8 11.7C8.3 11.3 7.7 11 7 11a2.5 2.5 0 0 0-2.4 3.4A2.5 2.5 0 0 0 7 19c2 0 3-1.5 3-3 0-.7-.3-1.3-.7-1.8l2.9-2.9c.5.4 1.1.7 1.8.7Z" />
  </Svg>
);

/* Chat apps the order can be sent to. */
export const LineIcon = (p) => (
  <Svg {...p}>
    <path d="M12 3.5c5 0 9 3.1 9 7 0 4.3-5.2 7.6-9 10v-3c-5 0-9-3.1-9-7s4-7 9-7Z" />
    <path d="M7 9v3.2h1.8M11 9v3.2M13.3 12.2V9l2.4 3.2V9" strokeWidth="1.6" />
  </Svg>
);
/* A speech bubble with a handset, so guests recognise it. */
export const WhatsAppIcon = (p) => (
  <Svg {...p}>
    <path d="M3 21l1.7-5A9 9 0 1 1 8 19.4Z" />
    <path d="M9 8.2c-.6 3.4 3.4 7.4 6.8 6.8.6-.1.9-1 .6-1.5l-1.5-1-1.2.9a5 5 0 0 1-2.1-2.1l.9-1.2-1-1.5c-.5-.3-2.4-.9-2.5-.4Z" />
  </Svg>
);
