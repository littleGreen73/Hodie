// Diario (línea de tiempo, portada, reflexión estoica, ánimo, notas, recuerdos) y planificador (tareas y hábitos).
import { db, put, remove, uid } from "./store.js";
import { WORDS, QUOTES, PROMPTS } from "./words.js";

/* ---------- utilidades ---------- */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const dayKey = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
export const today = () => dayKey(new Date());
const parse = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return dayKey(d); };
const dow = (k) => (parse(k).getDay() + 6) % 7; // 0 = lunes
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const fmtLong = (k) => cap(parse(k).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" }));
const fmtYear = (k) => parse(k).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
const hash = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
const svg = (d, cls = "") => `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${d}</svg>`;
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l4 4 10-10"/></svg>';

let ctx = { toast: () => {}, render: () => {} };
export function setupLife(c) { ctx = c; }
export const lui = { hoyView: "hoy", weekOff: 0, diaryView: "dia", diaryDay: today(), calMonth: today().slice(0, 7), noteTag: null, q: "", progView: "cuerpo" };

/* ---------- datos derivados ---------- */
const entry = (k) => db.days.find((d) => d.id === k);
function saveEntry(k, patch) { const e = entry(k) || { id: k, day: k, factors: [] }; put("days", { ...e, ...patch }); }
const healthOf = (k) => db.health.find((h) => String(h.day).slice(0, 10) === k);
const workoutsOn = (k) => db.workouts.filter((w) => dayKey(w.started_at) === k);
const bodyOn = (k) => db.body.filter((b) => dayKey(b.measured_at) === k);

/* ---------- palabra del día ---------- */
function dayIndex(k) { const d = parse(k); return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5) + d.getFullYear() * 7; }
export function viewWord(k = today()) {
  const i = dayIndex(k), [w, lang, mean] = WORDS[i % WORDS.length], [q, a] = QUOTES[(i * 5) % QUOTES.length];
  return `<section class="wod"><span class="label">Palabra del día · ${esc(lang)}</span><div class="w">${esc(w)}</div><div class="m">${esc(mean)}</div>
    <div class="qq">“${esc(q)}” <span>— ${esc(a)}</span></div></section>`;
}

