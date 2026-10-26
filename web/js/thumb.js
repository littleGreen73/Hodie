// Miniatura de ejercicio: maniquí con el grupo muscular resaltado + icono del material.
// SVG generado en código (sin imágenes externas). Colores por clases CSS → respeta modo claro/oscuro.

const FRONT = ["Pecho", "Hombro", "Bíceps", "Antebrazo", "Abdomen", "Cuádriceps", "Aductores y abductores"];

// Partes del cuerpo: [músculo, forma]. Vista frontal y trasera en un lienzo de 60×100.
const SIL = `<circle cx="30" cy="9" r="6"/><rect x="27" y="14" width="6" height="5" rx="2"/>`;
const front = [
  ["Hombro", `<circle cx="17.5" cy="24" r="5"/><circle cx="42.5" cy="24" r="5"/>`],
  ["Pecho", `<ellipse cx="24.5" cy="27.5" rx="6.2" ry="4.6"/><ellipse cx="35.5" cy="27.5" rx="6.2" ry="4.6"/>`],
  ["Abdomen", `<rect x="24.5" y="33" width="11" height="17" rx="3"/>`],
  ["_", `<path d="M19 32 L24 33 L24 50 L20 49 Z"/><path d="M41 32 L36 33 L36 50 L40 49 Z"/>`],
  ["Bíceps", `<ellipse cx="14" cy="34" rx="3.3" ry="7"/><ellipse cx="46" cy="34" rx="3.3" ry="7"/>`],
  ["Antebrazo", `<ellipse cx="11.5" cy="48" rx="2.7" ry="7"/><ellipse cx="48.5" cy="48" rx="2.7" ry="7"/>`],
  ["_", `<rect x="21" y="50" width="18" height="7" rx="3"/>`],
  ["Cuádriceps", `<ellipse cx="25" cy="67" rx="5.2" ry="11"/><ellipse cx="35" cy="67" rx="5.2" ry="11"/>`],
  ["Aductores y abductores", `<ellipse cx="28.6" cy="61" rx="1.7" ry="5.5"/><ellipse cx="31.4" cy="61" rx="1.7" ry="5.5"/>`],
  ["_", `<ellipse cx="25" cy="87" rx="3.4" ry="8"/><ellipse cx="35" cy="87" rx="3.4" ry="8"/>`],
];
const back = [
  ["Hombro", `<circle cx="17.5" cy="24" r="5"/><circle cx="42.5" cy="24" r="5"/>`],
  ["Trapecio", `<path d="M22 21 Q30 15 38 21 L35 27 L30 30 L25 27 Z"/>`],
  ["Espalda", `<path d="M20 26 L28 29 L28 42 L22 40 Z"/><path d="M40 26 L32 29 L32 42 L38 40 Z"/>`],
  ["Lumbar", `<rect x="25.5" y="41" width="9" height="9" rx="2.5"/>`],
  ["Tríceps", `<ellipse cx="14" cy="34" rx="3.3" ry="7"/><ellipse cx="46" cy="34" rx="3.3" ry="7"/>`],
  ["Antebrazo", `<ellipse cx="11.5" cy="48" rx="2.7" ry="7"/><ellipse cx="48.5" cy="48" rx="2.7" ry="7"/>`],
  ["Glúteo", `<ellipse cx="25.5" cy="55" rx="5.2" ry="5"/><ellipse cx="34.5" cy="55" rx="5.2" ry="5"/>`],
  ["Isquiotibiales", `<ellipse cx="25" cy="69" rx="4.8" ry="9"/><ellipse cx="35" cy="69" rx="4.8" ry="9"/>`],
  ["Gemelos", `<ellipse cx="25" cy="87" rx="3.6" ry="7.5"/><ellipse cx="35" cy="87" rx="3.6" ry="7.5"/>`],
];

// Iconos de material dentro de un círculo (centro 0,0, ~ ±7)
const EQUIP = {
  barra: `<path d="M-8 0H8M-6-3.5V3.5M6-3.5V3.5M-4.5-2.5V2.5M4.5-2.5V2.5"/>`,
  mancuerna: `<path d="M-4 0H4M-6.5-3V3M-4.5-3V3M4.5-3V3M6.5-3V3"/>`,
  kettlebell: `<path d="M-3.5-2.5a3.5 3 0 0 1 7 0"/><circle cx="0" cy="2" r="4.2"/>`,
  maquina: `<path d="M-6 7V-7H6V7M-6-4H6"/><rect x="-3" y="-1" width="6" height="2.2"/><rect x="-3" y="2.6" width="6" height="2.2"/>`,
  polea: `<circle cx="0" cy="-4.5" r="2.4"/><path d="M0-2V3M-2.5 3H2.5M-5-7H5"/><rect x="-1.8" y="4" width="3.6" height="3"/>`,
  disco: `<circle cx="0" cy="0" r="6"/><circle cx="0" cy="0" r="1.6"/>`,
  corporal: `<circle cx="0" cy="-4.8" r="2"/><path d="M0-2.5V2.5M-4.5-1H4.5M0 2.5L-3 7M0 2.5L3 7"/>`,
  cardio: `<path d="M0 5.5C-7 1-6.5-5 -3-5.5C-1.3-5.8 0-4.5 0-3.5C0-4.5 1.3-5.8 3-5.5C6.5-5 7 1 0 5.5Z"/>`,
  balon: `<circle cx="0" cy="0" r="5.5"/><path d="M-5.5 0H5.5M0-5.5C-2.5-2 -2.5 2 0 5.5"/>`,
  banco: `<path d="M-7-1H7M-5-1V5M5-1V5"/>`,
  goma: `<path d="M-6 4C-6-6 6-6 6 4"/>`,
};
function equipKey(equip = "", group = "") {
  const e = equip.toLowerCase();
  if (group === "Cardio") return "cardio";
  if (/máquina|maquina|contractora|multipower|prensa|ghr|ghd/.test(e)) return "maquina";
  if (/polea/.test(e)) return "polea";
  if (/kettlebell/.test(e)) return "kettlebell";
  if (/mancuerna/.test(e)) return "mancuerna";
  if (/barra|landmine/.test(e)) return "barra";
  if (/disco|cinturón|saco|trineo/.test(e)) return "disco";
  if (/balón|balon/.test(e)) return "balon";
  if (/banco|cajón|paralelas/.test(e)) return "banco";
  if (/goma|cuerda|comba/.test(e)) return "goma";
  return "corporal";
}

const cache = new Map();
/** Devuelve el SVG (string) de la miniatura. size = alto en px. */
export function thumb(group, equip, size = 52) {
  const key = `${group}|${equip}|${size}`;
  if (cache.has(key)) return cache.get(key);
  const all = group === "Full body";
  const view = FRONT.includes(group) || all || group === "Cardio" || !group ? front : back;
  const parts = view.map(([m, d]) => `<g class="${m === group || (all && m !== "_") ? "th-on" : "th-off"}">${d}</g>`).join("");
  const ek = equipKey(equip, group);
  const svg = `<svg class="thumb" width="${Math.round(size * 0.8)}" height="${size}" viewBox="0 0 80 100" role="img" aria-label="${group || "Ejercicio"}${equip ? " · " + equip : ""}">
    <rect width="80" height="100" rx="12" class="th-bg"/>
    <g transform="translate(4 2)"><g class="th-off">${SIL}</g>${parts}</g>
    <g transform="translate(64 84)"><circle r="12.5" class="th-badge"/><g class="th-ico">${EQUIP[ek]}</g></g></svg>`;
  cache.set(key, svg);
  return svg;
}
