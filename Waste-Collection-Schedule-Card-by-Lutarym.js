/*
 * Waste Collection Schedule Card by Lutarym
 * Zeigt die Abholtermine der Müllbehälter aus der Integration "Waste Collection Schedule".
 *
 * Darstellung "tonne" (Große Tonne, Standard): Die Karte nimmt die Farbe der nächsten fälligen Tonne an
 * und nennt groß den Abholtag. Sind mehrere Tonnen am selben Tag fällig, bekommt jede ein eigenes Farbfeld.
 * Darstellung "glas" (Glaskarte): Jede Tonne ist eine Glaskarte mit 3D-Tiefe.
 * Darstellung "mann" (Mann mit Tonnen): Ein Mann bringt die Tonnen nach vorn.
 * - Ohne Termin: der Mann wartet vor der Tür, die Tonne steht am Haus.
 * - Einen Tag vorher: der Mann angelt mit einem Köder, die Tonne hüpft zum Köder.
 *   Der Köder ist je nach Tonne anders: Fisch (Restmüll), Zeitungsknäuel (Papier),
 *   Joghurtbecher (Gelbe Tonne), Apfelgriebs (Biotonne).
 * - Am Abholtag: der Mann rollt die Tonne auf ihren Rädern an den Rand.
 *   Dort landet sie mit einem kleinen Ruck.
 *
 * Version 2.7.0: Neue Darstellung "Große Tonne" als Standard, Option put_out (Vorabend oder morgens).
 * Version 2.6.1: Comic-Szene ohne Sprechblasen, die Farbe der Tonne zeigt die Abholung.
 * Version 2.6.0: Darstellung "Mann mit Tonnen" als Comic-Szene (SVG) mit realistischen Größen, ohne three.js.
 * Version 2.5.1: Darstellung "Mann mit Tonnen" kompakter, maximale Breite 300 px.
 * Version 2.5.0: Darstellung "Mann mit Tonnen" als 3D-Szene mit three.js.
 * Version 2.3.0: Darstellung "Mann mit Tonnen" mit realistischen Größenverhältnissen und Tonne auf Rädern.
 * Version 2.2.0: Darstellung "Mann mit Tonnen" ersetzt die Comic-Figuren (Version 2.1.0).
 * Version 2.1.0: Darstellung "Comic-Tonnen" mit Figuren für jede Tonne.
 * Version 2.0.0: Neue Darstellung "Glaskarte" mit Auswahl im Editor (Option style).
 * Version 1.0.0: Abreißkalender-Konzept (ersetzt durch 2.0.0 als Standard).
 * Version 0.12.0: Abreißkalender-Konzept.
 * Version 0.11.0: Versionsnummer erhöht, keine Funktionsänderung.
 * Version 0.10.0: Schlafende Tonnen mit Party-Zustand.
 * Version 0.9.0: Comic-Stil mit Funken, ohne Müllwagen.
 * Version 0.8.0: Ruhigeres Kachel-Design.
 * Version 0.7.0: Müllwagen mit Abholung, Idle-Animation und Option show_truck.
 * Version 0.6.5: Versionsnummer angeglichen, keine Funktionsänderung.
 * Version 0.5.0: Comic-Stil mit Gesicht und Sprechblasen-Hinweisen.
 * Version 0.4.0: Versionsnummer angeglichen, keine Funktionsänderung.
 * Version 0.3.1: Animation ignoriert die Einstellung "Bewegung reduzieren".
 * Version 0.3.0: Demo-Modus mit Beispieldaten, ohne echte Sensoren.
 * Version 0.2.0: visueller Editor, neue Optionen show_dates, show_badges und animate.
 */

const CARD_TAG = "lutarym-waste-collection-card";
const EDITOR_TAG = "lutarym-waste-collection-card-editor";
const CARD_VERSION = "2.7.0";

const DATE_PATTERN = /(\d{1,2})\.(\d{1,2})\.(\d{4})/;

// Tage ab heute für die Beispieldaten im Demo-Modus, pro Tonne in dieser Reihenfolge.
const DEMO_OFFSETS = [0, 1, 5, 12];

const STYLES = [
  { value: "tonne", label: "Große Tonne" },
  { value: "glas", label: "Glaskarte" },
  { value: "mann", label: "Mann mit Tonnen" },
];

// Wann die Tonne rausgestellt wird, für die Hinweise der Darstellung "Große Tonne".
const PUT_OUT = [
  { value: "vorabend", label: "Am Abend vor der Abholung" },
  { value: "morgens", label: "Am Morgen der Abholung" },
];

const DEFAULT_BINS = [
  { name: "Restmüll", color: "#3b3b3b" },
  { name: "Papier", color: "#2f6fbf" },
  { name: "Gelbe Tonne", color: "#e8a317" },
  { name: "Biotonne", color: "#7a5230" },
];

const DEFAULT_CONFIG = {
  title: "Müllabfuhr",
  style: "tonne",
  put_out: "vorabend",
  show_dates: true,
  show_badges: true,
  animate: true,
  demo: false,
  bins: [],
};

const INK = "#1b1b1b";

function parseCollectionDate(state) {
  if (!state) return null;
  const match = String(state).match(DATE_PATTERN);
  if (!match) return null;
  return new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]));
}

function daysUntil(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((date - today) / 86400000);
}

function demoDate(offset) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  return date;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function hexToRgb(hex) {
  let h = String(hex || "").trim().replace("#", "");
  if (h.length === 3) h = h.split("").map((ch) => ch + ch).join("");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16));
}

function mixHex(a, b, t) {
  const pa = hexToRgb(a);
  const pb = hexToRgb(b);
  if (!pa || !pb) return a;
  const m = (x, y) => Math.round(x + (y - x) * t);
  return "#" + [m(pa[0], pb[0]), m(pa[1], pb[1]), m(pa[2], pb[2])]
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("");
}

const shadeOf = (color, t) => mixHex(color, "#000000", t);

// Dunkle Schrift auf hellen Farben, sonst weiße Schrift.
function textOn(color) {
  const rgb = hexToRgb(color);
  if (!rgb) return "#ffffff";
  const [red, green, blue] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return luminance > 0.3 ? "#1d1600" : "#ffffff";
}

