/*
 * Waste Collection Schedule Card by Lutarym
 * Zeigt die Abholtermine der Müllbehälter aus der Integration "Waste Collection Schedule".
 *
 * Die Karte nimmt die Farbe der nächsten fälligen Tonne an und nennt groß den Abholtag.
 * Sind mehrere Tonnen am selben Tag fällig, bekommt jede ein eigenes Farbfeld.
 * Spätere Termine stehen klein darunter.
 *
 * Version 2.11.0: Karte und Editor auf Deutsch, Englisch, Französisch
 * und Japanisch.
 * Version 2.10.1: Auf sehr flachen Karten bleibt die Tonne für morgen sichtbar.
 * Version 2.10.0: Die Höhe ist frei einstellbar, der Inhalt skaliert mit. Breite Ansicht, neue Option height.
 * Version 2.9.0: Der Sensor darf statt des Datums auch die Tage bis zur Abholung liefern.
 * Version 2.8.0: Darstellungen "Glaskarte" und "Mann mit Tonnen" entfernt, Optionen style und title entfallen.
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
const CARD_VERSION = "2.11.0";

// ---------- Sprachen ----------
// Die deutschen Texte stehen im Code und sind zugleich die Schlüssel in TEXTS.
// Reihenfolge der Übersetzungen: Englisch, Französisch, Japanisch.
// Maßgeblich ist die Sprache in Home Assistant, für alle übrigen gilt Englisch.
const TEXT_LANGS = ['en', 'fr', 'ja'];
const TEXTS = {
  'Am Abend vor der Abholung': ['The evening before collection', 'La veille au soir de la collecte', '収集日の前の晩'],
  'Am Morgen der Abholung': ['On the morning of collection', 'Le matin de la collecte', '収集日の朝'],
  'Restmüll': ['Residual waste', 'Ordures ménagères', '可燃ごみ'],
  'Papier': ['Paper', 'Papier', '古紙'],
  'Gelbe Tonne': ['Recycling', 'Recyclage', 'プラスチック'],
  'Biotonne': ['Organic waste', 'Biodéchets', '生ごみ'],
  'Jetzt rausstellen': ['Put out now', 'À sortir maintenant', '今すぐ出す'],
  'Wird heute abgeholt': ['Collected today', 'Collecte aujourd’hui', '今日収集'],
  'Morgen früh rausstellen': ['Out tomorrow', 'Sortir demain', '明日の朝に出す'],
  'Heute Abend rausstellen': ['Put out tonight', 'À sortir ce soir', '今夜出す'],
  'in {n} Tagen': ['in {n} days', 'dans {n} jours', '{n}日後'],
  ' (Demo)': [' (demo)', ' (démo)', ' (デモ)'],
  'Kein Termin': ['No date', 'Aucune date', '予定なし'],
  'kein Termin': ['no date', 'aucune date', '予定なし'],
  'Heute': ['Today', 'Aujourd’hui', '今日'],
  'Morgen': ['Tomorrow', 'Demain', '明日'],
  'morgen': ['tomorrow', 'demain', '明日'],
  '{n} Tonnen': ['{n} bins', '{n} bacs', '{n}種類'],
  'Tonnen': ['Bins', 'Bacs', 'ごみ箱'],
  'Keine Konfiguration erhalten.': ['No configuration received.', 'Aucune configuration reçue.', '設定がありません。'],
  'Bitte mindestens eine Tonne unter \'bins\' angeben oder den Demo-Modus aktivieren.': ['Please enter at least one bin under \'bins\' or turn on demo mode.', 'Indiquez au moins un bac sous \'bins\' ou activez le mode démo.', '「bins」にごみ箱を1つ以上指定するか、デモモードを有効にしてください。'],
  'Jede Tonne braucht eine \'entity\'.': ['Every bin needs an \'entity\'.', 'Chaque bac nécessite une \'entity\'.', '各ごみ箱に「entity」が必要です。'],
  'Tonne {n}': ['Bin {n}', 'Bac {n}', 'ごみ箱 {n}'],
  'Tonne rausstellen': ['Put the bin out', 'Sortir le bac', 'ごみを出すタイミング'],
  'Datum anzeigen': ['Show date', 'Afficher la date', '日付を表示'],
  'Heute und Morgen Hinweis anzeigen': ['Show today and tomorrow hint', 'Afficher l’indication aujourd’hui et demain', '今日・明日の案内を表示'],
  'Animation aktivieren': ['Enable animation', 'Activer l’animation', 'アニメーションを有効にする'],
  'Demo-Modus (Beispieldaten, ohne Sensoren)': ['Demo mode (sample data, no sensors)', 'Mode démo (données d’exemple, sans capteurs)', 'デモモード(サンプルデータ、センサー不要)'],
  'Feste Höhe in Pixel (leer = automatisch, in Abschnitten zählt die gezogene Größe)': ['Fixed height in pixels (empty = automatic, in sections the dragged size applies)', 'Hauteur fixe en pixels (vide = automatique, dans les sections la taille ajustée compte)', '固定の高さ(ピクセル、空 = 自動、セクションではドラッグしたサイズが優先)'],
  'Sensor': ['Sensor', 'Capteur', 'センサー'],
  'Anzeigename': ['Display name', 'Nom affiché', '表示名'],
  'Farbe (Hex, z. B. #2f6fbf)': ['Colour (hex, e.g. #2f6fbf)', 'Couleur (hex, p. ex. #2f6fbf)', '色(16進、例: #2f6fbf)'],
  'Tonne hinzufügen': ['Add bin', 'Ajouter un bac', 'ごみ箱を追加'],
  'Version': ['Version', 'Version', 'バージョン'],
  'Entfernen': ['Remove', 'Supprimer', '削除'],
  'Zeigt groß, welche Tonne an welchem Tag rausmuss.': ['Shows in large type which bin has to go out on which day.', 'Affiche en grand quel bac sortir et quel jour.', 'どのごみをどの日に出すかを大きく表示します。'],
};
let uiHass = null;
function uiLang() {
  const hass = uiHass || document.querySelector('home-assistant')?.hass;
  const raw = hass?.locale?.language || hass?.language || navigator.language || 'en';
  const short = String(raw).slice(0, 2).toLowerCase();
  return short === 'de' || TEXT_LANGS.includes(short) ? short : 'en';
}
function T(text, vars) {
  const i = TEXT_LANGS.indexOf(uiLang());
  let out = (i >= 0 && TEXTS[text]?.[i]) || text;
  for (const key in vars) out = out.split(`{${key}}`).join(vars[key]);
  return out;
}

const DATE_PATTERN = /(\d{1,2})\.(\d{1,2})\.(\d{4})/;

// Tage ab heute für die Beispieldaten im Demo-Modus, pro Tonne in dieser Reihenfolge.
const DEMO_OFFSETS = [0, 1, 5, 12];

// Wann die Tonne rausgestellt wird, für die Hinweise auf der Karte.
const PUT_OUT = [
  { value: "vorabend", get label() { return T('Am Abend vor der Abholung'); } },
  { value: "morgens", get label() { return T('Am Morgen der Abholung'); } },
];

const DEFAULT_BINS = [
  { name: "Restmüll", color: "#3b3b3b" },
  { name: "Papier", color: "#2f6fbf" },
  { name: "Gelbe Tonne", color: "#e8a317" },
  { name: "Biotonne", color: "#7a5230" },
];

const DEFAULT_CONFIG = {
  put_out: "vorabend",
  show_dates: true,
  show_badges: true,
  animate: true,
  demo: false,
  bins: [],
};

// Liest den Abholtag aus dem Zustand des Sensors. Möglich sind ein Datum (TT.MM.JJJJ oder JJJJ-MM-TT)
// oder die Tage bis zur Abholung ("1", "in 5 Tagen", "heute", "morgen", "übermorgen").
function parseCollectionDate(state) {
  if (state === null || state === undefined) return null;
  const text = String(state).trim().toLowerCase();
  let match = text.match(DATE_PATTERN);
  if (match) return new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]));
  match = text.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  match = text.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
  if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  match = text.match(/^(-?\d+)(?:[.,]0+)?$/) || text.match(/(-?\d+)\s*(?:tag|day|jour|日)/);
  if (match) return dateInDays(Number(match[1]));
  if (/übermorgen|day after tomorrow|après[- ]demain|明後日|あさって/.test(text)) return dateInDays(2);
  if (/morgen|tomorrow|demain|明日|あした/.test(text)) return dateInDays(1);
  if (/heute|today|aujourd|今日|本日/.test(text)) return dateInDays(0);
  return null;
}

// Das Attribut "date" der Integration ist ein festes Datum und bleibt auch kurz nach Mitternacht richtig.
// Fehlt es, zählt der Zustand des Sensors.
function collectionDateOf(stateObj) {
  const attr = stateObj.attributes && stateObj.attributes.date;
  return (/^\d{4}-\d{2}-\d{2}/.test(String(attr)) && parseCollectionDate(attr)) || parseCollectionDate(stateObj.state);
}

function daysUntil(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((date - today) / 86400000);
}

function dateInDays(offset) {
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
  if (/papier|pappe|karton|zeitung|paper|cardboard|carton|journa|紙|段ボール|新聞|雑誌/.test(n)) return BIN_ICONS.papier;
  if (/bio|grün|garten|laub|kompost|compost|organic|garden|food|végét|vert|jardin|aliment|生ごみ|生ゴミ|落ち葉/.test(n)) return BIN_ICONS.blatt;
  if (/gelb|plast|verpack|wertstoff|lvp|glas|recycl|packag|bottle|emballage|verre|bouteille|プラ|ペット|びん|瓶|缶|資源/.test(n)) return BIN_ICONS.flasche;
  return BIN_ICONS.sack;
}

// Die Tonne in Dreiviertelansicht. id muss in der Karte eindeutig sein.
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
  if (days === 0) return morning ? T('Jetzt rausstellen') : T('Wird heute abgeholt');
  if (days === 1) return morning ? T('Morgen früh rausstellen') : T('Heute Abend rausstellen');
  return T("in {n} Tagen", { n: days });
}

// Inhalt der Karte: die Tonnen des nächsten Abholtags groß, alle späteren klein darunter.
function buildBigBin(infos, cfg) {
  const e = escapeHtml;
  const dated = infos.filter((b) => b.days !== null && b.days >= 0).sort((a, b) => a.days - b.days);
  const due = dated.length > 0 ? dated.filter((b) => b.days === dated[0].days) : [];
  const rest = [...dated.slice(due.length), ...infos.filter((b) => !dated.includes(b))];
  const demoTag = cfg.demo ? T(' (Demo)') : "";
  let main;

  if (due.length === 0) {
    main = `<div class="gt-head"><div><div class="gt-day">${T('Kein Termin')}</div></div></div>`;
  } else {
    const { days, date } = due[0];
    const long = { day: "numeric", month: "long" };
    const weekday = date.toLocaleDateString(uiLang(), { weekday: "long" });
    const near = cfg.show_badges && days <= 1;
    const headline = near ? (days === 0 ? T('Heute') : T('Morgen')) : weekday;
    const dayMonth = date.toLocaleDateString(uiLang(), long);
    const dateLine = (cfg.show_dates ? (near ? date.toLocaleDateString(uiLang(), { weekday: "long", ...long }) : dayMonth) : "") + demoTag;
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
            <div class="gt-count">${T("{n} Tonnen", { n: due.length })}</div>
            ${hint}
          </div>
        </div>
        <div class="gt-cols n${Math.min(perRow, 4)}" style="grid-template-columns:repeat(${perRow},minmax(0,1fr))">${cols.join("")}</div>`;
    }
  }

  const later = rest.map((b, i) => {
    const known = b.days !== null && b.days >= 0;
    const date = known
      ? uiLang() === "de"
        ? `${b.weekday} ${b.date.toLocaleDateString("de", { day: "numeric", month: "short" })}`
        : b.date.toLocaleDateString(uiLang(), { weekday: "short", day: "numeric", month: "short" })
      : T('kein Termin');
    // Eine Tonne für morgen muss auch dann auffallen, wenn heute schon eine andere abgeholt wird.
    const soon = known && b.days === 1;
    const note = !known ? "" : soon && !cfg.show_badges ? T('morgen') : putOutHint(b.days, cfg.put_out);
    return `
      <div class="gt-item${soon ? " soon" : ""}">
        <div class="gt-mini">${bigBinSvg(b.name, b.color, `gl${i}`)}</div>
        <div>
          <div class="gt-iname">${e(b.name)}</div>
          ${cfg.show_dates || !known ? `<div class="gt-idate">${e(date)}</div>` : ""}
          ${note ? `<div class="${soon ? "gt-soon" : "gt-note"}">${note}</div>` : ""}
        </div>
      </div>`;
  });

  const kind = due.length === 0 ? "empty" : due.length === 1 ? "single" : "multi";
  const perRow = due.length > 4 ? Math.ceil(due.length / 2) : due.length;
  const hasSoon = rest.some((b) => b.days === 1);
  const html = `
    <div class="gt ${kind}${cfg.animate && due.length > 0 && due[0].days <= 1 ? " move" : ""}"><div class="gt-in">
      <div class="gt-main">${main}</div>
      ${later.length > 0 ? `<div class="gt-later${hasSoon ? " has-soon" : ""}">${later.join("")}</div>` : ""}
    </div></div>`;
  return { html, kind, perRow, hasLater: later.length > 0, hasSoon };
}

// Mögliche Anordnungen mit der Breite, die der Hauptteil bei Größe 1 braucht.
// wide und flat: spätere Termine rechts daneben, unter- oder nebeneinander, tall: Text über der Tonne, side: Abholtag links neben den Farbfeldern,
// compact: nur die fällige Tonne, dazu höchstens eine, die morgen dran ist.
// snug und tight: Notlösungen für flache Karten, erst mit umbrochenem Hinweis, dann ohne große Tonne.
function layoutsFor({ kind, perRow, hasLater, hasSoon }) {
  const base =
    kind === "single"
      ? [["", 470], ["tall", 300]]
      : kind === "multi"
        ? [["", Math.max(480, perRow * 118)], ["side", 240 + perRow * 135]]
        : [["", 320]];
  const withWide = (list, tag) => [
    ...list.map(([name, width]) => ({ name: `${name} ${tag}`.trim(), width })),
    ...list.map(([name, width]) => ({ name: `${name} wide ${tag}`.trim(), width })),
    ...list.map(([name, width]) => ({ name: `${name} flat ${tag}`.trim(), width })),
  ];
  const plain = (tag) => base.map(([name, width]) => ({ name: `${name} ${tag}`.trim(), width }));
  return {
    full: hasLater ? withWide(base, "") : plain(""),
    compact: !hasLater ? [] : hasSoon ? withWide(base, "compact") : plain("compact"),
    emergency: hasSoon ? [...(kind === "single" ? [{ name: "wide compact snug", width: 470 }] : []), { name: "compact tight", width: 300 }] : [],
  };
}

class LutarymWasteCollectionCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._signature = null;
  }

  setConfig(config) {
    if (!config) {
      throw new Error(T('Keine Konfiguration erhalten.'));
    }
    const demo = Boolean(config.demo);
    const bins = Array.isArray(config.bins) ? config.bins : [];

    if (!demo) {
      if (bins.length === 0) {
        throw new Error(T('Bitte mindestens eine Tonne unter \'bins\' angeben oder den Demo-Modus aktivieren.'));
      }
      for (const bin of bins) {
        if (!bin.entity) {
          throw new Error(T('Jede Tonne braucht eine \'entity\'.'));
        }
      }
    }

    this._config = {
      ...DEFAULT_CONFIG,
      ...config,
      demo,
      bins: bins.length > 0 ? bins : demo ? DEFAULT_BINS.map((bin) => ({ ...bin, demoName: bin.name })) : [],
    };
    this._signature = null;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    uiHass = hass;
    if (!this._config) return;
    // Nur neu zeichnen, wenn sich Termine oder der Tag geändert haben.
    const states = this._config.bins
      .map((bin) => {
        const stateObj = hass.states[bin.entity];
        return stateObj ? `${stateObj.state}/${(stateObj.attributes || {}).date}` : "missing";
      })
      .join("|");
    const signature = `${uiLang()}|${states}|${this._config.demo}|${new Date().toDateString()}`;
    if (signature === this._signature) return;
    this._signature = signature;
    this._render();
  }

  getCardSize() {
    const height = this._config ? Number(this._config.height) : 0;
    return height > 0 ? Math.max(1, Math.round(height / 50)) : 8;
  }

  // Größe in der Abschnitte-Ansicht, dort lässt sich die Karte in Höhe und Breite ziehen.
  getGridOptions() {
    return { columns: 12, rows: 7, min_columns: 6, min_rows: 2 };
  }

  connectedCallback() {
    if (!this._observer) {
      this._observer = new ResizeObserver(() => {
        cancelAnimationFrame(this._frame);
        this._frame = requestAnimationFrame(() => this._fit());
      });
    }
    this._observer.observe(this);
    this._fitKey = null;
    this._fit();
  }

  disconnectedCallback() {
    if (this._observer) this._observer.disconnect();
    cancelAnimationFrame(this._frame);
  }

  // Wählt Anordnung und Größe so, dass der Inhalt die Karte möglichst groß ausfüllt.
  _fit() {
    const card = this.shadowRoot.querySelector("ha-card");
    const gt = this.shadowRoot.querySelector(".gt");
    if (!card || !gt || !this.isConnected) return;

    // Die Probe ist nur dann hoch, wenn das Dashboard der Karte eine feste Höhe gibt.
    const given = this.shadowRoot.querySelector(".probe").offsetHeight > 0;
    const wanted = Number(this._config.height);
    const fixed = given || wanted > 0;
    card.style.height = given ? "100%" : wanted > 0 ? `${wanted}px` : "";
    const width = card.clientWidth;
    const height = fixed ? card.clientHeight : Infinity;
    if (!width || !height) return;
    const key = `${width}x${height}`;
    if (key === this._fitKey) return;
    this._fitKey = key;

    const inner = gt.querySelector(".gt-in");
    const main = gt.querySelector(".gt-main");
    const classes = gt.className.replace(/ layout-.*$/, "");
    const apply = (layout, u, state) => {
      gt.className = `${classes} layout-${state} ${layout.name}`.trim();
      inner.style.setProperty("--u", `${u}px`);
    };
    const later = gt.querySelector(".gt-later");
    const head = gt.querySelector(".gt-head");
    const hint = gt.querySelector(".gt-hero .gt-hint");
    const pic = gt.querySelector(".gt-hero .gt-pic");
    const MIN = 0.36;
    const fits = (layout, u) => {
      apply(layout, u, "measure");
      if (main.clientWidth < layout.width * u - 1 || inner.offsetHeight > height + 0.5) return false;
      if (later && later.scrollWidth > later.clientWidth + 1) return false;
      if (head && head.scrollWidth > head.clientWidth + 1) return false;
      // Der Hinweis darf das Symbol auf der Tonne nicht verdecken.
      if (hint && !/tall/.test(layout.name)) {
        const picBox = pic.getBoundingClientRect();
        if (hint.getBoundingClientRect().right > picBox.left + picBox.width * 0.25) return false;
      }
      return true;
    };
    const largest = (layout, max) => {
      if (!fits(layout, MIN)) return 0;
      if (fits(layout, max)) return max;
      let low = MIN;
      let high = max;
      while (high - low > 0.01) {
        const mid = (low + high) / 2;
        if (fits(layout, mid)) low = mid;
        else high = mid;
      }
      return low;
    };
    const best = (list, max) =>
      list.reduce(
        (top, layout) => {
          const u = largest(layout, max);
          return u > top.u * 1.1 ? { layout, u } : top;
        },
        { layout: list[0], u: 0 }
      );

    const { full, compact, emergency } = this._layouts;
    let pick;
    if (fixed) {
      pick = best(full, 3);
      if (compact.length > 0) {
        const small = best(compact, 3);
        // Spätere Termine weichen erst, wenn sonst alles zu klein würde.
        if (small.u > pick.u * (pick.u < 0.5 ? 1.1 : 1.8)) pick = small;
      }
      // Passt gar nichts, darf die Tonne für morgen trotzdem nicht abgeschnitten werden.
      for (const layout of emergency) {
        if (pick.u === 0) pick = { layout, u: largest(layout, 3) };
      }
    } else {
      // Ohne feste Höhe: auf breiten Karten nebeneinander, sonst untereinander.
      const names = width >= 1000 ? ["side wide", "side", "wide", ""] : width >= 640 ? ["wide", ""] : [""];
      pick = { layout: full[0], u: 0 };
      for (const name of [...names, "tall"]) {
        const layout = full.find((l) => l.name === name);
        if (layout && pick.u === 0) pick = { layout, u: largest(layout, 1.15) };
      }
    }
    apply(pick.layout, pick.u || MIN, fixed ? "fixed" : "auto");
  }

  static getConfigElement() {
    return document.createElement(EDITOR_TAG);
  }

  static getStubConfig() {
    return {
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

  _render() {
    if (!this._config) return;
    if (!this._config.demo && !this._hass) return;

    const cfg = this._config;
    const infos = cfg.bins.map((bin, index) => {
      const stateObj = this._hass ? this._hass.states[bin.entity] : undefined;
      const name =
        (bin.demoName && T(bin.demoName)) ||
        bin.name ||
        (stateObj && typeof stateObj.attributes.next_types === "string" && stateObj.attributes.next_types) ||
        (stateObj && stateObj.attributes.friendly_name) ||
        bin.entity ||
        T("Tonne {n}", { n: index + 1 });
      const color = bin.color || "#888888";

      let date = null;
      let days = null;
      if (cfg.demo) {
        const offset = DEMO_OFFSETS[index % DEMO_OFFSETS.length];
        date = dateInDays(offset);
        days = offset;
      } else if (stateObj) {
        date = collectionDateOf(stateObj);
        days = date ? daysUntil(date) : null;
      }

      const weekday = date ? date.toLocaleDateString(uiLang(), { weekday: "short" }).replace(".", "") : "";
      return { name, color, days, weekday, date };
    });

    const content = buildBigBin(infos, cfg);
    this._layouts = layoutsFor(content);
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; height: 100%; }
        .probe { float: left; width: 0; height: 100%; }
        ha-card { padding: 0; overflow: hidden; }

        /* Alle Maße hängen an --u, das _fit() passend zur Kartengröße setzt. */
        .gt { height: 100%; }
        .gt-in { --u: 1px; display: flex; flex-direction: column; height: 100%; line-height: 1.15; color: var(--primary-text-color); }
        .gt-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; }
        .layout-measure .gt-in { height: auto; }
        .layout-auto, .layout-auto .gt-in { height: auto; }
        .gt-svg { display: block; width: 100%; height: auto; overflow: visible; }
        .gt-hero {
          position: relative;
          overflow: hidden;
          flex: 1 1 auto;
          min-height: calc(300 * var(--u));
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
        .empty .gt-head { flex: 1 1 auto; align-items: center; }
        .gt-head .gt-day { font-size: calc(56 * var(--u)); }
        .gt-head .gt-day.long { font-size: calc(38 * var(--u)); }
        .gt-side { text-align: right; flex: none; margin-left: auto; }
        .gt-side .gt-hint { margin-top: calc(14 * var(--u)); padding: calc(9 * var(--u)) calc(12 * var(--u)); font-size: max(11.5px, calc(15 * var(--u))); }
        .gt-count { font-size: calc(28 * var(--u)); font-weight: 700; }
        .gt-cols { display: grid; flex: 1 1 auto; }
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
        /* Spätere Termine rechts neben dem Hauptteil */
        .wide .gt-in { flex-direction: row; }
        .wide .gt-later { flex: none; display: flex; flex-direction: column; justify-content: center; max-width: 48%; box-sizing: border-box; gap: calc(14 * var(--u)); padding: 8px calc(18 * var(--u)); }
        .wide .gt-item > div, .flat .gt-item > div { white-space: nowrap; }
        .wide .gt-idate, .wide .gt-note { display: inline; }
        .wide .gt-idate + .gt-note:before { content: "· "; }
        .tall .gt-idate, .tall .gt-note { display: inline-block; margin-right: 6px; white-space: nowrap; }

        /* Flache, breite Karten: spätere Termine rechts nebeneinander */
        .flat .gt-in { flex-direction: row; }
        .flat .gt-later { flex: none; display: flex; align-items: center; max-width: 75%; box-sizing: border-box; gap: max(16px, calc(26 * var(--u))); padding: 8px max(12px, calc(18 * var(--u))); }

        /* Text über der Tonne, für schmale und hohe Karten */
        .tall .gt-hero { flex-direction: column; align-items: stretch; }
        .tall .gt-text { order: -1; z-index: 1; padding-bottom: calc(8 * var(--u)); }
        .tall .gt-hero .gt-pic { position: relative; right: auto; bottom: auto; align-self: center; width: calc(190 * var(--u)); margin: calc(8 * var(--u)) 0 calc(14 * var(--u)); }

        /* Abholtag links neben den Farbfeldern */
        .side .gt-main { flex-direction: row; }
        .side .gt-head { flex: none; flex-direction: column; flex-wrap: nowrap; justify-content: center; align-items: flex-start; width: max-content; min-width: calc(240 * var(--u)); box-sizing: border-box; }
        .side .gt-side { text-align: left; margin-left: 0; }

        /* Zu wenig Platz: nur die fällige Tonne und eine, die morgen dran ist */
        .compact .gt-later:not(.has-soon), .compact .gt-item:not(.soon) { display: none; }
        .snug .gt-later .gt-item > div { white-space: normal; }
        .snug .gt-idate { display: none; }
        .snug .gt-idate + .gt-note:before { content: none; }
        .tight .gt-hero { min-height: 0; }
        .tight .gt-text { padding: calc(10 * var(--u)) calc(20 * var(--u)); }
        .tight .gt-head { padding: calc(10 * var(--u)) calc(20 * var(--u)); }
        .tight .gt-pic, .tight .gt-hint, .tight .gt-idate { display: none; }
        .tight .gt-col { justify-content: center; }
        .tight .gt-later { display: flex; gap: 8px; padding: 4px 8px; line-height: 1.15; }
        .tight .gt-item { flex: 1 1 0; gap: 6px; }
        .tight .gt-mini { width: 22px; }

        /* Feste Höhe: die Tonnen füllen den übrigen Platz */
        .layout-fixed .gt-col .gt-pic, .layout-fixed.tall .gt-hero .gt-pic {
          flex: 1 1 0;
          min-height: 0;
          width: 100%;
          container-type: size;
        }
        .layout-fixed .gt-col .gt-svg, .layout-fixed.tall .gt-hero .gt-svg { height: 100%; }
        .layout-fixed .gt-col .gt-pic:before, .layout-fixed.tall .gt-hero .gt-pic:before { width: min(176cqw, 135cqh); }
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
      </style>
      <div class="probe"></div>
      <ha-card>
        ${content.html}
      </ha-card>
    `;
    this._fitKey = null;
    this._fit();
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
    uiHass = hass;
    this.shadowRoot.querySelectorAll("ha-form").forEach((form) => {
      form.hass = hass;
    });
  }

  _label(schemaItem) {
    const labels = {
      put_out: T('Tonne rausstellen'),
      show_dates: T('Datum anzeigen'),
      show_badges: T('Heute und Morgen Hinweis anzeigen'),
      animate: T('Animation aktivieren'),
      demo: T('Demo-Modus (Beispieldaten, ohne Sensoren)'),
      height: T('Feste Höhe in Pixel (leer = automatisch, in Abschnitten zählt die gezogene Größe)'),
      entity: T('Sensor'),
      name: T('Anzeigename'),
      color: T('Farbe (Hex, z. B. #2f6fbf)'),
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
      { name: "put_out", selector: { select: { mode: "dropdown", options: PUT_OUT } } },
      { name: "height", selector: { number: { min: 100, max: 1200, step: 10, mode: "box", unit_of_measurement: "px" } } },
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
        <strong>${T('Tonnen')}</strong>
        <div id="bins"></div>
        <button id="add">${T('Tonne hinzufügen')}</button>
      </div>
      <div class="version">${T('Version')} ${CARD_VERSION}</div>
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
          <span>${T("Tonne {n}", { n: index + 1 })}</span>
          <button class="remove" data-index="${index}">${T('Entfernen')}</button>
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
  get description() { return T('Zeigt groß, welche Tonne an welchem Tag rausmuss.'); },
  preview: false,
});

console.info(
  `%c WASTE-COLLECTION-SCHEDULE-CARD-BY-LUTARYM %c v${CARD_VERSION} `,
  "color: white; background: #2e7d32; font-weight: 700;",
  "color: #2e7d32; background: white; font-weight: 700;"
);
