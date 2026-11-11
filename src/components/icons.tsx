import type { SVGProps } from "react";

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

type IconProps = SVGProps<SVGSVGElement>;

export const IconGrid = (p: IconProps) => (
  <svg {...base} {...p}><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></svg>
);
export const IconUsers = (p: IconProps) => (
  <svg {...base} {...p}><circle cx="9" cy="8" r="3.2" /><path d="M3.5 20c.6-3.5 3-5.5 5.5-5.5s4.9 2 5.5 5.5" /><path d="M16 5.5a3 3 0 0 1 0 5.8M17.5 20c-.3-2-1-3.6-2-4.6" /></svg>
);
export const IconUser = (p: IconProps) => (
  <svg {...base} {...p}><circle cx="12" cy="8" r="3.6" /><path d="M5 20c.8-4 3.7-6 7-6s6.2 2 7 6" /></svg>
);
export const IconCalendar = (p: IconProps) => (
  <svg {...base} {...p}><rect x="3.5" y="5" width="17" height="16" rx="3" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /></svg>
);
export const IconChat = (p: IconProps) => (
  <svg {...base} {...p}><path d="M4 5h16v11H8l-4 4Z" /></svg>
);
export const IconCog = (p: IconProps) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></svg>
);
export const IconSearch = (p: IconProps) => (
  <svg {...base} {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></svg>
);
export const IconBell = (p: IconProps) => (
  <svg {...base} {...p}><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z" /><path d="M10 19a2 2 0 0 0 4 0" /></svg>
);
export const IconLogout = (p: IconProps) => (
  <svg {...base} {...p}><path d="M14 7V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-2" /><path d="M10 12h10m0 0-3-3m3 3-3 3" /></svg>
);
export const IconClock = (p: IconProps) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
);
export const IconVideo = (p: IconProps) => (
  <svg {...base} {...p}><rect x="3" y="6" width="13" height="12" rx="2.5" /><path d="m16 10 5-3v10l-5-3" /></svg>
);
export const IconActivity = (p: IconProps) => (
  <svg {...base} {...p}><path d="M3 12h4l2.5 7L14 4l2.5 8H21" /></svg>
);
export const IconSpark = (p: IconProps) => (
  <svg {...base} {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" /><circle cx="12" cy="12" r="2.5" /></svg>
);
export const IconChevron = (p: IconProps) => (
  <svg {...base} {...p} strokeWidth={2.2}><path d="m9 6 6 6-6 6" /></svg>
);
export const IconStetho = (p: IconProps) => (
  <svg {...base} {...p}><path d="M5 3v5a4 4 0 0 0 8 0V3M5 3H3.5M5 3h1.5M13 3h-1.5M13 3h1.5M9 12v3a5 5 0 0 0 10 0v-2" /><circle cx="19" cy="11" r="2" /></svg>
);
export const IconBack = (p: IconProps) => (
  <svg {...base} {...p} strokeWidth={2.2}><path d="m15 6-6 6 6 6" /></svg>
);
export const IconMic = (p: IconProps) => (
  <svg {...base} {...p}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
);
export const IconPill = (p: IconProps) => (
  <svg {...base} {...p}><rect x="3" y="8" width="18" height="8" rx="4" transform="rotate(45 12 12)" /><path d="m8.5 8.5 7 7" /></svg>
);
export const IconFlask = (p: IconProps) => (
  <svg {...base} {...p}><path d="M9 3h6M10 3v6l-4.5 8a2 2 0 0 0 1.8 3h9.4a2 2 0 0 0 1.8-3L14 9V3" /><path d="M7.5 15h9" /></svg>
);
export const IconAlert = (p: IconProps) => (
  <svg {...base} {...p}><path d="M12 4 2.5 20h19Z" /><path d="M12 10v4M12 17.5h.01" /></svg>
);
export const IconChart = (p: IconProps) => (
  <svg {...base} {...p}><path d="M4 20V4M20 20H4M8 16v-4M12 16V8M16 16v-6" /></svg>
);
export const IconUpload = (p: IconProps) => (
  <svg {...base} {...p}><path d="M12 16V5m0 0L8 9m4-4 4 4" /><path d="M5 16v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2" /></svg>
);
export const IconCheck = (p: IconProps) => (
  <svg {...base} {...p} strokeWidth={2.4}><path d="m5 12.5 4.5 4.5L19 7" /></svg>
);
export const IconTrash = (p: IconProps) => (
  <svg {...base} {...p}><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" /></svg>
);
export const IconShield = (p: IconProps) => (
  <svg {...base} {...p}><path d="M12 3l7 3v6c0 4.5-3 7.7-7 9-4-1.3-7-4.5-7-9V6Z" /><path d="M12 9v4M12 16h.01" /></svg>
);
export const IconDoc = (p: IconProps) => (
  <svg {...base} {...p}><path d="M6 3h8l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" /><path d="M14 3v4h4M8.5 12h7M8.5 15.5h7M8.5 19h4" /></svg>
);
export const IconPlay = (p: IconProps) => (
  <svg {...base} {...p}><path d="M7 5l11 7-11 7Z" /></svg>
);
export const IconPlus = (p: IconProps) => (
  <svg {...base} {...p} strokeWidth={2.2}><path d="M12 5v14M5 12h14" /></svg>
);
export const IconHistory = (p: IconProps) => (
  <svg {...base} {...p}><path d="M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5" /><path d="M12 8v4l3 2" /></svg>
);
export const IconPhone = (p: IconProps) => (
  <svg {...base} {...p}><path d="M6.5 4h3l1.5 4-2 1.2a11 11 0 0 0 5.8 5.8L18 13l4 1.5v3a1.5 1.5 0 0 1-1.5 1.5A15 15 0 0 1 5 6.5 1.5 1.5 0 0 1 6.5 4Z" /></svg>
);
export const IconMicOff = (p: IconProps) => (
  <svg {...base} {...p}><path d="M9 3h6v11a3 3 0 0 1-6 0M12 18v3M5 11a7 7 0 0 0 5 2M19 11a7 7 0 0 1-2 2" /><path d="m3 3 18 18" /></svg>
);
export const IconVideoOff = (p: IconProps) => (
  <svg {...base} {...p}><path d="M3 6h13v12H3zM16 10l5-3v10l-5-3" /><path d="m2 2 20 20" /></svg>
);
export const IconList = (p: IconProps) => (
  <svg {...base} {...p}><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" /></svg>
);
export const IconXCircle = (p: IconProps) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="8.5" /><path d="m9 9 6 6M15 9l-6 6" /></svg>
);
export const IconRupee = (p: IconProps) => (
  <svg {...base} {...p}><path d="M7 5h10M7 9h10M7 5h3a4 4 0 0 1 0 8H7l7 6" /></svg>
);