// Symbole auf der Tonne, Ursprung in der Mitte. Gewählt wird nach dem Namen der Tonne.
const BIN_ICONS = {
  papier: '<path d="M-15 -17H6L15 -8V17H-15Z M6 -17V-8H15 M-8 0H8 M-8 8H8"/>',
  flasche: '<path d="M-5 -19H5V-11C5 -7 11 -6 11 1V18H-11V1C-11 -6 -5 -7 -5 -11Z M-11 5H11"/>',
  blatt: '<path d="M-14 17C-18 -8 0 -18 17 -17C18 4 6 18 -10 12 M-14 17C-10 4 -2 -3 7 -8"/>',
  sack: '<path d="M-6 -12C-22 -2 -20 18 -10 18H10C20 18 22 -2 6 -12Z M-6 -12L-10 -19H10L6 -12Z"/>',
};

function binIcon(name) {
  const n = String(name).toLowerCase();
  if (/papier|pappe|karton|zeitung|paper/.test(n)) return BIN_ICONS.papier;
  if (/bio|grün|garten|laub|kompost/.test(n)) return BIN_ICONS.blatt;
  if (/gelb|plast|verpack|wertstoff|lvp|glas/.test(n)) return BIN_ICONS.flasche;
  return BIN_ICONS.sack;
}

// Die Tonne der Darstellung "Große Tonne" in Dreiviertelansicht. id muss in der Karte eindeutig sein.
function bigBinSvg(name, color, id) {
  const e = escapeHtml;
  const light = (t) => e(mixHex(color, "#ffffff", t));
  const dark = (t) => e(shadeOf(color, t));
  return `
    <svg class="gt-svg" viewBox="0 0 200 260" aria-hidden="true">
      <defs>
        <linearGradient id="${id}f" x1="0" x2="1" y1="0" y2="0.3"><stop offset="0" stop-color="${light(0.24)}"/><stop offset="1" stop-color="${e(color)}"/></linearGradient>
        <linearGradient id="${id}s" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${dark(0.28)}"/><stop offset="1" stop-color="${dark(0.46)}"/></linearGradient>
        <linearGradient id="${id}t" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${light(0.46)}"/><stop offset="1" stop-color="${light(0.16)}"/></linearGradient>
      </defs>
      <ellipse cx="98" cy="242" rx="84" ry="11" fill="#000000" opacity="0.26"/>
      <ellipse cx="160" cy="222" rx="17" ry="21" fill="#15171a"/>
      <ellipse cx="164" cy="222" rx="9" ry="12" fill="#6b7178"/>
      <ellipse cx="165" cy="222" rx="3" ry="4" fill="#15171a"/>
      <path d="M138 62L176 52L160 214Q159 222 152 226L128 242Z" fill="url(#${id}s)"/>
      <path d="M28 62H140L130 236Q129 243 122 243H50Q43 243 42 236Z" fill="url(#${id}f)"/>
      <path d="M42 84H126L118 226H54Z" fill="${dark(0.1)}" opacity="0.45"/>
      <path d="M42 84H126" stroke="${dark(0.35)}" stroke-width="2.5" opacity="0.6"/>
      <path d="M54 226H118" stroke="${light(0.45)}" stroke-width="2.5" opacity="0.7"/>
      <path d="M33 70L45 230" stroke="${light(0.6)}" stroke-width="3" stroke-linecap="round" opacity="0.55"/>
      <circle cx="85" cy="146" r="33" fill="#ffffff"/>
      <g transform="translate(85 146)" fill="none" stroke="${dark(0.12)}" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round">${binIcon(name)}</g>
      <g class="gt-lid">
        <path d="M150 34H190Q196 34 195 41L192 52H180L182 45H150Z" fill="${dark(0.5)}"/>
        <path d="M144 46L186 30Q190 30 189 36L186 50Q185 54 180 56L144 68Z" fill="${dark(0.3)}"/>
        <path d="M20 47Q36 24 62 22H172Q184 22 188 31L146 48Z" fill="url(#${id}t)"/>
        <path d="M18 47Q18 44 22 44H144Q149 44 149 49V62Q149 68 143 68H24Q18 68 18 62Z" fill="${light(0.2)}"/>
        <path d="M22 48H145" stroke="${light(0.65)}" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="66" y="60" width="38" height="12" rx="5" fill="${dark(0.3)}"/>
      </g>
    </svg>`;
}

// Hinweis, was mit einer Tonne zu tun ist, abhängig von den Tagen bis zur Abholung.
function putOutHint(days, putOut) {
  const morning = putOut === "morgens";
  if (days === 0) return morning ? "Jetzt rausstellen" : "Wird heute abgeholt";
  if (days === 1) return morning ? "Morgen früh rausstellen" : "Heute Abend rausstellen";
  return `in ${days} Tagen`;
}

// Darstellung "Große Tonne": die Tonnen des nächsten Abholtags groß, alle späteren klein darunter.
function buildBigBin(infos, cfg) {
  const e = escapeHtml;
  const dated = infos.filter((b) => b.days !== null && b.days >= 0).sort((a, b) => a.days - b.days);
  const due = dated.length > 0 ? dated.filter((b) => b.days === dated[0].days) : [];
  const rest = [...dated.slice(due.length), ...infos.filter((b) => !dated.includes(b))];
  const demoTag = cfg.demo ? " (Demo)" : "";
  let main;

  if (due.length === 0) {
    main = `<div class="gt-head"><div><div class="gt-day">Kein Termin</div></div></div>`;
  } else {
    const { days, date } = due[0];
    const long = { day: "numeric", month: "long" };
    const weekday = date.toLocaleDateString("de-DE", { weekday: "long" });
    const near = cfg.show_badges && days <= 1;
    const headline = near ? (days === 0 ? "Heute" : "Morgen") : weekday;
    const dayMonth = date.toLocaleDateString("de-DE", long);
    const dateLine = (cfg.show_dates ? (near ? `${weekday}, ${dayMonth}` : dayMonth) : "") + demoTag;
    const hint = cfg.show_badges || days > 1 ? `<div class="gt-hint">${putOutHint(days, cfg.put_out)}</div>` : "";
    const dayClass = headline.length > 7 ? "gt-day long" : "gt-day";

    if (due.length === 1) {
      const b = due[0];
      main = `
        <div class="gt-hero" style="background:${e(b.color)};color:${textOn(b.color)};--l1:${e(mixHex(b.color, "#ffffff", 0.16))};--l2:${e(mixHex(b.color, "#ffffff", 0.34))}">
          <div class="gt-pic">${bigBinSvg(b.name, b.color, "gt0")}</div>
          <div class="gt-text">
            <div class="gt-name">${e(b.name)}</div>
            <div class="${dayClass}">${headline}</div>
            <div class="gt-date">${e(dateLine)}</div>
            ${hint}
          </div>
        </div>`;
    } else {
      const perRow = due.length > 4 ? Math.ceil(due.length / 2) : due.length;
      const cols = due.map((b, i) => `
        <div class="gt-col" style="background:${e(b.color)};color:${textOn(b.color)};--l1:${e(mixHex(b.color, "#ffffff", 0.2))};--l2:${e(mixHex(b.color, "#ffffff", 0.4))};--d:${i * 0.35}s">
          <div class="gt-name">${e(b.name)}</div>
          <div class="gt-pic">${bigBinSvg(b.name, b.color, `gt${i}`)}</div>
        </div>`);
      main = `
        <div class="gt-head">
          <div>
            <div class="${dayClass}">${headline}</div>
            <div class="gt-date">${e(dateLine)}</div>
          </div>
          <div class="gt-side">
            <div class="gt-count">${due.length} Tonnen</div>
            ${hint}
          </div>
        </div>
        <div class="gt-cols n${Math.min(perRow, 4)}" style="grid-template-columns:repeat(${perRow},minmax(0,1fr))">${cols.join("")}</div>`;
    }
  }

  const later = rest.map((b, i) => {
    const known = b.days !== null && b.days >= 0;
    const date = known
      ? `${b.weekday} ${b.date.toLocaleDateString("de-DE", { day: "numeric", month: "short" })}`
      : "kein Termin";
    // Eine Tonne für morgen muss auch dann auffallen, wenn heute schon eine andere abgeholt wird.
    const soon = known && b.days === 1;
    const note = !known ? "" : soon && !cfg.show_badges ? "morgen" : putOutHint(b.days, cfg.put_out);
    return `
      <div class="gt-item">
        <div class="gt-mini">${bigBinSvg(b.name, b.color, `gl${i}`)}</div>
        <div>
          <div class="gt-iname">${e(b.name)}</div>
          ${cfg.show_dates || !known ? `<div>${e(date)}</div>` : ""}
          ${note ? `<div class="${soon ? "gt-soon" : "gt-note"}">${note}</div>` : ""}
        </div>
      </div>`;
  });

  return `
    <div class="gt${cfg.animate && due.length > 0 && due[0].days <= 1 ? " move" : ""}"><div class="gt-in">
      ${main}
      ${later.length > 0 ? `<div class="gt-later">${later.join("")}</div>` : ""}
    </div></div>`;
}

