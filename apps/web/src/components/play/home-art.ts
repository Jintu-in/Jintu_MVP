import { cross, label, person, phone, qrCode } from "./art";

/** The home page's own drawings. Same rules as art.ts: our constants only. */
export const HILLS =
  '<path d="M0 170Q160 20 330 130T690 90T1010 100T1200 60V360H0z" fill="#8fd6e0"/><path d="M0 240Q220 90 470 210T900 170T1200 190V360H0z" fill="#2f9cb0"/><path d="M0 310Q300 220 620 260T1200 230V360H0z" fill="#0f5f70"/>';

export const UPI_TILE =
  person("meena", 80, 212, 1.2, { l: "wave" }) +
  phone(230, 112, qrCode(-34, -60, 68) + label(0, 48, "Scan &amp; pay", 17), "", 1.05) +
  cross(286, 32, 24, "");

export const ENGLISH_TILE = `${person('meena',70,212,1.2,{r:'wave'})}${person('raj',262,212,1.2,{flip:1,l:'up'})}<rect x="112" y="20" width="112" height="58" rx="20" fill="#fff"/><path d="M130 74l-10 24 30-22z" fill="#fff"/>${label(168,58,'Hello!',28)}`;

/** Each fills a 100 by 100 box. */
export const TILE_ART: Record<string, string> = {
  'excel-at-work':
    '<rect x="10" y="14" width="80" height="74" rx="10" fill="#fff"/><path d="M10 36V24a10 10 0 0 1 10-10h60a10 10 0 0 1 10 10v12z" fill="#14855a"/><path d="M10 54h80M10 71h80M37 36v52M63 36v52" stroke="#14855a" stroke-width="4"/><rect x="39" y="56" width="22" height="13" fill="#ffb627"/>',
  'data-analyst':
    '<rect x="8" y="12" width="84" height="76" rx="12" fill="#fff"/><path d="M22 78V56h12v22zM42 78V42h12v36zM62 78V26h12v52z" fill="#0a3b46"/><path d="M20 44L42 30 58 32 78 18" fill="none" stroke="#d8431f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  'git-and-github':
    '<path d="M28 22v56M28 62Q72 62 72 36" fill="none" stroke="#0a3b46" stroke-width="9"/><circle cx="28" cy="20" r="12" fill="#d8431f"/><circle cx="28" cy="80" r="12" fill="#d8431f"/><circle cx="72" cy="28" r="12" fill="#ffb627"/>',
  'linux-command-line':
    '<rect x="6" y="16" width="88" height="70" rx="12" fill="#0c2a30"/><path d="M22 40l14 12-14 12" fill="none" stroke="#ffb627" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 66h26" stroke="#fff" stroke-width="8" stroke-linecap="round"/>',
  'java-spring-boot':
    '<path d="M38 30q-8-10 2-20M56 30q-8-10 2-20" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M76 46h6a13 13 0 0 1 0 26h-8" fill="none" stroke="#0a3b46" stroke-width="8"/><path d="M14 38h64v26a24 24 0 0 1-24 24H38a24 24 0 0 1-24-24z" fill="#0a3b46"/><path d="M60 38h18v26a24 24 0 0 1-24 24h-8Q64 72 60 38z" fill="#0c2a30"/>',
  'medical-coding':
    '<rect x="16" y="12" width="68" height="80" rx="10" fill="#fff"/><rect x="34" y="4" width="32" height="18" rx="7" fill="#0a3b46"/><path d="M50 32v32M34 48h32" stroke="#d8431f" stroke-width="12" stroke-linecap="round"/><path d="M30 78h40" stroke="#0a3b46" stroke-width="6" stroke-linecap="round"/>',
  'startup-finance':
    '<ellipse cx="38" cy="82" rx="30" ry="9" fill="#a65f00"/><path d="M8 40h60v42H8z" fill="#ffb627"/><path d="M8 54h60M8 68h60" stroke="#a65f00" stroke-width="4"/><ellipse cx="38" cy="40" rx="30" ry="9" fill="#ffd98a"/><path d="M80 76V20M66 34l14-16 14 16" fill="none" stroke="#0a3b46" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
  'amazon-ads':
    '<path d="M14 40h20l40-24v64L34 58H14z" fill="#0a3b46"/><path d="M60 24l14-8v64l-14-9z" fill="#0c2a30"/><path d="M24 58h14l6 28H30z" fill="#d8431f"/><path d="M84 36l10-6M86 50h12M84 64l10 6" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
  'thinking-under-uncertainty':
    '<path d="M50 8a32 32 0 0 0-18 58v12h36V66A32 32 0 0 0 50 8z" fill="#ffb627"/><path d="M58 10a32 32 0 0 1 10 56v12H54Q70 44 58 10z" fill="#f29d00"/><rect x="34" y="80" width="32" height="14" rx="6" fill="#0c2a30"/><path d="M40 44l10 10 10-10" fill="none" stroke="#0c2a30" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
};

/** Watch, play, pass. Each fills a 320 by 220 box. */
export const STEP_ART = [
  `<rect width="320" height="220" fill="#bdeaf0"/><path d="M0 170h320v50H0z" fill="#58b9ca"/>${person('raj',80,204,1,{l:'wave'})}${person('meena',240,204,1,{l:'hold'})}<circle cx="160" cy="104" r="40" fill="#0a3b46"/><path d="M148 82l34 22-34 22z" fill="#fff"/>`,
  `<rect width="320" height="220" fill="#ff9d82"/><rect x="86" y="42" width="148" height="100" rx="20" fill="#fff" transform="rotate(-7 160 92)"/><g transform="rotate(-7 160 92)">${label(160,101,'Refund?',30)}</g><rect x="24" y="162" width="126" height="40" rx="14" fill="#0a3b46"/><rect x="170" y="162" width="126" height="40" rx="14" fill="#0a3b46"/>${label(87,190,'No PIN',20,'#fff')}${label(233,190,'PIN',20,'#fff')}`,
  `<rect width="320" height="220" fill="#0a3b46"/><circle cx="160" cy="110" r="72" fill="none" stroke="#17758a" stroke-width="20"/><circle cx="160" cy="110" r="72" fill="none" stroke="#ffb627" stroke-width="20" stroke-linecap="round" stroke-dasharray="362 452" transform="rotate(-90 160 110)"/>${label(160,126,'8/10',46,'#fff')}`,
];