/* ---------- ánimo y reflexión ---------- */
const MOODS = [["Muy mal", "var(--red)"], ["Mal", "var(--orange)"], ["Normal", "var(--yellow)"], ["Bien", "var(--teal)"], ["Genial", "var(--green)"]];
const FACTORS = ["sueño", "gym", "trabajo", "familia", "amigos", "salud", "comida", "tiempo libre", "estrés"];
const face = (i, c) => `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="${c}"/><circle cx="11.5" cy="13" r="1.8" fill="#000" opacity=".55"/><circle cx="20.5" cy="13" r="1.8" fill="#000" opacity=".55"/><path d="${["M10 23 Q16 17 22 23", "M10 22 Q16 19 22 22", "M10 21 H22", "M10 20 Q16 23 22 20", "M9 19 Q16 26 23 19"][i]}" stroke="#000" stroke-opacity=".55" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
function moodPicker(k) {
  const e = entry(k) || {}, m = e.mood;
  return `<div class="moods">${MOODS.map(([n, c], i) => `<button class="mood" style="--mc:${c}" data-a="lf-mood" data-id="${i}" data-k="${k}" aria-pressed="${m === i}">${face(i, c)}${n}</button>`).join("")}</div>
    ${m !== null && m !== undefined ? `<div class="chips">${FACTORS.map((f) => `<button class="chip ${(e.factors || []).includes(f) ? "on" : ""}" data-a="lf-factor" data-id="${f}" data-k="${k}">${f}</button>`).join("")}</div>` : ""}`;
}
export function reflStreak() { let n = 0, k = entry(today())?.intent ? today() : addDays(today(), -1); while (entry(k)?.intent) { n++; k = addDays(k, -1); } return n; }
export function viewMorning(k = today()) {
  const e = entry(k);
  if (e?.intent) return `<section class="refl"><div class="row between"><h3>Mañana</h3><span class="done-row">✓ ${reflStreak()} días de racha</span></div>
    <div class="qa"><b>Intención</b><p>${esc(e.intent)}</p></div>${e.grat ? `<div class="qa"><b>Agradezco</b><p>${esc(e.grat)}</p></div>` : ""}
    <span class="label">¿Cómo estás?</span>${moodPicker(k)}</section>`;
  if (k !== today()) return "";
  return `<section class="refl"><div class="row between"><h3>Buenos días</h3><button class="btn" data-a="lf-breath" style="min-height:36px;padding:6px 12px;font-size:14px">Respirar 1 min</button></div>
    <span class="label">¿Cómo te levantas?</span>${moodPicker(k)}
    <label class="field"><span>Mi intención para hoy</span><input id="lf-amI" placeholder="Ej.: entrenar bien y desconectar pronto"></label>
    <label class="field"><span>Hoy agradezco</span><input id="lf-amG" placeholder="Ej.: un café tranquilo"></label>
    <button class="btn primary" data-a="lf-saveAm">Guardar reflexión</button></section>`;
}
export function viewEvening(k = today()) {
  const e = entry(k), prompt = PROMPTS[dayIndex(k) % PROMPTS.length];
  if (e?.good || e?.impr) return `<section class="refl"><div class="row between"><h3>Noche</h3><span class="done-row">✓ Día cerrado</span></div>
    <div class="prompt muted">${esc(prompt)}</div>
    ${e.good ? `<div class="qa"><b>Lo que salió bien</b><p>${esc(e.good)}</p></div>` : ""}${e.impr ? `<div class="qa"><b>Para mejorar</b><p>${esc(e.impr)}</p></div>` : ""}</section>`;
  if (k !== today()) return "";
  return `<section class="refl"><h3>Revisión de la noche</h3><div class="prompt">${esc(prompt)}</div>
    <label class="field"><span>¿Qué salió bien hoy?</span><textarea id="lf-pmG" rows="2"></textarea></label>
    <label class="field"><span>¿Qué harías mejor?</span><textarea id="lf-pmI" rows="2"></textarea></label>
    <span class="small muted">Elige la portada del día con la ★ en Diario.</span>
    <button class="btn primary" data-a="lf-savePm">Cerrar el día</button></section>`;
}

/* ---------- planificador ---------- */
const AREAS = ["Trabajo", "Personal", "Proyectos", "Casa", "Salud"];
const ck = (pressed, a, id, color, extra = "") => `<button class="ck" style="--c:${color || "var(--green)"}" aria-pressed="${pressed}" data-a="${a}" data-id="${esc(id)}" ${extra} aria-label="Marcar">${CHECK}</button>`;
function taskRow(t, overdue) {
  return `<div class="item ${t.done ? "done" : ""}">${ck(!!t.done, "lf-task", t.id)}<div class="grow min0"><div class="t">${esc(t.title)}</div><div class="small muted">${overdue ? "Del " + parse(t.day).toLocaleDateString("es-ES", { weekday: "long" }) + " · " : ""}${esc(t.area || "")}</div></div>
    ${overdue ? `<button class="move" data-a="lf-toToday" data-id="${esc(t.id)}">A hoy</button>` : t.time ? `<span class="time">${esc(t.time)}</span>` : `<button class="move" data-a="lf-toTomorrow" data-id="${esc(t.id)}">Mañana ›</button>`}</div>`;
}
export function viewPriorities() {
  const pr = db.tasks.filter((t) => t.day === today() && t.prio);
  return `<section class="stack"><span class="label">Las 3 importantes</span><div class="list prio">${[1, 2, 3].map((n) => { const t = pr.find((x) => x.prio === n);
    return t ? `<div class="item ${t.done ? "done" : ""}"><span class="n">${n}</span><div class="grow min0"><div class="t">${esc(t.title)}</div><div class="small muted">${t.time ? esc(t.time) + " · " : ""}${esc(t.area || "")}</div></div>${ck(!!t.done, "lf-task", t.id)}</div>`
      : `<button class="item" data-a="lf-newTask" data-id="${n}"><span class="n">${n}</span><span class="muted">Añadir prioridad</span></button>`; }).join("")}</div></section>`;
}
export function viewPlan() {
  const tk = db.tasks.filter((t) => t.day === today() && !t.prio).sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
  const pending = db.tasks.filter((t) => t.day < today() && !t.done);
  return `${pending.length ? `<section class="stack"><div class="row between"><span class="label">Pendiente de días anteriores</span><button class="move" data-a="lf-moveAll">Pasar todo a hoy</button></div><div class="list">${pending.map((t) => taskRow(t, true)).join("")}</div></section>` : ""}
    <section class="stack"><span class="label">Plan del día</span><div class="list">${tk.map((t) => taskRow(t)).join("") || `<div class="item small muted">Sin más tareas por hoy</div>`}</div>
    <button class="btn" data-a="lf-newTask" data-id="0">Añadir tarea</button></section>`;
}
export function viewWeek() {
  const start = addDays(addDays(today(), -dow(today())), lui.weekOff * 7), end = addDays(start, 6);
  const f = (k) => parse(k).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  let out = `<div class="row between"><button class="icon" data-a="lf-wprev" aria-label="Semana anterior">‹</button><b>${f(start)} – ${f(end)}</b><button class="icon" data-a="lf-wnext" aria-label="Semana siguiente">›</button></div>`;
  for (let i = 0; i < 7; i++) {
    const k = addDays(start, i), tk = db.tasks.filter((t) => t.day === k).sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
    out += `<section class="list wday ${k === today() ? "today" : ""}"><div class="wh"><b>${esc(cap(parse(k).toLocaleDateString("es-ES", { weekday: "long", day: "numeric" })))}${k === today() ? " · hoy" : ""}</b>
      <span class="dots" aria-label="Hábitos cumplidos">${db.habits.map((h) => `<i class="${habitDone(h, k) ? "on" : ""}"></i>`).join("")}</span></div>
      ${tk.length ? tk.map((t) => `<div class="item ${t.done ? "done" : ""}">${ck(!!t.done, "lf-task", t.id)}<div class="grow min0"><div class="t">${esc(t.title)}</div><div class="small muted">${esc(t.area || "")}</div></div>${t.time ? `<span class="time">${esc(t.time)}</span>` : ""}</div>`).join("") : `<div class="item small muted">Sin tareas</div>`}</section>`;
  }
  return out + `<button class="btn" data-a="lf-newTask" data-id="0">Añadir tarea</button>`;
}

/* ---------- hábitos ---------- */
const HICONS = {
  gym: '<path d="M3 10h3v4H3zM18 10h3v4h-3zM6 7h3v10H6zM15 7h3v10h-3zM9 12h6"/>', water: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',
  book: '<path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/>', moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="M11 21l2-6-3-3 1-5 4 3h3M10 12l-3 3"/>', mind: '<circle cx="12" cy="12" r="8"/><path d="M8 12h8"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M4 4l16 16"/>',
};
const AUTO = { gym: "Entreno", sleep7: "Apple Salud", steps10k: "Apple Salud" };
const hc = (h) => `var(--${h.color || "green"})`;
export function habitDone(h, k) {
  if (h.auto === "gym" && workoutsOn(k).length) return true;
  if (h.auto === "sleep7" && Number(healthOf(k)?.sleep_h) >= 7) return true;
  if (h.auto === "steps10k" && Number(healthOf(k)?.steps) >= 10000) return true;
  return !!db.habitLogs.find((l) => l.id === `${h.id}:${k}` && l.done);
}
function toggleHabit(h, k) { const id = `${h.id}:${k}`, cur = db.habitLogs.find((l) => l.id === id); put("habitLogs", { id, habit_id: h.id, day: k, done: !(cur?.done) }); }
// Hábitos diarios: racha en días. Hábitos de "X veces por semana": racha en semanas que cumplen el objetivo.
const weekly = (h) => Number(h.target) < 7;
function weekHits(h, monday) { let n = 0; for (let i = 0; i < 7; i++) { const k = addDays(monday, i); if (k <= today() && habitDone(h, k)) n++; } return n; }
function hStreak(h) {
  if (weekly(h)) { let mon = addDays(today(), -dow(today())), n = 0; if (weekHits(h, mon) >= h.target) n++; mon = addDays(mon, -7); while (weekHits(h, mon) >= h.target && n < 200) { n++; mon = addDays(mon, -7); } return n; }
  let n = 0, k = habitDone(h, today()) ? today() : addDays(today(), -1); while (habitDone(h, k) && n < 1000) { n++; k = addDays(k, -1); } return n;
}
function hBest(h) {
  let best = 0, cur = 0;
  if (weekly(h)) { const mon0 = addDays(today(), -dow(today())); for (let w = 52; w >= 0; w--) { if (weekHits(h, addDays(mon0, -7 * w)) >= h.target) { cur++; best = Math.max(best, cur); } else if (w > 0) cur = 0; } return best; }
  for (let i = 365; i >= 0; i--) { if (habitDone(h, addDays(today(), -i))) { cur++; best = Math.max(best, cur); } else cur = 0; } return best;
}
const sUnit = (h, n) => (weekly(h) ? (n === 1 ? "semana" : "semanas") : (n === 1 ? "día" : "días"));
function hRate(h) { let n = 0; for (let i = 0; i < 30; i++) if (habitDone(h, addDays(today(), -i))) n++; return Math.round((n / 30) * 100); }
function hWeek(h) { const s = addDays(today(), -dow(today())); let n = 0; for (let i = 0; i < 7; i++) if (habitDone(h, addDays(s, i))) n++; return n; }
const hIcon = (h, size = 30) => `<span class="hico" style="background:${hc(h)};width:${size}px;height:${size}px">${svg(HICONS[h.icon] || HICONS.mind)}</span>`;
export function viewHabitsToday() {
  if (!db.habits.length) return `<section class="stack"><span class="label">Hábitos</span><div class="empty"><b>Crea tus hábitos</b><span class="small muted">Entrenar, leer, beber agua… En Progreso › Hábitos.</span></div></section>`;
  const done = db.habits.filter((h) => habitDone(h, today())).length;
  return `<section class="stack"><span class="label">Hábitos de hoy · ${done}/${db.habits.length}</span><div class="list">${db.habits.map((h) => `<div class="item">${hIcon(h)}
    <div class="grow min0"><div class="t">${esc(h.name)}</div><div class="small muted">${hStreak(h)} ${sUnit(h, hStreak(h))} de racha · ${hWeek(h)}/${h.target} esta semana${h.auto ? ` <span class="tag auto">auto</span>` : ""}</div></div>
    ${ck(habitDone(h, today()), "lf-habit", h.id, hc(h))}</div>`).join("")}</div></section>`;
}
function heatmap(h) {
  const weeks = 26, cell = 11, gap = 2, start = addDays(addDays(today(), -dow(today())), -(weeks - 1) * 7);
  let r = "";
  for (let w = 0; w < weeks; w++) for (let d = 0; d < 7; d++) { const k = addDays(start, w * 7 + d); if (k > today()) continue;
    r += `<rect x="${w * (cell + gap)}" y="${d * (cell + gap)}" width="${cell}" height="${cell}" rx="2.5" fill="${habitDone(h, k) ? hc(h) : "var(--track)"}"/>`; }
  return `<div class="heat"><svg width="${weeks * (cell + gap)}" height="${7 * (cell + gap)}" role="img" aria-label="Últimos 6 meses de ${esc(h.name)}">${r}</svg></div><span class="small muted">Últimos 6 meses</span>`;
}
export function viewHabitsProgress() {
  return db.habits.map((h) => { const s = addDays(today(), -dow(today()));
    return `<section class="card stack"><div class="row gap">${hIcon(h, 36)}<div class="grow min0"><b>${esc(h.name)}</b><div class="small muted">${h.target === 7 ? "Todos los días" : h.target + " veces por semana"}${h.auto ? ` · <span class="tag auto">auto · ${esc(AUTO[h.auto] || "")}</span>` : ""}</div></div>
      <button class="icon" data-a="lf-delHabit" data-id="${esc(h.id)}" aria-label="Borrar hábito">×</button></div>
      <div class="week7">${["L", "M", "X", "J", "V", "S", "D"].map((n, i) => { const k = addDays(s, i);
        return `<button style="--c:${hc(h)}" class="${habitDone(h, k) ? "on" : ""} ${k === today() ? "today" : ""}" ${k > today() ? "disabled" : `data-a="lf-hday" data-id="${esc(h.id)}" data-k="${k}"`} aria-label="${n}">${n}</button>`; }).join("")}</div>
      <div class="grid3 center"><div><b class="mid">${hStreak(h)}</b><div class="small muted">${sUnit(h, 2)} de racha</div></div><div><b class="mid">${hBest(h)}</b><div class="small muted">mejor racha</div></div><div><b class="mid">${hRate(h)} %</b><div class="small muted">30 días</div></div></div>
      ${heatmap(h)}</section>`; }).join("") + `<button class="btn" data-a="lf-newHabit">Nuevo hábito</button>`;
}

/* ---------- ánimo: análisis ---------- */
export function viewMoodProgress() {
  const ks = db.days.filter((d) => d.mood !== null && d.mood !== undefined && d.id !== today()).map((d) => d.id);
  if (ks.length < 7) return `<div class="empty"><b>Aún pocos datos</b><span class="small muted">Con una semana registrando tu ánimo por la mañana verás aquí qué te sienta bien.</span></div>`;
  const avg = (arr) => arr.length ? arr.reduce((a, k) => a + entry(k).mood, 0) / arr.length : 0;
  const gym = ks.filter((k) => workoutsOn(k).length), nogym = ks.filter((k) => !gym.includes(k));
  const sl = ks.filter((k) => Number(healthOf(k)?.sleep_h) >= 7), nosl = ks.filter((k) => healthOf(k)?.sleep_h && !sl.includes(k));
  const pct = (a, b) => (a.length && b.length ? Math.round(((avg(a) - avg(b)) / (avg(b) || 1)) * 100) : null);
  const last = []; for (let i = 29; i >= 0; i--) last.push(addDays(today(), -i));
  const fx = {}; ks.forEach((k) => (entry(k).factors || []).forEach((f) => { (fx[f] ||= []).push(k); }));
  const best = Object.entries(fx).filter(([, v]) => v.length >= 3).map(([f, v]) => [f, avg(v)]).sort((a, b) => b[1] - a[1])[0];
  const ins = (v, t) => (v === null ? "" : `<div class="insight"><span class="bigp">${v >= 0 ? "+" : ""}${v} %</span><span>${t}</span></div>`);
  return `<section class="stack"><span class="label">Tu ánimo · 30 días</span><div class="card stack">
      <div class="bars" role="img" aria-label="Ánimo de los últimos 30 días">${last.map((k) => { const m = entry(k)?.mood; return m === null || m === undefined ? `<i style="--mc:var(--track);height:4px"></i>` : `<i style="--mc:${MOODS[m][1]};height:${20 + m * 17}%"></i>`; }).join("")}</div>
      <div class="row between small muted"><span>hace 30 días</span><span>hoy</span></div></div></section>
    <section class="stack"><span class="label">Lo que te sienta bien</span><div class="card stack">
      ${ins(pct(gym, nogym), "de mejor ánimo los días que entrenas.")}${ins(pct(sl, nosl), "de mejor ánimo cuando duermes 7 h o más.")}
      ${best ? `<div class="insight"><span class="bigp">${esc(best[0])}</span><span>es lo que más se repite en tus mejores días.</span></div>` : ""}
      <div class="insight"><span class="bigp">${reflStreak()}</span><span>días seguidos con la reflexión de la mañana.</span></div></div></section>`;
}

/* ---------- diario: línea de tiempo, portada, calendario, notas, recuerdos ---------- */
const TYPES = {
  foto: ["var(--blue)", '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'],
  evento: ["var(--red)", '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>'],
  lugar: ["var(--green)", '<path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>'],
  nota: ["var(--orange)", '<path d="M4 20h4L19 9l-4-4L4 16z"/>'],
  entreno: ["var(--red)", HICONS.gym], sueno: ["var(--indigo)", HICONS.moon], peso: ["var(--purple)", '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9l3 3 3-3"/>'],
  pasos: ["var(--teal)", HICONS.walk],
};
// Foto de ejemplo dibujada (solo la usa la demo; en la app real llega photo_url desde el Atajo)
function demoPhoto(id, scene) {
  const h = hash(id), sky = { playa: "hsl(200 70% 75%)", monte: "hsl(205 55% 70%)", ciudad: "hsl(215 30% 70%)", atardecer: "hsl(20 85% 65%)", noche: "hsl(235 45% 22%)", campo: "hsl(195 60% 78%)" }[scene] || "hsl(210 50% 70%)";
  const g = { playa: "hsl(42 65% 72%)", monte: "hsl(140 25% 38%)", ciudad: "hsl(220 10% 45%)", atardecer: "hsl(280 30% 30%)", noche: "hsl(240 25% 12%)", campo: "hsl(95 40% 45%)" }[scene] || "hsl(100 30% 40%)";
  let fg = "";
  if (scene === "monte") fg = `<path d="M0 150 L${70 + h % 40} 70 L160 150 Z" fill="hsl(150 15% 30%)"/><path d="M110 150 L${200 + h % 30} 60 L320 150 Z" fill="hsl(150 18% 25%)"/>`;
  if (scene === "ciudad") fg = [0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${i * 46}" y="${80 + ((h >> i) % 40)}" width="40" height="160" fill="hsl(220 12% ${30 + i * 4}%)"/>`).join("");
  if (scene === "playa") fg = `<rect y="120" width="320" height="30" fill="hsl(195 70% 50%)"/>`;
  return `<svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="240" fill="${sky}"/><circle cx="${50 + (h % 200)}" cy="${scene === "atardecer" ? 110 : 45}" r="${scene === "atardecer" ? 26 : 16}" fill="${scene === "noche" ? "hsl(50 30% 90%)" : "hsl(45 95% 65%)"}"/><rect y="150" width="320" height="90" fill="${g}"/>${fg}</svg>`;
}
const photoOf = (m) => (m.photo_url ? `<img src="${esc(m.photo_url)}" alt="" loading="lazy">` : demoPhoto(m.id, m.scene));
export function timeline(k) {
  const ev = db.moments.filter((m) => String(m.day).slice(0, 10) === k).map((m) => ({ ...m, kind: "moment" }));
  workoutsOn(k).forEach((w) => ev.push({ id: "w:" + w.id, type: "entreno", time: new Date(w.started_at).toTimeString().slice(0, 5), title: w.routine_name, sub: `${w.mode_name || ""} · ${Math.round(w.volume_kg || 0).toLocaleString("es-ES")} kg` }));
  bodyOn(k).slice(0, 1).forEach((b) => ev.push({ id: "b:" + b.id, type: "peso", time: new Date(b.measured_at).toTimeString().slice(0, 5), title: `${Number(b.weight_kg).toLocaleString("es-ES")} kg`, sub: b.body_fat_pct ? `Grasa ${Number(b.body_fat_pct).toLocaleString("es-ES")} %` : "Báscula" }));
  const h = healthOf(k);
  if (h?.sleep_h) ev.push({ id: "s:" + k, type: "sueno", time: "07:00", title: `${Math.floor(h.sleep_h)} h ${Math.round((h.sleep_h % 1) * 60)} min de sueño`, sub: "Apple Salud" });
  return ev.sort((a, b) => (a.time || "").localeCompare(b.time || ""));
}
const coverOf = (k) => { const id = entry(k)?.cover_id; return id ? timeline(k).find((e) => e.id === id) : null; };
function coverBlock(k) {
  const c = coverOf(k);
  if (!c) return k === today() ? `<div class="card stack"><b>Elige la portada del día</b><span class="small muted">Toca la ★ de una foto, evento, nota o entreno. Es el momento que quedará en tu libro del año.</span></div>` : "";
  if (c.type === "foto") return `<div class="cover"><div class="art">${photoOf(c)}</div><span class="ctag">Portada del día</span><div class="cap"><b>${esc(c.comment || c.title)}</b><span class="small">${esc(c.time || "")}</span></div></div>`;
  return `<div class="cover text"><span class="label">Portada del día</span><div class="q">${esc(c.comment || c.title)}</div></div>`;
}
const ico = (t) => `<span class="tico" style="background:${TYPES[t]?.[0] || "var(--accent)"}">${svg(TYPES[t]?.[1] || "")}</span>`;
function viewDay(k) {
  const tl = timeline(k), cov = entry(k)?.cover_id, h = healthOf(k), memos = db.memos.filter((m) => String(m.day).slice(0, 10) === k);
  return `<div class="row between"><button class="icon" data-a="lf-dprev" aria-label="Día anterior">‹</button><div class="center"><span class="small muted">${k === today() ? "Hoy" : parse(k).getFullYear()}</span><div><b>${esc(fmtLong(k))}</b></div></div>
      <button class="icon" data-a="lf-dnext" aria-label="Día siguiente" ${k >= today() ? "disabled" : ""}>›</button></div>
    ${viewWord(k)}${coverBlock(k)}
    <div class="grid4 center">${[[h?.steps ? Number(h.steps).toLocaleString("es-ES") : "–", "pasos"], [tl.filter((e) => e.type === "foto").length, "fotos"], [workoutsOn(k).length, "entrenos"], [entry(k)?.mood !== undefined && entry(k)?.mood !== null ? MOODS[entry(k).mood][0] : "–", "ánimo"]].map(([v, l]) => `<div class="card mini"><b>${v}</b><span class="small muted">${l}</span></div>`).join("")}</div>
    <section class="stack"><span class="label">Línea de tiempo</span><div class="list tl">${tl.map((e) => `<div class="ev ${cov === e.id ? "cov" : ""}"><span class="t num">${esc(e.time || "")}</span>${ico(e.type)}
      <div class="grow min0"><b>${esc(e.title)}</b><div class="small muted">${esc(e.sub || "")}</div>${e.type === "foto" ? `<div class="ph">${photoOf(e)}</div>` : ""}
        ${e.comment ? `<div class="cm">${esc(e.comment)}</div>` : ""}${(e.tags || []).length ? `<div class="tags">${e.tags.map((t) => `<span class="tg">#${esc(t)}</span>`).join("")}</div>` : ""}
        ${e.kind === "moment" ? `<button class="chip sm" data-a="lf-comment" data-id="${esc(e.id)}">${e.comment ? "Editar comentario" : "Comentar"}</button>` : ""}</div>
      ${["foto", "evento", "nota", "lugar", "entreno"].includes(e.type) ? `<button class="star" data-a="lf-cover" data-id="${esc(e.id)}" data-k="${k}" aria-pressed="${cov === e.id}" aria-label="Elegir como portada"><svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg></button>` : "<span></span>"}</div>`).join("")
      || `<div class="item small muted">Aún no hay momentos. Las fotos, el sueño y los pasos llegan solos con el Atajo de cada noche.</div>`}</div></section>
    ${memos.length ? `<section class="stack"><span class="label">Notas del día</span>${memos.map(memoCard).join("")}</section>` : ""}
    ${k === today() ? "" : viewMorning(k) + viewEvening(k)}${onThisDay(k)}`;
}
function memCard(k) {
  const c = coverOf(k), n = timeline(k).length;
  const art = c?.type === "foto" ? `<div class="art">${photoOf(c)}</div>` : `<div class="art txt">${esc((c?.title || "Un día tranquilo").slice(0, 60))}</div>`;
  return `<button class="mem" data-a="lf-goto" data-id="${k}">${art}<div class="min0"><b>${esc(fmtYear(k))}</b><div class="small muted">${esc(c ? (c.comment || c.title) : "Sin portada")}</div><div class="small muted">${n} momentos</div></div></button>`;
}
function onThisDay(k) {
  const out = []; for (let y = 1; y <= 5; y++) { const d = parse(k); d.setFullYear(d.getFullYear() - y); const kk = dayKey(d); if (timeline(kk).length || entry(kk)) out.push(kk); }
  return out.length ? `<section class="stack"><span class="label">Tal día como hoy</span>${out.map(memCard).join("")}</section>` : "";
}
function viewCalendar() {
  const [y, m] = lui.calMonth.split("-").map(Number), first = new Date(y, m - 1, 1), n = new Date(y, m, 0).getDate(), off = (first.getDay() + 6) % 7;
  const cells = []; for (let i = 0; i < off; i++) cells.push(`<span class="cell empty"></span>`);
  for (let d = 1; d <= n; d++) { const k = dayKey(new Date(y, m - 1, d)), c = coverOf(k);
    cells.push(k > today() ? `<span class="cell plain" style="opacity:.35"><span class="n">${d}</span></span>`
      : `<button class="cell ${k === today() ? "today" : ""} ${c?.type === "foto" ? "" : "plain"}" data-a="lf-goto" data-id="${k}" aria-label="${esc(fmtLong(k))}">${c?.type === "foto" ? photoOf(c) : c ? `<span class="tx">${esc(c.title)}</span>` : ""}<span class="n">${d}</span></button>`); }
  const covered = db.days.filter((e) => e.id.startsWith(lui.calMonth) && e.cover_id).length;
  return `<div class="row between"><button class="icon" data-a="lf-mprev" aria-label="Mes anterior">‹</button><div class="center"><b>${esc(cap(first.toLocaleDateString("es-ES", { month: "long", year: "numeric" })))}</b><div class="small muted">${covered} días con portada</div></div>
      <button class="icon" data-a="lf-mnext" aria-label="Mes siguiente" ${lui.calMonth >= today().slice(0, 7) ? "disabled" : ""}>›</button></div>
    <div class="cal">${["L", "M", "X", "J", "V", "S", "D"].map((d) => `<span class="h">${d}</span>`).join("")}${cells.join("")}</div>`;
}
function memoCard(m) { return `<div class="card stack" style="gap:6px"><div>${esc(m.text)}</div>${(m.tags || []).length ? `<div class="tags">${m.tags.map((t) => `<span class="tg">#${esc(t)}</span>`).join("")}</div>` : ""}<div class="small muted">${esc(fmtYear(String(m.day).slice(0, 10)))}</div></div>`; }
function memoList() {
  const q = lui.q.toLowerCase();
  return db.memos.filter((m) => (!lui.noteTag || (m.tags || []).includes(lui.noteTag)) && (!q || m.text.toLowerCase().includes(q))).sort((a, b) => String(b.day).localeCompare(String(a.day))).map(memoCard).join("") || `<div class="card small muted">No hay notas con ese filtro.</div>`;
}
function viewNotes() {
  const tags = [...new Set(db.memos.flatMap((m) => m.tags || []))].sort();
  return `<div class="row gap"><input id="lf-q" type="search" placeholder="Buscar en tus notas" value="${esc(lui.q)}" data-c="lf-q"><button class="icon" data-a="lf-newMemo" aria-label="Nueva nota">+</button></div>
    <div class="chips"><button class="chip ${!lui.noteTag ? "on" : ""}" data-a="lf-tag" data-id="">Todas</button>${tags.map((t) => `<button class="chip ${lui.noteTag === t ? "on" : ""}" data-a="lf-tag" data-id="${esc(t)}">#${esc(t)}</button>`).join("")}</div>
    <div class="stack" id="lf-memos">${memoList()}</div>`;
}
function viewMemories() {
  const fav = db.days.filter((e) => e.cover_id && e.id.startsWith(today().slice(0, 4))).map((e) => e.id).filter((k) => coverOf(k)?.type === "foto").slice(-4).reverse();
  return `${onThisDay(today()) || `<div class="card small muted">A partir del segundo año verás aquí lo que hacías tal día como hoy.</div>`}
    <section class="stack"><span class="label">Hace un mes</span>${memCard(addDays(today(), -30))}</section>
    ${fav.length ? `<section class="stack"><span class="label">Momentos favoritos de este año</span>${fav.map(memCard).join("")}</section>` : ""}`;
}
const seg = (cur, items, a) => `<div class="seg" role="tablist">${items.map(([k, l]) => `<button role="tab" class="${cur === k ? "on" : ""}" data-a="${a}" data-id="${k}" aria-selected="${cur === k}">${l}</button>`).join("")}</div>`;
export function viewDiario() {
  return `${seg(lui.diaryView, [["dia", "Día"], ["cal", "Calendario"], ["notas", "Notas"], ["rec", "Recuerdos"]], "lf-dview")}
    ${({ dia: () => viewDay(lui.diaryDay), cal: viewCalendar, notas: viewNotes, rec: viewMemories })[lui.diaryView]()}`;
}
export const segHoy = () => seg(lui.hoyView, [["hoy", "Hoy"], ["semana", "Semana"]], "lf-hview");
export const segProg = () => seg(lui.progView, [["cuerpo", "Cuerpo"], ["habitos", "Hábitos"], ["animo", "Ánimo"]], "lf-pview");

/* ---------- hojas ---------- */
function sheet(html, onSave) {
  const root = $("#sheetRoot");
  root.innerHTML = `<div class="sheet" id="sh"><div class="panel" role="dialog" aria-modal="true">${html}<div class="grid2"><button class="btn" data-s="cancel">Cancelar</button><button class="btn primary" data-s="save">Guardar</button></div></div></div>`;
  const close = () => (root.innerHTML = "");
  root.querySelector("#sh").addEventListener("click", (ev) => {
    if (ev.target.id === "sh" || ev.target.dataset.s === "cancel") close();
    if (ev.target.dataset.s === "save" && onSave() !== false) close();
    const sg = ev.target.closest("[data-seg]"); if (sg) sg.parentElement.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === sg));
  });
  root.querySelector("input,textarea")?.focus();
}
const parseTags = (s) => s.split(/[,\s#]+/).map((t) => t.trim().toLowerCase()).filter(Boolean);
function newTask(prio) {
  sheet(`<h2>${prio ? "Prioridad " + prio : "Nueva tarea"}</h2><input id="sh-t" placeholder="¿Qué tienes que hacer?">
    <div class="grid2"><input id="sh-h" type="time" aria-label="Hora"><select id="sh-a" aria-label="Área">${AREAS.map((a) => `<option>${a}</option>`).join("")}</select></div>
    <div class="seg"><button data-seg="0" class="on" type="button">Hoy</button><button data-seg="1" type="button">Mañana</button></div>`, () => {
    const title = $("#sh-t").value.trim(); if (!title) { ctx.toast("Escribe la tarea"); return false; }
    const tm = document.querySelector("[data-seg='1']").classList.contains("on");
    put("tasks", { id: uid(), day: tm ? addDays(today(), 1) : today(), title, time: $("#sh-h").value, prio: tm ? 0 : prio, done: false, area: $("#sh-a").value });
    ctx.toast(tm ? "Añadida a mañana" : "Tarea añadida");
  });
}
function newHabit() {
  sheet(`<h2>Nuevo hábito</h2><input id="sh-n" placeholder="Ej.: meditar 10 minutos">
    <div class="grid2"><select id="sh-g" aria-label="Objetivo">${[7, 6, 5, 4, 3, 2, 1].map((n) => `<option value="${n}">${n === 7 ? "Todos los días" : n + " veces/semana"}</option>`).join("")}</select>
    <select id="sh-i" aria-label="Icono">${[["mind", "General"], ["gym", "Entreno"], ["water", "Agua"], ["book", "Lectura"], ["moon", "Sueño"], ["walk", "Caminar"], ["phone", "Sin móvil"]].map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></div>
    <select id="sh-auto" aria-label="Se marca solo"><option value="">Lo marco yo</option><option value="gym">Automático: si entreno ese día</option><option value="sleep7">Automático: si duermo 7 h (Salud)</option><option value="steps10k">Automático: 10.000 pasos (Salud)</option></select>`, () => {
    const name = $("#sh-n").value.trim(); if (!name) { ctx.toast("Ponle nombre al hábito"); return false; }
    const colors = ["red", "teal", "orange", "indigo", "green", "purple", "pink", "blue"];
    put("habits", { id: uid(), name, icon: $("#sh-i").value, color: colors[db.habits.length % colors.length], target: Number($("#sh-g").value), auto: $("#sh-auto").value || null, position: db.habits.length });
    ctx.toast("Hábito creado");
  });
}
function newMemo() {
  sheet(`<h2>Nueva nota</h2><textarea id="sh-m" rows="4" placeholder="Lo que quieras recordar"></textarea><input id="sh-mt" placeholder="Etiquetas: ideas, familia…">`, () => {
    const text = $("#sh-m").value.trim(); if (!text) { ctx.toast("Escribe la nota"); return false; }
    put("memos", { id: uid(), day: lui.diaryView === "dia" ? lui.diaryDay : today(), text, tags: parseTags($("#sh-mt").value) });
    ctx.toast("Nota guardada");
  });
}
function editComment(id) {
  const m = db.moments.find((x) => x.id === id); if (!m) return;
  sheet(`<h2>Comentario</h2><span class="small muted">${esc(m.title)}</span><textarea id="sh-c" rows="3" placeholder="¿Qué pasó en este momento?">${esc(m.comment || "")}</textarea><input id="sh-ct" placeholder="Etiquetas" value="${esc((m.tags || []).join(", "))}">`,
    () => { put("moments", { ...m, comment: $("#sh-c").value.trim(), tags: parseTags($("#sh-ct").value) }); });
}
function breathe() {
  const root = $("#sheetRoot");
  root.innerHTML = `<div class="sheet" id="sh"><div class="panel" role="dialog" aria-modal="true"><h2>Respiración en caja</h2><span class="small muted">4 s inhalar · 4 s mantener · 4 s exhalar · 4 s mantener.</span>
    <div class="breath"><div class="orb" id="orb"><span id="bt">Inhala</span></div></div><span class="small muted center" id="bleft">1:00</span><button class="btn" data-s="cancel">Terminar</button></div></div>`;
  const orb = $("#orb"), bt = $("#bt"), left = $("#bleft"), steps = [["Inhala", 1], ["Mantén", 1], ["Exhala", .55], ["Mantén", .55]]; let t = 0;
  const show = () => { const [txt, sc] = steps[Math.floor(t / 4) % 4]; bt.textContent = txt; orb.style.transform = `scale(${sc})`; };
  requestAnimationFrame(show);
  const stop = () => { clearInterval(iv); root.innerHTML = ""; };
  const iv = setInterval(() => { t++; if (t >= 60) { stop(); ctx.toast("Bien hecho"); return; } if (t % 4 === 0) show(); left.textContent = `0:${String(60 - t).padStart(2, "0")}`; }, 1000);
  root.querySelector("#sh").addEventListener("click", (ev) => { if (ev.target.id === "sh" || ev.target.dataset.s === "cancel") stop(); });
}

/* ---------- eventos ---------- */
export function lifeClick(a, b) {
  if (!a.startsWith("lf-")) return false;
  const id = b.dataset.id, k = b.dataset.k, t = db.tasks.find((x) => x.id === id), h = db.habits.find((x) => x.id === id);
  switch (a) {
    case "lf-hview": lui.hoyView = id; break;
    case "lf-dview": lui.diaryView = id; break;
    case "lf-pview": lui.progView = id; break;
    case "lf-task": put("tasks", { ...t, done: !t.done }); if (!t.done) ctx.toast("Hecho"); return true;
    case "lf-toToday": put("tasks", { ...t, day: today() }); return true;
    case "lf-toTomorrow": put("tasks", { ...t, day: addDays(today(), 1), prio: 0 }); ctx.toast("Pasada a mañana"); return true;
    case "lf-moveAll": db.tasks.filter((x) => x.day < today() && !x.done).forEach((x) => put("tasks", { ...x, day: today() })); ctx.toast("Pendientes pasadas a hoy"); return true;
    case "lf-newTask": newTask(Number(id)); return true;
    case "lf-wprev": lui.weekOff--; break;
    case "lf-wnext": lui.weekOff++; break;
    case "lf-habit": if (h.auto && habitDone(h, today()) && !db.habitLogs.find((l) => l.id === `${h.id}:${today()}`)) { ctx.toast("Este hábito se marca solo"); return true; }
      toggleHabit(h, today()); if (habitDone(h, today())) ctx.toast(`${h.name}: ${hStreak(h)} ${sUnit(h, hStreak(h))} de racha`); return true;
    case "lf-hday": toggleHabit(h, k); return true;
    case "lf-newHabit": newHabit(); return true;
    case "lf-delHabit": if (b.dataset.sure) remove("habits", id); else { b.dataset.sure = "1"; b.textContent = "?"; ctx.toast("Toca otra vez para borrar"); } return true;
    case "lf-mood": saveEntry(k, { mood: Number(id) }); return true;
    case "lf-factor": { const e = entry(k) || {}, f = e.factors || []; saveEntry(k, { factors: f.includes(id) ? f.filter((x) => x !== id) : [...f, id] }); return true; }
    case "lf-saveAm": { const i = $("#lf-amI").value.trim(), g = $("#lf-amG").value.trim(); if (!i) { ctx.toast("Escribe tu intención para hoy"); return true; } saveEntry(today(), { intent: i, grat: g }); ctx.toast(`Buen día · ${reflStreak()} días de racha`); return true; }
    case "lf-savePm": { const g = $("#lf-pmG").value.trim(), i = $("#lf-pmI").value.trim(); if (!g && !i) { ctx.toast("Escribe al menos una respuesta"); return true; } saveEntry(today(), { good: g, impr: i }); ctx.toast("Día cerrado"); return true; }
    case "lf-breath": breathe(); return true;
    case "lf-cover": { const cur = entry(k)?.cover_id; saveEntry(k, { cover_id: cur === id ? null : id }); ctx.toast(cur === id ? "Portada quitada" : "Portada elegida"); return true; }
    case "lf-comment": editComment(id); return true;
    case "lf-goto": lui.diaryDay = id; lui.diaryView = "dia"; ctx.goTab("diario"); return true;
    case "lf-dprev": lui.diaryDay = addDays(lui.diaryDay, -1); break;
    case "lf-dnext": if (lui.diaryDay < today()) lui.diaryDay = addDays(lui.diaryDay, 1); break;
    case "lf-mprev": { const [y, m] = lui.calMonth.split("-").map(Number); lui.calMonth = dayKey(new Date(y, m - 2, 1)).slice(0, 7); break; }
    case "lf-mnext": { const [y, m] = lui.calMonth.split("-").map(Number), n = dayKey(new Date(y, m, 1)).slice(0, 7); if (n <= today().slice(0, 7)) lui.calMonth = n; break; }
    case "lf-tag": lui.noteTag = id || null; break;
    case "lf-newMemo": newMemo(); return true;
    default: return false;
  }
  ctx.render(); return true;
}
export function lifeInput(t) {
  if (t.dataset.c !== "lf-q") return false;
  lui.q = t.value; const el = $("#lf-memos"); if (el) el.innerHTML = memoList(); return true;
}