const SKIN = "#f1c27d";
const BLUE = "#2f6fbf";
const TROUSERS = "#34495e";
const HAIR = "#4a3020";

// Die Szene ist 1600 x 900 Einheiten breit und wird als 16:9 Karte dargestellt.
const SCENE = {
  GROUND: 700,        // Gehweg und Hinterhof-Boden
  SCALE: 3.6,         // Skalierung für Mann und Tonnen
  MAN_START: 1060,    // Mann steht am Hintereingang
  YARD_FROM: 1140,    // erste Tonne im Hinterhof
  YARD_TO: 1500,      // letzte Position im Hinterhof
  SLOT_FROM: 170,     // erster Platz an der Straße
  SLOT_STEP: 200,     // Abstand der Plätze an der Straße
  GRAB: 96,           // Abstand Mann zur Tonnenmitte beim Greifen
  WALK: 0.42,         // Gehgeschwindigkeit in Einheiten pro Millisekunde
  PULL: 0.28,         // Ziehgeschwindigkeit der Tonne
};

function yardX(i, n) {
  if (n <= 1) return SCENE.YARD_FROM;
  return SCENE.YARD_FROM + i * Math.min(120, (SCENE.YARD_TO - SCENE.YARD_FROM) / (n - 1));
}

function slotX(i) {
  return SCENE.SLOT_FROM + i * SCENE.SLOT_STEP;
}

// Comic-Szene als SVG. Maßstab: der Mann ist etwa 300 Einheiten groß, die Tonne etwa 176.
const GROUND_Y = 700;

function starPoints(outer, inner, spikes) {
  const pts = [];
  for (let k = 0; k < spikes * 2; k++) {
    const r = k % 2 === 0 ? outer : inner;
    const a = (Math.PI / spikes) * k - Math.PI / 2;
    pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`);
  }
  return pts.join(" ");
}

const HOUSE_2D = `
  <rect x="1040" y="150" width="560" height="550" fill="#f2e2c4" stroke="${INK}" stroke-width="10"/>
  <rect x="1040" y="150" width="60" height="550" fill="#e3cca6"/>
  <polygon points="1010,150 1320,40 1630,150" fill="#d9644a" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
  <rect x="1100" y="220" width="130" height="120" fill="#9fd3ee" stroke="${INK}" stroke-width="8"/>
  <path d="M1165 220 V340 M1100 280 H1230" stroke="${INK}" stroke-width="6"/>
  <rect x="1370" y="220" width="130" height="120" fill="#9fd3ee" stroke="${INK}" stroke-width="8"/>
  <path d="M1435 220 V340 M1370 280 H1500" stroke="${INK}" stroke-width="6"/>
  <rect x="1090" y="430" width="100" height="270" fill="#a0683e" stroke="${INK}" stroke-width="8"/>
  <rect x="1018" y="520" width="24" height="180" fill="#8d5b3a" stroke="${INK}" stroke-width="6"/>
  <rect x="0" y="700" width="1040" height="60" fill="#e4dccb"/>
  <rect x="1040" y="700" width="560" height="60" fill="#b9dc8c"/>
  <rect x="0" y="760" width="1600" height="140" fill="#5c6370"/>
  <line x1="0" y1="760" x2="1600" y2="760" stroke="${INK}" stroke-width="10"/>
  <line x1="0" y1="700" x2="1600" y2="700" stroke="${INK}" stroke-width="8"/>
  <line x1="0" y1="836" x2="1600" y2="836" stroke="#ffffff" stroke-width="8" stroke-dasharray="60 40" opacity="0.8"/>`;

// Der Mann in Comic-Stil. Ursprung: Mitte der Füße. Pivot-Punkte für Beine und Arme liegen oben.
function manMarkup() {
  const shoe = "#222222";
  return `
    <g class="man-g" transform="translate(0,${GROUND_Y})">
      <ellipse cx="0" cy="4" rx="58" ry="10" fill="${INK}" opacity="0.18"/>
      <g class="legL" transform="translate(-14,-132)">
        <rect x="-12" y="0" width="24" height="132" rx="10" fill="${TROUSERS}" stroke="${INK}" stroke-width="6"/>
        <ellipse cx="6" cy="132" rx="22" ry="10" fill="${shoe}"/>
      </g>
      <g class="legR" transform="translate(14,-132)">
        <rect x="-12" y="0" width="24" height="132" rx="10" fill="${TROUSERS}" stroke="${INK}" stroke-width="6"/>
        <ellipse cx="6" cy="132" rx="22" ry="10" fill="${shoe}"/>
      </g>
      <path d="M-38 -222 Q0 -234 38 -222 L32 -132 L-32 -132 Z" fill="${BLUE}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
      <rect x="-9" y="-240" width="18" height="18" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>
      <circle cx="0" cy="-262" r="25" fill="${SKIN}" stroke="${INK}" stroke-width="7"/>
      <path d="M-26 -264 Q-24 -292 0 -290 Q24 -292 26 -264 Q14 -276 0 -276 Q-14 -276 -26 -264 Z" fill="${HAIR}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="-9" cy="-262" r="3" fill="${INK}"/>
      <circle cx="9" cy="-262" r="3" fill="${INK}"/>
      <path d="M-8 -249 Q0 -242 8 -249" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <g class="armL" transform="translate(-38,-214)">
        <rect x="-10" y="0" width="20" height="92" rx="10" fill="${BLUE}" stroke="${INK}" stroke-width="6"/>
        <circle cx="0" cy="96" r="12" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>
      </g>
      <g class="armR" transform="translate(38,-214)">
        <rect x="-10" y="0" width="20" height="92" rx="10" fill="${BLUE}" stroke="${INK}" stroke-width="6"/>
        <circle cx="0" cy="96" r="12" fill="${SKIN}" stroke="${INK}" stroke-width="5"/>
      </g>
    </g>`;
}

// Die Tonne auf Rädern, Boden bei y = 0, Mitte bei x = 0. Etwa 176 Einheiten hoch.
function binMarkup(i, color) {
  const c = escapeHtml(color);
  const dark = escapeHtml(shadeOf(color, 0.3));
  const light = escapeHtml(mixHex(color, "#ffffff", 0.25));
  return `
    <g class="bin-g" data-i="${i}" transform="translate(0,${GROUND_Y})">
      <ellipse cx="0" cy="2" rx="56" ry="9" fill="${INK}" opacity="0.18"/>
      <rect x="-46" y="-158" width="92" height="158" rx="10" fill="${c}" stroke="${INK}" stroke-width="7"/>
      <rect x="28" y="-150" width="14" height="142" rx="6" fill="${dark}" opacity="0.6"/>
      <rect x="-24" y="-112" width="48" height="26" rx="3" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
      <rect x="-52" y="-176" width="104" height="22" rx="8" fill="${light}" stroke="${INK}" stroke-width="7"/>
      <g class="wl" data-i="${i}" transform="rotate(0 -30 -8)">
        <circle cx="-30" cy="-8" r="10" fill="${INK}"/>
        <line x1="-30" y1="-14" x2="-30" y2="-2" stroke="#ffffff" stroke-width="3"/>
      </g>
      <g class="wr" data-i="${i}" transform="rotate(0 30 -8)">
        <circle cx="30" cy="-8" r="10" fill="${INK}"/>
        <line x1="30" y1="-14" x2="30" y2="-2" stroke="#ffffff" stroke-width="3"/>
      </g>
    </g>`;
}

// Der Comic-Stern hinter einer Tonne, die an der Straße steht, in der Farbe der Tonne.
function burstMarkup(i, color) {
  return `
    <g class="burst" data-i="${i}" opacity="0" transform="translate(${slotX(i)},600)">
      <polygon points="${starPoints(150, 108, 12)}" fill="${escapeHtml(color)}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
    </g>`;
}

// Baut die Comic-Szene in den Container und liefert update und dispose.
function build2D(infos, wrap) {
  const uid = "c" + Math.random().toString(36).slice(2, 8);
  const parts = [];
  parts.push(`<defs><pattern id="dots-${uid}" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.4" fill="${INK}" opacity="0.14"/></pattern></defs>`);
  parts.push(`<rect width="1600" height="900" fill="#f7f1e3"/>`);
  parts.push(`<rect width="1600" height="640" fill="url(#dots-${uid})"/>`);
  parts.push(HOUSE_2D);
  infos.forEach((b, i) => parts.push(burstMarkup(i, b.color)));
  infos.forEach((b, i) => parts.push(binMarkup(i, b.color)));
  parts.push(manMarkup());
  parts.push(`<rect x="6" y="6" width="1588" height="888" fill="none" stroke="${INK}" stroke-width="14"/>`);

  wrap.insertAdjacentHTML("afterbegin", `<svg class="comic" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet">${parts.join("")}</svg>`);
  const root = wrap.querySelector("svg.comic");
  const q = (sel) => root.querySelector(sel);
  const n = infos.length;
  const els = {
    man: q(".man-g"),
    legL: q(".legL"),
    legR: q(".legR"),
    armL: q(".armL"),
    armR: q(".armR"),
    bins: infos.map((_, i) => q(`.bin-g[data-i="${i}"]`)),
    wl: infos.map((_, i) => q(`.wl[data-i="${i}"]`)),
    wr: infos.map((_, i) => q(`.wr[data-i="${i}"]`)),
    bursts: infos.map((_, i) => q(`.burst[data-i="${i}"]`)),
  };

  const update = (st, time) => {
    const bob = st.moving ? Math.abs(Math.sin(time * 0.02)) * 8 : 0;
    els.man.setAttribute("transform", `translate(${st.manX.toFixed(1)},${(GROUND_Y - bob).toFixed(1)})`);
    const swing = st.moving ? Math.sin(time * 0.012) : 0;
    const carrying = Boolean(st.carry);
    els.legL.setAttribute("transform", `translate(-14,-132) rotate(${(swing * 22).toFixed(2)})`);
    els.legR.setAttribute("transform", `translate(14,-132) rotate(${(-swing * 22).toFixed(2)})`);
    els.armL.setAttribute("transform", `translate(-38,-214) rotate(${carrying ? 70 : (-swing * 18).toFixed(2)})`);
    els.armR.setAttribute("transform", `translate(38,-214) rotate(${carrying ? 20 : (swing * 18).toFixed(2)})`);

    st.bins.forEach((bin, i) => {
      const g = els.bins[i];
      if (!g) return;
      g.setAttribute("transform", `translate(${bin.x.toFixed(1)},${GROUND_Y})`);
      const deg = ((bin.x - yardX(i, n)) / 10) * (180 / Math.PI);
      els.wl[i].setAttribute("transform", `rotate(${deg.toFixed(1)} -30 -8)`);
      els.wr[i].setAttribute("transform", `rotate(${deg.toFixed(1)} 30 -8)`);
      const pulse = 1 + 0.04 * Math.sin(time * 0.008);
      els.bursts[i].setAttribute("opacity", bin.placed ? "1" : "0");
      els.bursts[i].setAttribute("transform", `translate(${slotX(i)},600) scale(${pulse.toFixed(3)})`);
    });
  };

  return { update, dispose: () => root.remove() };
}

// Der Ablauf einer Abholung: der Mann holt Tonnen aus dem Hinterhof und stellt sie an die Straße.
function buildTimeline(infos) {
  const n = infos.length;
  const due = [];
  infos.forEach((b, i) => {
    if (b.status === "today" || b.status === "tomorrow") due.push(i);
  });
  const segs = [];
  const placeAt = {};
  let t = 600;
  let manX = SCENE.MAN_START;
  for (const i of due) {
    const yard = yardX(i, n);
    const slot = slotX(i);
    const grab = yard + SCENE.GRAB;
    const t1 = t + Math.abs(grab - manX) / SCENE.WALK;
    segs.push({ t0: t, t1, manFrom: manX, manTo: grab, carry: -1 });
    t = t1 + 350;
    const t2 = t + Math.abs(slot - yard) / SCENE.PULL;
    segs.push({ t0: t, t1: t2, manFrom: grab, manTo: slot + SCENE.GRAB, carry: i, binFrom: yard, binTo: slot });
    t = t2 + 500;
    placeAt[i] = t2;
    manX = slot + SCENE.GRAB;
  }
  const holdEnd = t + 3000;
  return { segs, placeAt, holdEnd, cycle: holdEnd + 700, n };
}

// Zustand aller Figuren zu einem Zeitpunkt der Animation.
function sceneAt(tl, time) {
  const bins = [];
  for (let i = 0; i < tl.n; i++) bins.push({ x: yardX(i, tl.n), placed: false });
  let manX = SCENE.MAN_START;
  let moving = false;
  let carry = null;
  for (const seg of tl.segs) {
    if (time >= seg.t1) {
      manX = seg.manTo;
      if (seg.carry >= 0) bins[seg.carry].x = seg.binTo;
      continue;
    }
    if (time >= seg.t0) {
      const p = (time - seg.t0) / (seg.t1 - seg.t0);
      manX = seg.manFrom + (seg.manTo - seg.manFrom) * p;
      moving = seg.manTo !== seg.manFrom;
      if (seg.carry >= 0) {
        bins[seg.carry].x = seg.binFrom + (seg.binTo - seg.binFrom) * p;
        carry = { i: seg.carry, p };
      }
    }
    break;
  }
  for (const key of Object.keys(tl.placeAt)) {
    const i = Number(key);
    if (time >= tl.placeAt[i]) {
      bins[i].placed = true;
      bins[i].x = slotX(i);
    }
  }
  return { manX, moving, bins, carry };
}

class LutarymWasteCollectionCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._signature = null;
    this._raf = null;
    this._els = null;
  }

  setConfig(config) {
    if (!config) {
      throw new Error("Keine Konfiguration erhalten.");
    }
    const demo = Boolean(config.demo);
    const bins = Array.isArray(config.bins) ? config.bins : [];

    if (!demo) {
      if (bins.length === 0) {
        throw new Error("Bitte mindestens eine Tonne unter 'bins' angeben oder den Demo-Modus aktivieren.");
      }
      for (const bin of bins) {
        if (!bin.entity) {
          throw new Error("Jede Tonne braucht eine 'entity'.");
        }
      }
    }

    this._config = {
      ...DEFAULT_CONFIG,
      ...config,
      demo,
      bins: bins.length > 0 ? bins : demo ? DEFAULT_BINS : [],
    };
    this._signature = null;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    // Nur neu zeichnen, wenn sich Termine oder der Tag geändert haben.
    const states = this._config.bins
      .map((bin) => {
        const stateObj = hass.states[bin.entity];
        return stateObj ? stateObj.state : "missing";
      })
      .join("|");
    const signature = `${states}|${this._config.demo}|${this._config.style}|${new Date().toDateString()}`;
    if (signature === this._signature) return;
    this._signature = signature;
    this._render();
  }

  getCardSize() {
    return this._config && this._config.style === "tonne" ? 6 : 2;
  }

  connectedCallback() {
    if (this._tl && this._config && this._config.style === "mann") this._mountScene();
  }

  disconnectedCallback() {
    this._disposeScene();
  }

  static getConfigElement() {
    return document.createElement(EDITOR_TAG);
  }

  static getStubConfig() {
    return {
      title: "Müllabfuhr",
      style: "tonne",
      put_out: "vorabend",
      show_dates: true,
      show_badges: true,
      animate: true,
      demo: false,
      bins: [
        { entity: "sensor.waste_collection_schedule_restmulltonne", name: "Restmüll", color: "#3b3b3b" },
        { entity: "sensor.waste_collection_schedule_papiertonne", name: "Papier", color: "#2f6fbf" },
        { entity: "sensor.waste_collection_schedule_gelbe_tonne", name: "Gelbe Tonne", color: "#e8a317" },
        { entity: "sensor.waste_collection_schedule_biotonne", name: "Biotonne", color: "#7a5230" },
      ],
    };
  }

  _stopAnim() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
  }

  _disposeScene() {
    this._stopAnim();
    this._mountToken = (this._mountToken || 0) + 1;
    if (this._scene3d) {
      this._scene3d.dispose();
      this._scene3d = null;
    }
  }

  async _mountScene() {
    const token = (this._mountToken = (this._mountToken || 0) + 1);
    const wrap = this.shadowRoot.querySelector(".scene-wrap");
    if (!wrap || !this._tl) return;
    const fallback = wrap.querySelector(".fallback");
    try {
      if (token !== this._mountToken || !wrap.isConnected) return;
      this._scene3d = build2D(this._infos, wrap);
    } catch (err) {
      if (token === this._mountToken && fallback) {
        fallback.textContent = "Die Szene konnte nicht gezeichnet werden.";
      }
      return;
    }
    if (fallback) fallback.textContent = "";
    this._startAnim();
  }

  _startAnim() {
    this._stopAnim();
    if (!this._scene3d || !this._tl) return;
    const tl = this._tl;
    if (!this._config.animate || tl.segs.length === 0) {
      this._update(tl.holdEnd);
      return;
    }
    this._t0 = performance.now();
    const loop = (now) => {
      this._update((now - this._t0) % tl.cycle);
      this._raf = requestAnimationFrame(loop);
    };
    this._raf = requestAnimationFrame(loop);
  }

  _update(time) {
    const tl = this._tl;
    if (!this._scene3d || !tl) return;
    let alpha = 1;
    if (time > tl.holdEnd) alpha = Math.max(0, 1 - (time - tl.holdEnd) / 700);
    const st = sceneAt(tl, time);
    this._scene3d.update(st, time, alpha);
    const fade = this.shadowRoot.querySelector(".fade");
    if (fade) fade.style.opacity = String(1 - alpha);
  }

  _render() {
    if (!this._config) return;
    if (!this._config.demo && !this._hass) return;
    this._disposeScene();

    const cfg = this._config;
    const mann = cfg.style === "mann";
    const tonne = cfg.style === "tonne";
    const fullDate = { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" };

    const infos = cfg.bins.map((bin, index) => {
      const stateObj = this._hass ? this._hass.states[bin.entity] : undefined;
      const name =
        bin.name ||
        (stateObj && stateObj.attributes.friendly_name) ||
        bin.entity ||
        `Tonne ${index + 1}`;
      const color = bin.color || "#888888";

      let date = null;
      let days = null;
      if (cfg.demo) {
        const offset = DEMO_OFFSETS[index % DEMO_OFFSETS.length];
        date = demoDate(offset);
        days = offset;
      } else if (stateObj) {
        date = parseCollectionDate(stateObj.state);
        days = date ? daysUntil(date) : null;
      }

      let status = "none";
      if (days === 0) status = "today";
      else if (days === 1) status = "tomorrow";
      const animated = cfg.animate ? status : "none";

      const weekday = date ? date.toLocaleDateString("de-DE", { weekday: "short" }).replace(".", "") : "?";
      const day = date ? String(date.getDate()).padStart(2, "0") : "?";
      const month = date ? date.toLocaleDateString("de-DE", { month: "short" }).replace(".", "") : "";
      const badgeText = status === "today" ? "Heute" : status === "tomorrow" ? "Morgen" : "";
      const label = cfg.show_badges && badgeText ? (status === "today" ? "Heute!" : "Morgen!") : "";
      const dateText = date ? date.toLocaleDateString("de-DE", fullDate) : "kein Termin";

      return { name, color, days, status, animated, weekday, day, month, badgeText, label, dateText, date };
    });

    const titleText = cfg.demo ? `${cfg.title || ""} (Demo)`.trim() : cfg.title;
    // "Große Tonne" nutzt die ganze Karte und zeigt keine Überschrift.
    const title = titleText && !tonne ? `<div class="title">${escapeHtml(titleText)}</div>` : "";

    let body;
    if (mann) {
      this._infos = infos;
      this._tl = buildTimeline(infos);
      const legend = infos
        .map(
          (b) => `
          <div class="legend-item">
            <span class="chip" style="background:${escapeHtml(b.color)}"></span>
            <span class="legend-name">${escapeHtml(b.name)}</span>
            ${cfg.show_dates ? `<span class="legend-date">${escapeHtml(b.dateText)}</span>` : ""}
          </div>`
        )
        .join("");
      body = `
        <div class="scene-wrap"><div class="fallback"></div><div class="fade"></div></div>
        <div class="legend">${legend}</div>`;
    } else if (tonne) {
      this._tl = null;
      body = buildBigBin(infos, cfg);
    } else {
      this._tl = null;
      const tiles = infos.map((b) => `
        <div class="tile ${b.animated}" style="--c:${escapeHtml(b.color)}">
          <div class="glass">
            <div class="gloss"></div>
            <div class="band">${escapeHtml(b.month)}</div>
            <div class="wk">${escapeHtml(b.weekday)}</div>
            <div class="day">${escapeHtml(b.day)}</div>
            ${cfg.show_badges && b.badgeText ? `<div class="badge">${b.badgeText}</div>` : ""}
          </div>
          <div class="shadow"></div>
          <div class="bin-name">${escapeHtml(b.name)}</div>
          ${cfg.show_dates ? `<div class="bin-date">${escapeHtml(b.dateText)}</div>` : ""}
        </div>`);
      body = `<div class="tiles">${tiles.join("")}</div>`;
    }

    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; }
        ha-card { padding: ${tonne ? 0 : 16}px; overflow: hidden; }

        /* Große Tonne: alle Maße wachsen mit der Kartenbreite, --u ist 1px bei 480px Breite */
        .gt { container-type: inline-size; }
        .gt-in { --u: clamp(0.6px, calc(100cqw / 480), 1.3px); line-height: 1.15; color: var(--primary-text-color); }
        .gt-svg { display: block; width: 100%; height: auto; overflow: visible; }
        .gt-hero {
          position: relative;
          overflow: hidden;
          min-height: calc(328 * var(--u));
          display: flex;
          align-items: center;
        }
        .gt-text { position: relative; padding: calc(24 * var(--u)) calc(28 * var(--u)); }
        .gt-pic { position: relative; }
        .gt-pic:before {
          content: "";
          position: absolute;
          left: 50%;
          top: 50%;
          width: 176%;
          aspect-ratio: 1;
          border-radius: 50%;
          transform: translate(-50%, -50%);
          background: radial-gradient(circle closest-side, var(--l2) 69.5%, var(--l1) 70%, var(--l1) 99.5%, transparent 100%);
        }
        .gt-pic .gt-svg { position: relative; }
        .gt-hero .gt-pic { position: absolute; right: calc(4 * var(--u)); bottom: calc(14 * var(--u)); width: calc(212 * var(--u)); }
        .gt-hero .gt-name { font-size: calc(28 * var(--u)); font-weight: 600; max-width: calc(236 * var(--u)); overflow-wrap: anywhere; }
        .gt-day { font-size: calc(64 * var(--u)); font-weight: 700; letter-spacing: -0.03em; white-space: nowrap; }
        .gt-day.long { font-size: calc(44 * var(--u)); padding: calc(8 * var(--u)) 0; }
        .gt-date { font-size: max(13px, calc(21 * var(--u))); font-weight: 500; }
        .gt-hint {
          display: inline-block;
          margin-top: calc(26 * var(--u));
          padding: calc(11 * var(--u)) calc(17 * var(--u));
          border-radius: 999px;
          background: #ffffff;
          color: #14202e;
          font-size: max(12px, calc(17 * var(--u)));
          font-weight: 600;
          white-space: nowrap;
        }
        .gt-head {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: flex-end;
          gap: calc(10 * var(--u));
          padding: calc(18 * var(--u)) calc(20 * var(--u)) calc(20 * var(--u));
          background: #14202e;
          color: #ffffff;
        }
        .gt-head .gt-day { font-size: calc(56 * var(--u)); }
        .gt-head .gt-day.long { font-size: calc(38 * var(--u)); }
        .gt-side { text-align: right; flex: none; }
        .gt-side .gt-hint { margin-top: calc(14 * var(--u)); padding: calc(9 * var(--u)) calc(12 * var(--u)); font-size: max(11.5px, calc(15 * var(--u))); }
        .gt-count { font-size: calc(28 * var(--u)); font-weight: 700; }
        .gt-cols { display: grid; }
        .gt-col {
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          gap: calc(14 * var(--u));
          padding: calc(12 * var(--u)) calc(4 * var(--u)) calc(8 * var(--u));
        }
        .gt-col .gt-name { position: relative; z-index: 1; font-size: max(12px, calc(24 * var(--u))); font-weight: 700; text-align: center; overflow-wrap: anywhere; }
        .gt-cols.n3 .gt-name { font-size: max(12px, calc(21 * var(--u))); }
        .gt-cols.n4 .gt-name { font-size: max(11px, calc(17 * var(--u))); }
        .gt-col .gt-pic { width: calc(132 * var(--u)); }
        .gt-cols.n3 .gt-pic { width: calc(112 * var(--u)); }
        .gt-cols.n4 .gt-pic { width: min(80%, calc(96 * var(--u))); }
        .gt-later {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(max(132px, calc(136 * var(--u))), 1fr));
          gap: 12px 8px;
          padding: 16px;
          font-size: max(13px, calc(15 * var(--u)));
          line-height: 1.3;
        }
        .gt-item { display: flex; align-items: center; gap: 9px; min-width: 0; }
        .gt-mini { flex: none; width: max(34px, calc(40 * var(--u))); }
        .gt-iname { font-weight: 600; overflow-wrap: anywhere; }
        .gt-note { color: var(--secondary-text-color); }
        .gt-soon { font-weight: 700; }
        .move .gt-hero .gt-lid, .move .gt-col .gt-lid {
          transform-origin: 180px 50px;
          animation: lidOpen 3.6s ease-in-out var(--d, 0s) infinite;
        }
        @keyframes lidOpen {
          0%, 70%, 100% { transform: translateY(0) rotate(0); }
          78% { transform: translateY(-3px) rotate(6deg); }
          86% { transform: translateY(0) rotate(0); }
          91% { transform: translateY(-4px); }
        }

        .title {
          font-size: 1.1em;
          font-weight: 700;
          margin-bottom: 10px;
          color: var(--primary-text-color);
        }
        .tiles {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-around;
          gap: 12px;
          perspective: 900px;
        }
        .tile {
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 124px;
        }
        .bin-name {
          margin-top: 4px;
          font-weight: 700;
          color: var(--primary-text-color);
          text-align: center;
        }
        .bin-date {
          font-size: 0.82em;
          color: var(--secondary-text-color);
          text-align: center;
        }
        .shadow {
          width: 84px;
          height: 10px;
          margin-top: 6px;
          border-radius: 50%;
          background: rgba(0, 0, 0, 0.18);
          filter: blur(3px);
        }

        /* Die Glaskarte */
        /* Die Glaskarte */
        .glass {
          position: relative;
          width: 112px;
          height: 132px;
          border-radius: 20px;
          background: linear-gradient(150deg, rgba(255, 255, 255, 0.95), rgba(220, 234, 255, 0.55));
          border: 1.5px solid rgba(255, 255, 255, 0.9);
          box-shadow: inset 0 1px 0 #ffffff, 0 10px 18px -8px rgba(20, 40, 80, 0.35);
          text-align: center;
          transform-style: preserve-3d;
          overflow: hidden;
        }
        .gloss {
          position: absolute;
          left: 10px;
          right: 10px;
          top: 8px;
          height: 42%;
          border-radius: 14px;
          background: linear-gradient(rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0));
          pointer-events: none;
        }
        .band {
          position: relative;
          margin: 14px auto 0;
          width: fit-content;
          padding: 0 10px;
          font-size: 11px;
          letter-spacing: 0.12em;
          font-weight: 700;
          text-transform: uppercase;
          color: var(--c);
        }
        .wk {
          position: relative;
          margin-top: 4px;
          font-size: 11px;
          color: var(--secondary-text-color);
        }
        .day {
          position: relative;
          margin-top: 2px;
          font-size: 46px;
          font-weight: 900;
          line-height: 1;
          color: var(--primary-text-color);
        }
        .badge {
          position: absolute;
          left: 50%;
          bottom: 8px;
          transform: translateX(-50%);
          padding: 2px 10px;
          border-radius: 999px;
          font-size: 0.7em;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #ffffff;
          background: var(--c);
          white-space: nowrap;
        }

        /* Glaskarte, Zustand: ohne Termin */
        .none .glass { animation: floatCalm 6s ease-in-out infinite; }
        .none .shadow { animation: shadowCalm 6s ease-in-out infinite; }

        /* Glaskarte, Zustand: einen Tag vorher */
        .tomorrow .glass { animation: floatSoft 3.6s ease-in-out infinite; }
        .tomorrow .shadow { animation: shadowSoft 3.6s ease-in-out infinite; }

        /* Glaskarte, Zustand: Abholtag */
        .today .glass { animation: liftToday 1.8s ease-in-out infinite; }
        .today .shadow { animation: shadowToday 1.8s ease-in-out infinite; }
        .today .glass:after {
          content: "";
          position: absolute;
          inset: -2px;
          border-radius: 20px;
          box-shadow: 0 0 22px 2px var(--c);
          opacity: 0.35;
          animation: glowToday 1.8s ease-in-out infinite;
          pointer-events: none;
        }

        /* Mann mit Tonnen: 16:9 Szene mit Hinterhof, Haus und Straße */
        .scene-wrap {
          position: relative;
          width: 100%;
          max-width: 300px;
          aspect-ratio: 16 / 9;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 6px 16px -8px rgba(0, 0, 0, 0.35);
        }
        .scene-wrap svg.comic { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
        .fallback {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          text-align: center;
          font-size: 0.9em;
          color: #1b1b1b;
        }
        .fade {
          position: absolute;
          inset: 0;
          background: #dcecf7;
          opacity: 0;
          pointer-events: none;
        }
        .legend {
          display: flex;
          flex-wrap: wrap;
          gap: 6px 16px;
          margin-top: 12px;
          font-size: 0.9em;
        }
        .legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .legend-name {
          font-weight: 700;
          color: var(--primary-text-color);
        }
        .legend-date {
          color: var(--secondary-text-color);
        }
        .chip {
          display: inline-block;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          border: 1.5px solid ${INK};
        }

        @keyframes floatCalm {
          0%, 100% { transform: translateY(0) rotateX(6deg) rotateY(-6deg); }
          50% { transform: translateY(-6px) rotateX(-3deg) rotateY(6deg); }
        }
        @keyframes floatSoft {
          0%, 100% { transform: translateY(0) rotateX(8deg) rotateY(-10deg); }
          50% { transform: translateY(-10px) rotateX(-4deg) rotateY(10deg); }
        }
        @keyframes liftToday {
          0%, 100% { transform: translateZ(0) rotateX(6deg) rotateY(0deg); }
          50% { transform: translateZ(46px) rotateX(-6deg) rotateY(6deg); }
        }
        @keyframes shadowCalm {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(0.92); opacity: 0.6; }
        }
        @keyframes shadowSoft {
          0%, 100% { transform: scale(1); opacity: 0.8; }
          50% { transform: scale(0.85); opacity: 0.5; }
        }
        @keyframes shadowToday {
          0%, 100% { transform: scale(1); opacity: 0.85; }
          50% { transform: scale(0.6); opacity: 0.3; }
        }
        @keyframes glowToday {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.55; }
        }
      </style>
      <ha-card>
        ${title}
        ${body}
      </ha-card>
    `;

    if (mann) {
      this._mountScene();
    }
  }
}

class LutarymWasteCollectionCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = { ...DEFAULT_CONFIG };
  }

  setConfig(config) {
    this._config = { ...DEFAULT_CONFIG, ...config, bins: [...(config.bins || [])] };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this.shadowRoot.querySelectorAll("ha-form").forEach((form) => {
      form.hass = hass;
    });
  }

  _label(schemaItem) {
    const labels = {
      title: "Überschrift",
      style: "Darstellung",
      put_out: "Tonne rausstellen (nur bei „Große Tonne“)",
      show_dates: "Datum anzeigen",
      show_badges: "Heute und Morgen Hinweis anzeigen",
      animate: "Animation aktivieren",
      demo: "Demo-Modus (Beispieldaten, ohne Sensoren)",
      entity: "Sensor",
      name: "Anzeigename",
      color: "Farbe (Hex, z. B. #2f6fbf)",
    };
    return labels[schemaItem.name] || schemaItem.name;
  }

  _fire() {
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: this._config },
        bubbles: true,
        composed: true,
      })
    );
  }

  _topSchema() {
    return [
      { name: "title", selector: { text: {} } },
      { name: "style", selector: { select: { mode: "dropdown", options: STYLES } } },
      { name: "put_out", selector: { select: { mode: "dropdown", options: PUT_OUT } } },
      { name: "show_dates", selector: { boolean: {} } },
      { name: "show_badges", selector: { boolean: {} } },
      { name: "animate", selector: { boolean: {} } },
      { name: "demo", selector: { boolean: {} } },
    ];
  }

  _binSchema() {
    return [
      { name: "entity", selector: { entity: { domain: "sensor" } } },
      { name: "name", selector: { text: {} } },
      { name: "color", selector: { text: {} } },
    ];
  }

  _render() {
    if (!this.shadowRoot) return;
    this.shadowRoot.innerHTML = `
      <style>
        .section { margin-bottom: 16px; }
        .bin-block {
          border: 1px solid var(--divider-color, #e0e0e0);
          border-radius: 8px;
          padding: 8px;
          margin-bottom: 8px;
        }
        .bin-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-weight: 500;
          margin-bottom: 4px;
        }
        button {
          font: inherit;
          padding: 6px 12px;
          border-radius: 8px;
          border: 1px solid var(--primary-color, #03a9f4);
          background: transparent;
          color: var(--primary-color, #03a9f4);
          cursor: pointer;
        }
        button.remove {
          border-color: var(--error-color, #db4437);
          color: var(--error-color, #db4437);
        }
        .version {
          font-size: 0.8em;
          color: var(--secondary-text-color);
          margin-top: 12px;
        }
      </style>
      <div class="section" id="top"></div>
      <div class="section">
        <strong>Tonnen</strong>
        <div id="bins"></div>
        <button id="add">Tonne hinzufügen</button>
      </div>
      <div class="version">Version ${CARD_VERSION}</div>
    `;

    const top = this.shadowRoot.getElementById("top");
    const topForm = document.createElement("ha-form");
    topForm.hass = this._hass;
    topForm.data = this._config;
    topForm.schema = this._topSchema();
    topForm.computeLabel = (item) => this._label(item);
    topForm.addEventListener("value-changed", (ev) => {
      ev.stopPropagation();
      this._config = { ...this._config, ...ev.detail.value };
      this._fire();
    });
    top.appendChild(topForm);

    const binsRoot = this.shadowRoot.getElementById("bins");
    this._config.bins.forEach((bin, index) => {
      const block = document.createElement("div");
      block.className = "bin-block";
      block.innerHTML = `
        <div class="bin-head">
          <span>Tonne ${index + 1}</span>
          <button class="remove" data-index="${index}">Entfernen</button>
        </div>`;

      const form = document.createElement("ha-form");
      form.hass = this._hass;
      form.data = bin;
      form.schema = this._binSchema();
      form.computeLabel = (item) => this._label(item);
      form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        const bins = [...this._config.bins];
        bins[index] = { ...bins[index], ...ev.detail.value };
        this._config = { ...this._config, bins };
        this._fire();
      });
      block.appendChild(form);
      binsRoot.appendChild(block);
    });

    binsRoot.querySelectorAll("button.remove").forEach((button) => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.index);
        const bins = this._config.bins.filter((_, i) => i !== index);
        this._config = { ...this._config, bins };
        this._render();
        this._fire();
      });
    });

    this.shadowRoot.getElementById("add").addEventListener("click", () => {
      const bins = [...this._config.bins, { entity: "", name: "", color: "#888888" }];
      this._config = { ...this._config, bins };
      this._render();
      this._fire();
    });
  }
}

customElements.define(CARD_TAG, LutarymWasteCollectionCard);
customElements.define(EDITOR_TAG, LutarymWasteCollectionCardEditor);

window.customCards = window.customCards || [];
window.customCards.push({
  type: CARD_TAG,
  name: "Waste Collection Schedule Card by Lutarym",
  description: "Zeigt groß, welche Tonne an welchem Tag rausmuss. Auch als Glaskarten oder als Mann mit Tonnen.",
  preview: false,
});

console.info(
  `%c WASTE-COLLECTION-SCHEDULE-CARD-BY-LUTARYM %c v${CARD_VERSION} `,
  "color: white; background: #2e7d32; font-weight: 700;",
  "color: #2e7d32; background: white; font-weight: 700;"
);
