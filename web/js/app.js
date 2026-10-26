import { supa, db, put, putMany, remove, saveProfile, pull, flush, onChange, uid, pending, resetLocal } from "./store.js";
import { targets, GOAL_LABEL, navyBodyFat, weightTrend } from "./macros.js";
import { analyze, lookupBarcode, decodeBarcode, itemTotals } from "./food.js";
import { hevyToRows } from "./hevy.js";
import { MUSCLES, CATALOG, searchCatalog, exLabel } from "./catalog.js";
import { thumb } from "./thumb.js";
import { setupLife, lifeClick, lifeInput, lui, viewWord, viewMorning, viewEvening, viewPriorities, viewPlan, viewWeek, viewHabitsToday,
  viewHabitsProgress, viewMoodProgress, viewDiario, segHoy, segProg } from "./life.js";

/* ---------- utilidades ---------- */
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const n0 = (x) => Math.round(Number(x) || 0).toLocaleString("es-ES");
const n1 = (x) => (Math.round((Number(x) || 0) * 10) / 10).toLocaleString("es-ES");
const r25 = (x) => Math.round(x / 2.5) * 2.5;
const e1rm = (kg, reps) => (kg > 0 && reps > 0 && reps <= 12 ? kg * (1 + reps / 30) : 0);
const dayKey = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
const today = () => dayKey(new Date());
const fmtDay = (d) => new Date(d).toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" });
const weekStart = () => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
const PLATES = { red: "Rojo", blue: "Azul", yellow: "Amarillo", green: "Verde" };
const MEALS = ["desayuno", "almuerzo", "merienda", "cena"];
const SET_TYPES = { normal: "", warmup: "C", dropset: "D", failure: "F" };
const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

function toast(t) { const el = $("#toast"); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), 2200); }

/* ---------- estado de UI ---------- */
const TITLES = { hoy: "Hoy", entreno: "Entreno", comida: "Comida", diario: "Diario", progreso: "Progreso", ajustes: "Ajustes" };
const ui = { tab: "hoy", foodDay: today(), meal: guessMeal(), draft: null, busy: false, editRoutine: null, pick: { group: "Pecho", q: "" }, libGroup: null };
let live = lsGet("hodie:live", null);
const saveLive = () => lsSet("hodie:live", live);
function guessMeal() { const h = new Date().getHours(); return h < 11 ? "desayuno" : h < 16 ? "almuerzo" : h < 20 ? "merienda" : "cena"; }

const mode = (id) => db.modes.find((m) => m.id === id);
const weekMode = () => mode(db.profile?.week_mode_id) || db.modes[0];
const ex = (id) => db.exercises.find((e) => e.id === id) || CATALOG.find((e) => e.id === id);
const exThumb = (e, size) => thumb(e?.muscle_group, e?.equip, size);
/** Asegura que un ejercicio del catálogo está en "mis ejercicios" y devuelve su id. */
function ensureExercise(id) {
  if (db.exercises.some((e) => e.id === id)) return id;
  const c = CATALOG.find((e) => e.id === id);
  if (c) put("exercises", { id: c.id, name: c.name, equip: c.equip, muscle_group: c.muscle_group, e1rm: 0, last_kg: 0 });
  return id;
}
const routine = (id) => db.routines.find((r) => r.id === id);

/* ---------- arranque y sesión ---------- */
let session = null;
async function boot() {
  const { data } = await supa.auth.getSession();
  session = data.session;
  supa.auth.onAuthStateChange((_e, s) => { session = s; render(); if (s) { flush().then(pull); } });
  onChange(render);
  setupLife({ toast, render, goTab: (t) => { ui.tab = t; render(); scrollTo(0, 0); } });
  render();
  if (session) { await flush(); await pull(); }
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});
}

function render() {
  const m = weekMode();
  document.documentElement.style.setProperty("--mode", `var(--${m?.plate || "red"})`);
  $("#sync").textContent = !navigator.onLine ? "Sin conexión" : pending() ? `${pending()} por subir` : "Al día";
  $("#tabs").hidden = !session;
  $("#title").textContent = session ? TITLES[ui.tab] : "Hodie";
  document.querySelectorAll("#tabs button").forEach((b) => b.setAttribute("aria-current", b.dataset.tab === ui.tab ? "page" : "false"));
  const v = $("#view");
  if (!session) { v.innerHTML = viewLogin(); return; }
  const focus = document.activeElement?.id;
  // conserva lo que estés escribiendo en campos sueltos (no ligados a datos) al redibujar
  const typed = {};
  v.querySelectorAll("input[id]:not([data-c]):not([type=file]),textarea[id],select[id]:not([data-c])").forEach((el) => { if (el.value) typed[el.id] = el.value; });
  v.innerHTML = ({ hoy: viewHoy, entreno: viewEntreno, comida: viewComida, diario: viewDiario, progreso: viewProgreso, ajustes: viewAjustes })[ui.tab]();
  Object.entries(typed).forEach(([id, val]) => { const el = document.getElementById(id); if (el && !el.value) el.value = val; });
  if (focus && document.getElementById(focus)) document.getElementById(focus).focus();
}

function viewLogin() {
  return `<section class="card stack"><h2>Entrar</h2>
    <p class="muted small">Tu cuenta de Supabase. La primera vez pulsa “Crear cuenta”.</p>
    <label class="field"><span>Email</span><input id="lg-email" type="email" autocomplete="email"></label>
    <label class="field"><span>Contraseña</span><input id="lg-pass" type="password" autocomplete="current-password"></label>
    <div class="grid2"><button class="btn" data-a="signup">Crear cuenta</button><button class="btn primary" data-a="login">Entrar</button></div></section>`;
}

/* ---------- HOY ---------- */
function dayFood(d) { return db.food.filter((f) => dayKey(f.eaten_at) === d); }
function sumFood(list) { return list.reduce((a, f) => ({ kcal: a.kcal + Number(f.kcal || 0), protein: a.protein + Number(f.protein || 0), carbs: a.carbs + Number(f.carbs || 0), fat: a.fat + Number(f.fat || 0) }), { kcal: 0, protein: 0, carbs: 0, fat: 0 }); }
const T = () => targets(db.profile, db.body, db.food, weekMode());

function bar(label, val, goal, color) {
  const pct = goal ? Math.min(100, (val / goal) * 100) : 0;
  return `<div class="stack-xs"><div class="row between small"><span>${label}</span><b class="num">${n0(val)} / ${goal ? n0(goal) : "–"} g</b></div>
    <div class="track"><div style="width:${pct}%;background:var(--${color})"></div></div></div>`;
}
function ring(eaten, goal) {
  const C = 326.7, pct = goal ? Math.min(1, eaten / goal) : 0;
  const left = goal ? goal - eaten : 0;
  return `<svg width="120" height="120" viewBox="0 0 120 120" role="img" aria-label="${n0(eaten)} de ${n0(goal)} kcal">
    <circle cx="60" cy="60" r="52" fill="none" stroke="var(--track)" stroke-width="12"/>
    <circle cx="60" cy="60" r="52" fill="none" stroke="var(--mode)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(pct * C).toFixed(1)} ${C}" transform="rotate(-90 60 60)"/>
    <text x="60" y="58" text-anchor="middle" class="ring-n">${goal ? n0(Math.abs(left)) : n0(eaten)}</text>
    <text x="60" y="78" text-anchor="middle" class="ring-l">${goal ? (left >= 0 ? "kcal restantes" : "kcal de más") : "kcal hoy"}</text></svg>`;
}
function plateBtn(m) {
  const on = m.id === weekMode()?.id;
  const desc = m.kind === "circuito" ? `${m.sets} rondas · ${m.rest_s}s` : `${m.sets}×${m.reps} al ${m.pct}%`;
  return `<button class="plate" style="--pc:var(--${m.plate})" aria-pressed="${on}" data-a="week" data-id="${m.id}"><span class="disc"></span><span><b class="t">${esc(m.name)}</b><span class="s">${desc}</span></span></button>`;
}

function viewModes() {
  return db.modes.length ? `<section class="stack"><span class="label">Modo de la semana</span><div class="plates">${db.modes.map(plateBtn).join("")}</div></section>`
    : `<div class="empty"><b>Crea tus modos de entreno</b><span class="muted small">Ligero, Volumen, Finde… en Ajustes.</span><button class="btn primary" data-a="tab" data-id="ajustes">Ir a Ajustes</button></div>`;
}
function viewTraining() {
  const m = weekMode(), ws = weekStart().toISOString();
  const doneNames = new Set(db.workouts.filter((w) => w.started_at >= ws).map((w) => w.routine_name));
  const rs = m ? db.routines.filter((r) => r.kind === m.kind) : [];
  return `<section class="card stack"><span class="label">Entreno · modo ${esc(m?.name || "–")}</span>
    ${rs.length ? rs.map((r) => `<div class="row between gap"><div class="grow min0"><b>${esc(r.name)}</b><div class="thumbs">${r.exercise_ids.map((i) => exThumb(ex(i), 34)).join("")}</div></div>
      ${doneNames.has(r.name) ? `<span class="chip done">Hecha</span>` : ""}<button class="btn primary" data-a="start" data-id="${r.id}">Empezar</button></div>`).join("")
      : `<span class="small muted">No hay rutinas de tipo ${esc(m?.kind || "fuerza")}. Créalas en Ajustes.</span>`}</section>`;
}
function viewFoodSummary() {
  const t = T(), tot = sumFood(dayFood(today()));
  const setupMsg = !db.profile?.height_cm || !db.profile?.birth_year || !weightTrend(db.body)
    ? `<div class="notice">Para calcular tus macros completa altura y año de nacimiento en Ajustes y registra tu peso.</div>` : "";
  return `${setupMsg}<section class="card row gap16">${ring(tot.kcal, t?.kcal)}
    <div class="stack grow"><span class="label">${n0(tot.kcal)} / ${t ? n0(t.kcal) : "–"} kcal</span>
      ${bar("Proteína", tot.protein, t?.protein, "fg")}${bar("Hidratos", tot.carbs, t?.carbs, "blue")}${bar("Grasa", tot.fat, t?.fat, "yellow")}</div></section>
  <div class="grid4">
    <label class="quick"><input type="file" accept="image/*" capture="environment" data-a="photo" hidden>${ico.cam}Foto</label>
    <label class="quick"><input type="file" accept="image/*" capture="environment" data-a="barcode" hidden>${ico.bar}Código</label>
    <button class="quick" data-a="foodtext">${ico.pen}Escribir</button>
    <button class="quick" data-a="tab" data-id="comida">${ico.list}Comidas</button></div>`;
}
function viewHoy() {
  if (lui.hoyView === "semana") return segHoy() + viewWeek();
  return `${segHoy()}${viewWord()}${viewMorning()}${viewPriorities()}${viewHabitsToday()}${viewFoodSummary()}${viewTraining()}${viewPlan()}${viewEvening()}`;
}
function viewWeight() {
  const t = T(), tr = weightTrend(db.body);
  return `<section class="card stack"><div class="row between"><span class="label">Peso · media 7 días</span><span class="small muted">${tr ? "Último: " + fmtDay(tr.last.measured_at) : ""}</span></div>
    ${tr ? `<div class="row base gap6"><span class="big num">${n1(tr.avg7)}</span><span class="muted">kg</span>
      ${tr.weeklyChange !== null ? `<span class="small strong" style="color:var(--green)">${tr.weeklyChange >= 0 ? "+" : ""}${n1(tr.weeklyChange)} kg/sem</span>` : ""}</div>` : `<span class="small muted">Aún no hay pesos. Llegan solos desde Salud o apúntalo aquí.</span>`}
    ${weightChart()}
    <div class="row gap"><input id="w-new" type="number" inputmode="decimal" step="0.1" placeholder="Peso kg"><input id="bf-new" type="number" inputmode="decimal" step="0.1" placeholder="% grasa"><button class="btn" data-a="addweight">Añadir</button></div></section>`;
}

/* ---------- ENTRENO ---------- */
function lastSetsFor(name) {
  const ids = new Set(db.workouts.map((w) => w.id));
  const all = db.sets.filter((s) => s.exercise_name === name && ids.has(s.workout_id));
  if (!all.length) return [];
  const byW = {}; all.forEach((s) => (byW[s.workout_id] ||= []).push(s));
  const latest = db.workouts.filter((w) => byW[w.id]).sort((a, b) => b.started_at.localeCompare(a.started_at))[0];
  return (byW[latest.id] || []).filter((s) => s.set_type !== "warmup").sort((a, b) => a.set_index - b.set_index);
}
function startLive(rid) {
  const r = routine(rid), m = weekMode();
  if (!r || !m) return;
  live = { id: uid(), routine: r.name, mode: m.name, rest: m.rest_s, kind: m.kind, start: Date.now(), superset: r.superset_with || {},
    entries: r.exercise_ids.map(ex).filter(Boolean).map((e) => {
      const prev = lastSetsFor(exLabel(e));
      const kg = m.kind === "circuito" ? (e.last_kg || 0) : e.e1rm ? r25(e.e1rm * m.pct / 100) : (e.last_kg || 0);
      return { exId: e.id, name: exLabel(e), group: e.muscle_group, equip: e.equip, e1rm: e.e1rm, sets: Array.from({ length: m.sets }, (_, i) => ({ kg, reps: m.reps, ok: false, type: "normal", prev: prev[i] ? `${n1(prev[i].kg)} × ${prev[i].reps}` : "–" })) };
    }) };
  saveLive(); ui.tab = "entreno"; render(); scrollTo(0, 0);
}
function viewEntreno() {
  if (live) return viewLive();
  const folders = {};
  db.routines.forEach((r) => (folders[r.folder || "General"] ||= []).push(r));
  const hist = db.workouts.slice(0, 30);
  return `${viewModes()}<section class="stack"><div class="row between"><h2>Rutinas</h2><button class="btn ghost" data-a="tab" data-id="ajustes">Editar</button></div>
    ${Object.keys(folders).length ? Object.entries(folders).map(([f, rs]) => `<details class="card" open><summary class="label">${esc(f)} · ${rs.length}</summary><div class="stack" style="margin-top:10px">
      ${rs.map((r) => `<div class="row between gap"><div class="grow min0"><b>${esc(r.name)}</b><div class="thumbs">${r.exercise_ids.map((i) => exThumb(ex(i), 34)).join("")}</div></div><button class="btn" data-a="start" data-id="${r.id}">Empezar</button></div>`).join("")}</div></details>`).join("")
    : `<div class="empty"><b>Sin rutinas</b><span class="small muted">Créalas en Ajustes o importa tu historial de Hevy.</span></div>`}
    <span class="small muted">El entreno usa el modo de la semana: ${esc(weekMode()?.name || "–")}.</span></section>
  <section class="stack"><h2>Historial</h2>${hist.length ? `<div class="list">${hist.map((w) => {
    const sets = db.sets.filter((s) => s.workout_id === w.id);
    const names = [...new Set(sets.map((s) => s.exercise_name))];
    return `<details class="item"><summary class="row gap"><span class="dot" style="background:var(--${w.source === "hevy" ? "blue" : "mode"})"></span><span class="grow min0"><b>${esc(w.routine_name)}</b><div class="small muted num">${fmtDay(w.started_at)} · ${esc(w.mode_name || "")} · ${n0(w.volume_kg)} kg</div></span></summary>
      <div class="small stack-xs" style="padding-top:8px">${names.map((n) => `<div><b>${esc(n)}</b> <span class="muted num">${sets.filter((s) => s.exercise_name === n).sort((a, b) => a.set_index - b.set_index).map((s) => `${n1(s.kg)}×${s.reps}${SET_TYPES[s.set_type] ? " " + SET_TYPES[s.set_type] : ""}`).join(" · ")}</span></div>`).join("")}
      <button class="btn ghost danger" data-a="delworkout" data-id="${esc(w.id)}">Borrar entreno</button></div></details>`; }).join("")}</div>` : `<span class="small muted">Sin entrenos todavía.</span>`}</section>`;
}
function viewLive() {
  const mins = Math.floor((Date.now() - live.start) / 60000);
  const vol = live.entries.reduce((a, en) => a + en.sets.filter((s) => s.ok && s.type !== "warmup").reduce((b, s) => b + s.kg * s.reps, 0), 0);
  const partner = Object.fromEntries(Object.entries(live.superset).flatMap(([a, b]) => [[a, b], [b, a]]));
  return `<section class="row between"><div><span class="label" style="color:var(--mode)">${esc(live.mode)}</span><h2>${esc(live.routine)}</h2></div>
    <div class="right"><b class="big num">${mins} min</b><div class="small muted num">${n0(vol)} kg</div></div></section>
  ${live.entries.map((en, ei) => `<section class="ex">
    <div class="ex-h"><span class="row gap">${thumb(en.group, en.equip, 48)}<span class="title">${esc(en.name)}</span></span><span class="small muted">${partner[en.exId] ? `<b style="color:var(--blue)">Superserie</b> · ` : ""}${en.e1rm ? "1RM est. " + n0(en.e1rm) + " kg" : ""}</span></div>
    <div class="sethead"><span>#</span><span>Anterior</span><span>kg</span><span>reps</span><span></span></div>
    ${en.sets.map((s, si) => `<div class="set ${s.ok ? "ok" : ""}">
      <button class="n" data-a="settype" data-e="${ei}" data-s="${si}" aria-label="Tipo de serie">${SET_TYPES[s.type] || si + 1}</button>
      <span class="small muted">${esc(s.prev)}</span>
      <input id="kg-${ei}-${si}" type="number" inputmode="decimal" step="0.5" value="${s.kg}" data-c="kg" data-e="${ei}" data-s="${si}" aria-label="kg">
      <input id="rp-${ei}-${si}" type="number" inputmode="numeric" value="${s.reps}" data-c="reps" data-e="${ei}" data-s="${si}" aria-label="reps">
      <button class="check" data-a="setok" data-e="${ei}" data-s="${si}" aria-label="Serie hecha">✓</button></div>`).join("")}
    <button class="addset" data-a="addset" data-e="${ei}">+ Añadir serie</button></section>`).join("")}
  <p class="small muted">Toca el número de serie para marcarla como calentamiento (C), drop set (D) o al fallo (F).</p>
  <div class="grid2"><button class="btn ghost danger" data-a="cancellive">Descartar</button><button class="btn primary" data-a="finish">Terminar entreno</button></div>`;
}
function finishLive() {
  const sets = [];
  let vol = 0;
  live.entries.forEach((en) => {
    let best = 0, idx = 0;
    en.sets.filter((s) => s.ok).forEach((s) => {
      const kg = Number(s.kg) || 0, reps = Number(s.reps) || 0, est = s.type === "warmup" ? 0 : e1rm(kg, reps);
      if (s.type !== "warmup") vol += kg * reps;
      best = Math.max(best, est);
      sets.push({ id: `${live.id}:${en.exId}:${idx}`, workout_id: live.id, exercise_name: en.name, set_index: idx++, set_type: s.type, kg, reps, e1rm: est ? Math.round(est * 10) / 10 : null });
    });
    const e = ex(en.exId), done = en.sets.filter((s) => s.ok && s.type !== "warmup");
    if (e && done.length) put("exercises", { ...e, last_kg: Number(done[done.length - 1].kg), e1rm: best > (e.e1rm || 0) ? Math.round(best * 10) / 10 : e.e1rm });
  });
  if (!sets.length) return toast("Marca al menos una serie");
  put("workouts", { id: live.id, started_at: new Date(live.start).toISOString(), ended_at: new Date().toISOString(), routine_name: live.routine, mode_name: live.mode, volume_kg: Math.round(vol), source: "app", external_key: live.id });
  putMany("sets", sets);
  live = null; saveLive(); stopRest(); toast("Entreno guardado"); render();
}

/* temporizador de descanso */
let restI = null, restEnd = 0, restLen = 0;
function startRest(sec) { if (!sec) return; restLen = sec; restEnd = Date.now() + sec * 1000; $("#rest").hidden = false; clearInterval(restI); tick(); restI = setInterval(tick, 500); }
function tick() {
  const left = Math.max(0, Math.round((restEnd - Date.now()) / 1000));
  $("#restT").textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  $("#restBar").style.width = `${(left / restLen) * 100}%`;
  if (!left) { stopRest(); toast("¡Siguiente serie!"); try { navigator.vibrate?.(300); } catch {} }
}
function stopRest() { clearInterval(restI); $("#rest").hidden = true; }

/* ---------- COMIDA ---------- */
function viewComida() {
  const list = dayFood(ui.foodDay), tot = sumFood(list), t = T();
  const d = ui.draft;
  return `<section class="row between"><button class="icon" data-a="day" data-id="-1" aria-label="Día anterior">‹</button>
    <b>${ui.foodDay === today() ? "Hoy" : fmtDay(ui.foodDay)}</b><button class="icon" data-a="day" data-id="1" aria-label="Día siguiente">›</button></section>
  <div class="chips">${MEALS.map((m) => `<button class="chip ${ui.meal === m ? "on" : ""}" data-a="meal" data-id="${m}">${m[0].toUpperCase() + m.slice(1)}</button>`).join("")}</div>
  ${d ? viewDraft(d, t, tot) : `<div class="grid4">
    <label class="quick"><input type="file" accept="image/*" capture="environment" data-a="photo" hidden>${ico.cam}Foto</label>
    <label class="quick"><input type="file" accept="image/*" capture="environment" data-a="barcode" hidden>${ico.bar}Código</label>
    <button class="quick" data-a="foodtext">${ico.pen}Escribir</button>
    <button class="quick" data-a="manual">${ico.plus}Manual</button></div>
    <div class="row gap"><input id="bc-code" type="text" inputmode="numeric" placeholder="O teclea el código de barras"><button class="btn" data-a="bcsearch">Buscar</button></div>`}
  ${ui.busy ? `<div class="notice">Analizando…</div>` : ""}
  <section class="card grid4 center"><div><b class="mid">${n0(tot.kcal)}</b><div class="small muted">/ ${t ? n0(t.kcal) : "–"} kcal</div></div>
    <div><b class="mid">${n0(tot.protein)}</b><div class="small muted">/ ${t ? t.protein : "–"} P</div></div>
    <div><b class="mid" style="color:var(--blue)">${n0(tot.carbs)}</b><div class="small muted">/ ${t ? t.carbs : "–"} H</div></div>
    <div><b class="mid" style="color:var(--yellow-text)">${n0(tot.fat)}</b><div class="small muted">/ ${t ? t.fat : "–"} G</div></div></section>
  ${MEALS.map((m) => { const xs = list.filter((f) => f.meal === m); return xs.length ? `<section class="stack"><span class="label">${m} · ${n0(sumFood(xs).kcal)} kcal</span><div class="list">${xs.map((f) => `<div class="item"><div class="grow min0"><b>${esc(f.name)}</b><div class="small muted num">${n0(f.grams)} g · ${n0(f.kcal)} kcal · P ${n1(f.protein)} · H ${n1(f.carbs)} · G ${n1(f.fat)}</div></div><button class="icon" data-a="delfood" data-id="${esc(f.id)}" aria-label="Borrar">×</button></div>`).join("")}</div></section>` : ""; }).join("")}
  ${db.favorites.length ? `<section class="stack"><span class="label">Favoritas</span><div class="list">${db.favorites.map((f) => `<div class="item"><b class="grow">${esc(f.name)}</b><button class="btn" data-a="usefav" data-id="${f.id}">Añadir</button><button class="icon" data-a="delfav" data-id="${f.id}" aria-label="Borrar favorita">×</button></div>`).join("")}</div></section>` : ""}`;
}
function viewDraft(d, t, tot) {
  const sum = d.items.reduce((a, i) => { const x = itemTotals(i); return { kcal: a.kcal + x.kcal, protein: a.protein + x.protein, carbs: a.carbs + x.carbs, fat: a.fat + x.fat }; }, { kcal: 0, protein: 0, carbs: 0, fat: 0 });
  return `<section class="card stack"><div class="row between"><span class="label">Revisa las cantidades</span>${d.confidence ? `<span class="chip">IA · confianza ${esc(d.confidence)}</span>` : ""}</div>
    ${d.mode === "text" ? `<textarea id="food-text" rows="2" placeholder="200 g de arroz con pollo y una manzana"></textarea><button class="btn primary" data-a="analyzetext">Analizar</button>` : ""}
    ${d.mode === "manual" ? `<div class="grid2"><input id="mn-name" placeholder="Alimento"><input id="mn-g" type="number" inputmode="decimal" placeholder="Gramos"></div>
      <div class="grid4"><input id="mn-k" type="number" inputmode="decimal" placeholder="kcal/100g"><input id="mn-p" type="number" inputmode="decimal" placeholder="P/100g"><input id="mn-c" type="number" inputmode="decimal" placeholder="H/100g"><input id="mn-f" type="number" inputmode="decimal" placeholder="G/100g"></div>
      <button class="btn" data-a="manualadd">Añadir a la lista</button>` : ""}
    <div class="list">${d.items.map((i, k) => { const x = itemTotals(i); return `<div class="item"><div class="grow min0"><b>${esc(i.name)}</b><div class="small muted num">${x.kcal} kcal · P ${x.protein} · H ${x.carbs} · G ${x.fat}</div></div>
      <button class="icon" data-a="grams" data-id="${k}" data-d="-10" aria-label="Menos">−</button><input id="g-${k}" class="g" type="number" inputmode="decimal" value="${i.grams}" data-c="grams" data-i="${k}" aria-label="Gramos"><button class="icon" data-a="grams" data-id="${k}" data-d="10" aria-label="Más">+</button></div>`; }).join("") || `<div class="item small muted">Sin alimentos todavía</div>`}</div>
    <div class="grid4 center small"><div><b>${n0(sum.kcal)}</b> kcal</div><div><b>${n0(sum.protein)}</b> P</div><div><b>${n0(sum.carbs)}</b> H</div><div><b>${n0(sum.fat)}</b> G</div></div>
    ${t ? `<span class="small muted">Tras guardar te quedan ${n0(t.protein - tot.protein - sum.protein)} g de proteína y ${n0(t.kcal - tot.kcal - sum.kcal)} kcal hoy.</span>` : ""}
    <div class="grid3"><button class="btn ghost" data-a="draftcancel">Cancelar</button><button class="btn" data-a="draftfav">Favorita</button><button class="btn primary" data-a="draftsave">Guardar</button></div></section>`;
}
function saveDraft() {
  const d = ui.draft; if (!d?.items.length) return toast("Añade algún alimento");
  const at = ui.foodDay === today() ? new Date() : new Date(`${ui.foodDay}T13:00:00`);
  putMany("food", d.items.map((i) => ({ id: uid(), eaten_at: at.toISOString(), meal: ui.meal, name: i.name, grams: Number(i.grams) || 0, source: d.source, ...itemTotals(i) })));
  ui.draft = null; toast("Comida guardada"); render();
}

/* ---------- PROGRESO ---------- */
function weightChart() {
  const pts = [];
  for (let k = 11; k >= 0; k--) {
    const end = Date.now() - k * 7 * 864e5, start = end - 7 * 864e5;
    const xs = db.body.filter((b) => b.weight_kg && new Date(b.measured_at) > start && new Date(b.measured_at) <= end);
    if (xs.length) pts.push({ k, v: xs.reduce((a, b) => a + Number(b.weight_kg), 0) / xs.length });
  }
  if (pts.length < 2) return `<span class="small muted">Con dos semanas de pesos verás aquí la gráfica.</span>`;
  const lo = Math.floor(Math.min(...pts.map((p) => p.v)) - 0.5), hi = Math.ceil(Math.max(...pts.map((p) => p.v)) + 0.5);
  const X = (k) => 40 + ((11 - k) / 11) * 300, Y = (v) => 150 - ((v - lo) / (hi - lo)) * 120;
  const path = pts.map((p, i) => `${i ? "L" : "M"}${X(p.k).toFixed(1)} ${Y(p.v).toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1], first = pts[0];
  return `<svg viewBox="0 0 356 172" class="chart" role="img" aria-label="Peso medio semanal, últimas 12 semanas">
    ${[lo, (lo + hi) / 2, hi].map((v) => `<line x1="40" x2="348" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="32" y="${Y(v) + 4}" text-anchor="end" class="ax">${n1(v)}</text>`).join("")}
    <path d="${path} L${X(last.k)} 150 L${X(first.k)} 150 Z" class="area"/><path d="${path}" class="line"/>
    <circle cx="${X(last.k)}" cy="${Y(last.v)}" r="4" class="pt"/><text x="${X(last.k)}" y="${Y(last.v) - 10}" text-anchor="end" class="lab">${n1(last.v)} kg</text>
    <text x="40" y="168" class="ax">hace 12 sem</text><text x="340" y="168" text-anchor="end" class="ax">esta semana</text></svg>`;
}
function viewProgreso() {
  if (lui.progView === "habitos") return segProg() + viewHabitsProgress();
  if (lui.progView === "animo") return segProg() + viewMoodProgress();
  const t = T(), tr = weightTrend(db.body);
  const best = {};
  db.sets.forEach((s) => { if (s.e1rm && (!best[s.exercise_name] || s.e1rm > best[s.exercise_name])) best[s.exercise_name] = Number(s.e1rm); });
  const prs = Object.entries(best).sort((a, b) => b[1] - a[1]).slice(0, 10);
  return `${segProg()}${viewWeight()}
  <section class="card grid3"><div><span class="small muted">Grasa</span><br><b class="mid">${tr?.fatPct ? n1(tr.fatPct) + " %" : "–"}</b></div><div><span class="small muted">Masa magra</span><br><b class="mid">${tr?.lean ? n1(tr.lean) + " kg" : "–"}</b></div><div><span class="small muted">FFMI</span><br><b class="mid">${t?.ffmi ? n1(t.ffmi) : "–"}</b></div></section>
  <section class="card stack"><span class="label">Tus macros · ${t ? GOAL_LABEL[t.goal] : "faltan datos"}</span>
    ${t ? `<div class="small">Metabolismo basal: <b>${n0(t.bmr)} kcal</b> ${tr?.lean ? "(Katch-McArdle, con tu masa magra)" : "(Mifflin-St Jeor)"}</div>
      <div class="small">Gasto por fórmula: <b>${n0(t.formula)} kcal</b>${t.adaptive ? ` · gasto real estimado: <b>${n0(t.adaptive)} kcal</b>` : " · el gasto real se calcula tras 2 semanas registrando comida y peso"}</div>
      <div class="small">Objetivo con modo ${esc(weekMode()?.name || "")}: <b>${n0(t.kcal)} kcal</b> · P ${t.protein} g · H ${t.carbs} g · G ${t.fat} g</div>
      ${t.suggestion ? `<div class="notice row between gap"><span>${t.suggestion.text}</span><button class="btn primary" data-a="applyadj" data-id="${t.suggestion.kcal}">Aplicar</button></div>` : ""}`
      : `<span class="small muted">Completa tu perfil en Ajustes y registra tu peso.</span>`}</section>
  <section class="stack"><span class="label">Récords · 1RM estimado</span>${prs.length ? `<div class="list">${prs.map(([n, v]) => `<div class="item row between"><span>${esc(n)}</span><b class="num">${n1(v)} kg</b></div>`).join("")}</div>` : `<span class="small muted">Aparecerán al registrar entrenos.</span>`}</section>`;
}

/* ---------- AJUSTES ---------- */
function viewAjustes() {
  const p = db.profile || {};
  const sel = (id, opts, v) => `<select id="${id}" data-c="profile">${opts.map(([k, l]) => `<option value="${k}" ${String(v) === String(k) ? "selected" : ""}>${l}</option>`).join("")}</select>`;
  const er = ui.editRoutine && routine(ui.editRoutine);
  return `<section class="card stack"><h2>Perfil</h2>
    <div class="grid2"><label class="field"><span>Sexo</span>${sel("pf-sex", [["h", "Hombre"], ["m", "Mujer"]], p.sex || "h")}</label>
      <label class="field"><span>Año de nacimiento</span><input id="pf-birth" type="number" inputmode="numeric" value="${p.birth_year || ""}" data-c="profile"></label>
      <label class="field"><span>Altura (cm)</span><input id="pf-height" type="number" inputmode="decimal" value="${p.height_cm || ""}" data-c="profile"></label>
      <label class="field"><span>Actividad</span>${sel("pf-act", [[1.2, "Sedentario"], [1.375, "Ligera (1-3 días)"], [1.55, "Moderada (3-5 días)"], [1.725, "Alta (6-7 días)"], [1.9, "Muy alta"]], p.activity || 1.55)}</label></div>
    <label class="field"><span>Objetivo</span>${sel("pf-goal", Object.entries(GOAL_LABEL), p.goal || "recomp")}</label>
    ${p.kcal_offset ? `<div class="row between small"><span>Ajuste acumulado: ${p.kcal_offset > 0 ? "+" : ""}${p.kcal_offset} kcal</span><button class="btn ghost" data-a="resetadj">Quitar</button></div>` : ""}</section>

  <section class="card stack"><h2>% de grasa con cinta (Marina EE. UU.)</h2><p class="small muted">Si no tienes el dato de la báscula. Medidas en cm.</p>
    <div class="grid3"><input id="nv-waist" type="number" inputmode="decimal" placeholder="Cintura"><input id="nv-neck" type="number" inputmode="decimal" placeholder="Cuello"><input id="nv-hip" type="number" inputmode="decimal" placeholder="Cadera (mujer)"></div>
    <button class="btn" data-a="navy">Calcular y guardar</button></section>

  <section class="card stack"><h2>Modos</h2>
    ${db.modes.map((m) => `<div class="stack sub" style="--pc:var(--${m.plate})"><div class="row gap"><span class="disc sm"></span><input id="mn-${m.id}" value="${esc(m.name)}" data-c="mode" data-id="${m.id}" data-k="name"></div>
      <div class="grid3"><select id="mp-${m.id}" data-c="mode" data-id="${m.id}" data-k="plate">${Object.entries(PLATES).map(([k, l]) => `<option value="${k}" ${k === m.plate ? "selected" : ""}>${l}</option>`).join("")}</select>
        <select id="mk-${m.id}" data-c="mode" data-id="${m.id}" data-k="kind"><option value="fuerza" ${m.kind === "fuerza" ? "selected" : ""}>Fuerza</option><option value="circuito" ${m.kind === "circuito" ? "selected" : ""}>Circuito</option></select>
        <select id="mb-${m.id}" data-c="mode" data-id="${m.id}" data-k="carb_bias"><option value="-1" ${m.carb_bias == -1 ? "selected" : ""}>− hidratos</option><option value="0" ${!+m.carb_bias ? "selected" : ""}>Hidratos normal</option><option value="1" ${m.carb_bias == 1 ? "selected" : ""}>+ hidratos</option></select></div>
      <div class="grid4">${[["sets", "Series"], ["reps", "Reps"], ["pct", "% 1RM"], ["rest_s", "Desc. s"]].map(([k, l]) => `<label class="field"><span>${l}</span><input id="m${k}-${m.id}" type="number" value="${m[k]}" data-c="mode" data-id="${m.id}" data-k="${k}"></label>`).join("")}</div>
      <button class="btn ghost danger" data-a="delmode" data-id="${m.id}">Borrar modo</button></div>`).join("")}
    <button class="btn" data-a="newmode">+ Nuevo modo</button></section>

  <section class="card stack"><h2>Rutinas</h2>
    ${db.routines.map((r) => `<div class="row between gap"><div class="grow min0"><b>${esc(r.name)}</b><div class="small muted">${esc(r.folder || "General")} · ${r.kind} · ${r.exercise_ids.length} ejercicios</div></div><button class="btn" data-a="editroutine" data-id="${r.id}">${ui.editRoutine === r.id ? "Cerrar" : "Editar"}</button></div>`).join("")}
    ${er ? viewRoutineEditor(er) : ""}
    <div class="grid2"><input id="nr-name" placeholder="Nueva rutina: Pecho y tríceps"><input id="nr-folder" placeholder="Carpeta (opcional)"></div>
    <div class="grid2"><select id="nr-kind"><option value="fuerza">Fuerza</option><option value="circuito">Circuito / cardio</option></select><button class="btn primary" data-a="newroutine">Crear rutina</button></div></section>

  <section class="card stack"><h2>Mis ejercicios</h2>
    <p class="small muted">Por grupo muscular. Pon tu 1RM estimado para que cada modo te proponga el peso; se actualiza solo al entrenar.</p>
    ${MUSCLES.filter((g) => db.exercises.some((e) => (e.muscle_group || "Otros") === g)).concat(db.exercises.some((e) => !MUSCLES.includes(e.muscle_group)) ? ["Otros"] : []).map((g) => {
      const xs = db.exercises.filter((e) => (MUSCLES.includes(e.muscle_group) ? e.muscle_group : "Otros") === g);
      return `<details class="grp"><summary class="row between"><span class="row gap">${thumb(g, "", 30)}<b>${esc(g)}</b></span><span class="small muted">${xs.length}</span></summary><div class="list" style="margin-top:8px">${xs.map((e) => `<div class="item">${exThumb(e, 44)}<div class="grow min0"><b>${esc(e.name)}</b><div class="small muted">${esc(e.equip || "")}</div></div>
      <label class="field w90"><span>1RM est.</span><input id="rm-${e.id}" type="number" inputmode="decimal" step="2.5" value="${e.e1rm || ""}" data-c="e1rm" data-id="${e.id}"></label></div>`).join("")}</div></details>`; }).join("") || `<span class="small muted">Aún no tienes ejercicios. Añádelos desde la biblioteca o al montar una rutina.</span>`}
  </section>
  <section class="card stack"><h2>Biblioteca · ${CATALOG.length} ejercicios</h2>${viewPicker("lib")}
    <details><summary class="small strong">Crear ejercicio propio</summary><div class="stack" style="margin-top:8px">
      <input id="ne-name" placeholder="Nombre"><div class="grid2"><select id="ne-group">${MUSCLES.map((g) => `<option>${g}</option>`).join("")}</select><input id="ne-equip" placeholder="Material (Máquina, Polea…)"></div>
      <button class="btn" data-a="newex">Crear ejercicio</button></div></details></section>

  <section class="card stack"><h2>Importar de Hevy</h2><p class="small muted">En Hevy: Perfil → Ajustes → Exportar datos → Exportar entrenos. Sube aquí el CSV; puedes repetirlo sin duplicar.</p>
    <label class="btn center"><input type="file" accept=".csv,text/csv" data-a="hevy" hidden>Elegir CSV de Hevy</label></section>

  <section class="card stack"><h2>Cuenta</h2><span class="small muted">${esc(session?.user?.email || "")} · ${pending() ? pending() + " cambios por subir" : "todo sincronizado"}</span>
    <div class="grid2"><button class="btn" data-a="sync">Sincronizar ahora</button><button class="btn ghost danger" data-a="logout">Cerrar sesión</button></div></section>`;
}
function viewRoutineEditor(r) {
  return `<div class="sub stack"><div class="list">${r.exercise_ids.map((id, i) => { const e = ex(id); if (!e) return ""; const paired = r.superset_with?.[id];
      return `<div class="item">${exThumb(e, 44)}<div class="grow min0"><b>${esc(e.name)}</b><div class="small muted">${esc([e.muscle_group, e.equip].filter(Boolean).join(" · "))}</div>${paired ? `<div class="small" style="color:var(--blue)">Superserie con ${esc(ex(paired)?.name || "")}</div>` : ""}</div>
      <button class="icon" data-a="rup" data-i="${i}" aria-label="Subir">↑</button><button class="icon" data-a="rss" data-i="${i}" aria-label="Superserie con el siguiente">⇄</button><button class="icon" data-a="rdel" data-i="${i}" aria-label="Quitar">×</button></div>`; }).join("") || `<div class="item small muted">Añade ejercicios</div>`}</div>
    <span class="label">Añadir ejercicios</span>${viewPicker("routine")}
    <button class="btn ghost danger" data-a="delroutine" data-id="${r.id}">Borrar rutina</button></div>`;
}

/* ---------- selector de ejercicios por grupo muscular ---------- */
function pickerRows(ctx) {
  const { group, q } = ui.pick;
  const g = group === "Todos" ? null : group;
  const own = db.exercises.filter((e) => !String(e.id).startsWith("c-") && (!g || e.muscle_group === g) && (!q || (e.name + " " + (e.equip || "")).toLowerCase().includes(q.toLowerCase())));
  const list = [...own, ...searchCatalog(q, g)].slice(0, 120);
  const r = ui.editRoutine && routine(ui.editRoutine);
  const has = (id) => (ctx === "routine" ? r?.exercise_ids.includes(id) : db.exercises.some((e) => e.id === id));
  if (!list.length) return `<div class="item small muted">Sin resultados. Créalo como ejercicio propio.</div>`;
  return list.map((e) => `<div class="item">${exThumb(e, 44)}<div class="grow min0"><b>${esc(e.name)}</b><div class="small muted">${esc(e.equip || "")}${g ? "" : " · " + esc(e.muscle_group)}</div></div>
    ${has(e.id) ? `<span class="chip done">Añadido</span>` : `<button class="icon" data-a="pickadd" data-ctx="${ctx}" data-id="${esc(e.id)}" aria-label="Añadir ${esc(e.name)}">+</button>`}</div>`).join("");
}
function viewPicker(ctx) {
  return `<div class="stack"><input id="pick-q-${ctx}" type="search" placeholder="Buscar: press, polea, máquina…" value="${esc(ui.pick.q)}" data-c="pickq" data-ctx="${ctx}">
    <div class="chips scroll">${["Todos", ...MUSCLES].map((g) => `<button class="chip ${ui.pick.group === g ? "on" : ""}" data-a="pickgroup" data-id="${g}">${g}</button>`).join("")}</div>
    <div class="list picklist" id="pick-list-${ctx}">${pickerRows(ctx)}</div></div>`;
}

/* ---------- iconos ---------- */
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ico = { cam: svg('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'), bar: svg('<path d="M4 5v14M7 5v14M11 5v14M14 5v14M18 5v14M20 5v14"/>'),
  pen: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/>'), list: svg('<path d="M5 6h14M5 12h14M5 18h9"/>'), plus: svg('<path d="M12 5v14M5 12h14"/>') };

/* ---------- eventos ---------- */
const confirmTap = (b, fn) => { if (b.dataset.sure) fn(); else { b.dataset.sure = "1"; b.textContent = "¿Seguro? Toca otra vez"; } };
async function runAnalysis(promiseFn, source) {
  ui.busy = true; render();
  try { const r = await promiseFn(); ui.draft = { items: [...(ui.draft?.items || []), ...r.items], confidence: r.confidence, source, mode: null }; ui.tab = "comida"; }
  catch (e) { toast(e.message); }
  finally { ui.busy = false; render(); }
}

document.addEventListener("click", async (ev) => {
  const tb = ev.target.closest("#tabs button");
  if (tb) { ui.tab = tb.dataset.tab; render(); scrollTo(0, 0); return; }
  const b = ev.target.closest("[data-a]");
  if (!b || b.tagName === "INPUT") return;
  const a = b.dataset.a, id = b.dataset.id;
  if (lifeClick(a, b)) return;
  const er = ui.editRoutine && routine(ui.editRoutine);
  switch (a) {
    case "login": case "signup": {
      const email = $("#lg-email").value.trim(), password = $("#lg-pass").value;
      const { error } = a === "login" ? await supa.auth.signInWithPassword({ email, password }) : await supa.auth.signUp({ email, password });
      if (error) toast(error.message); else if (a === "signup") toast("Cuenta creada. Si pide confirmar el email, revisa tu correo.");
      break; }
    case "logout": await supa.auth.signOut(); resetLocal(); render(); break;
    case "sync": await flush(); await pull(); toast(pending() ? "Quedan cambios por subir" : "Sincronizado"); break;
    case "tab": ui.tab = id; render(); scrollTo(0, 0); break;
    case "week": saveProfile({ week_mode_id: id }); break;
    case "start": if (live) { ui.tab = "entreno"; render(); toast("Ya tienes un entreno en curso"); } else startLive(id); break;
    case "setok": { const s = live.entries[b.dataset.e].sets[b.dataset.s]; s.ok = !s.ok; saveLive(); if (s.ok) startRest(live.rest); render(); break; }
    case "settype": { const s = live.entries[b.dataset.e].sets[b.dataset.s]; const k = Object.keys(SET_TYPES); s.type = k[(k.indexOf(s.type) + 1) % k.length]; saveLive(); render(); break; }
    case "addset": { const en = live.entries[b.dataset.e]; const l = en.sets[en.sets.length - 1] || { kg: 0, reps: 8 }; en.sets.push({ kg: l.kg, reps: l.reps, ok: false, type: "normal", prev: "–" }); saveLive(); render(); break; }
    case "cancellive": confirmTap(b, () => { live = null; saveLive(); stopRest(); render(); }); break;
    case "finish": finishLive(); break;
    case "delworkout": confirmTap(b, () => { db.sets = db.sets.filter((s) => s.workout_id !== id); remove("workouts", id); }); break;
    case "addweight": {
      const w = Number($("#w-new").value), bf = Number($("#bf-new").value);
      if (!w) return toast("Escribe tu peso");
      $("#w-new").value = ""; $("#bf-new").value = "";
      put("body", { id: `manual:${today()}`, measured_at: new Date().toISOString(), weight_kg: w, body_fat_pct: bf || null, lean_mass_kg: bf ? Math.round(w * (1 - bf / 100) * 10) / 10 : null, source: "manual" });
      toast("Peso guardado"); break; }
    case "foodtext": ui.tab = "comida"; ui.draft = { items: ui.draft?.items || [], mode: "text", source: "texto" }; render(); break;
    case "manual": ui.draft = { items: ui.draft?.items || [], mode: "manual", source: "manual" }; render(); break;
    case "analyzetext": { const text = $("#food-text").value.trim(); if (text) runAnalysis(() => analyze({ text }), "texto"); break; }
    case "manualadd": {
      const name = $("#mn-name").value.trim(); if (!name) return toast("Pon el nombre");
      ui.draft.items.push({ name, grams: +$("#mn-g").value || 100, kcal100: +$("#mn-k").value || 0, p100: +$("#mn-p").value || 0, c100: +$("#mn-c").value || 0, f100: +$("#mn-f").value || 0 }); render(); break; }
    case "bcsearch": { const code = $("#bc-code").value.trim(); if (code) runAnalysis(async () => ({ items: [await lookupBarcode(code)], confidence: null }), "codigo"); break; }
    case "grams": { const it = ui.draft.items[id]; it.grams = Math.max(0, (Number(it.grams) || 0) + Number(b.dataset.d)); render(); break; }
    case "draftcancel": ui.draft = null; render(); break;
    case "draftsave": saveDraft(); break;
    case "draftfav": {
      if (!ui.draft?.items.length) return toast("Añade algún alimento");
      const name = ui.draft.items.map((i) => i.name).join(" + ").slice(0, 60);
      put("favorites", { id: uid(), name, items: ui.draft.items }); toast("Guardada como favorita"); break; }
    case "usefav": { const f = db.favorites.find((x) => x.id === id); ui.draft = { items: f.items.map((i) => ({ ...i })), source: "favorita", mode: null }; render(); scrollTo(0, 0); break; }
    case "delfav": remove("favorites", id); break;
    case "delfood": remove("food", id); break;
    case "day": { const d = new Date(`${ui.foodDay}T12:00:00`); d.setDate(d.getDate() + Number(id)); if (dayKey(d) <= today()) { ui.foodDay = dayKey(d); render(); } break; }
    case "meal": ui.meal = id; render(); break;
    case "applyadj": saveProfile({ kcal_offset: (Number(db.profile?.kcal_offset) || 0) + Number(id) }); toast("Ajuste aplicado"); break;
    case "resetadj": saveProfile({ kcal_offset: 0 }); break;
    case "navy": {
      const p = db.profile || {}, tr = weightTrend(db.body);
      if (!p.height_cm || !tr) return toast("Necesitas altura en el perfil y un peso registrado");
      const bf = navyBodyFat({ sex: p.sex, height: +p.height_cm, waist: +$("#nv-waist").value, neck: +$("#nv-neck").value, hip: +$("#nv-hip").value });
      if (!isFinite(bf) || bf <= 2 || bf > 60) return toast("Revisa las medidas");
      const w = Number(tr.last.weight_kg);
      put("body", { id: `cinta:${today()}`, measured_at: new Date().toISOString(), weight_kg: w, body_fat_pct: Math.round(bf * 10) / 10, lean_mass_kg: Math.round(w * (1 - bf / 100) * 10) / 10, source: "manual" });
      toast(`Grasa estimada: ${n1(bf)} %`); break; }
    case "newmode": {
      const used = new Set(db.modes.map((m) => m.plate)); const plate = Object.keys(PLATES).find((p) => !used.has(p)) || "red";
      const m = { id: uid(), name: "Nuevo modo", plate, kind: "fuerza", sets: 4, reps: 8, pct: 75, rest_s: 120, carb_bias: 0, position: db.modes.length };
      db.modes.push(m); put("modes", m); if (!db.profile?.week_mode_id) saveProfile({ week_mode_id: m.id }); break; }
    case "delmode": confirmTap(b, () => remove("modes", id)); break;
    case "newroutine": {
      const name = $("#nr-name").value.trim(); if (!name) return toast("Ponle nombre");
      const r = { id: uid(), name, folder: $("#nr-folder").value.trim() || "General", kind: $("#nr-kind").value, exercise_ids: [], superset_with: {} };
      put("routines", r); ui.editRoutine = r.id; render(); break; }
    case "editroutine": ui.editRoutine = ui.editRoutine === id ? null : id; render(); break;
    case "delroutine": confirmTap(b, () => { ui.editRoutine = null; remove("routines", id); }); break;
    case "pickgroup": ui.pick.group = id; render(); break;
    case "pickadd": {
      const eid = ensureExercise(id);
      if (b.dataset.ctx === "routine" && er) put("routines", { ...er, exercise_ids: [...er.exercise_ids, eid] });
      else { render(); toast("Añadido a tus ejercicios"); }
      break; }
    case "rdel": { const ids = [...er.exercise_ids]; const [gone] = ids.splice(+b.dataset.i, 1); const ss = { ...(er.superset_with || {}) }; delete ss[gone]; Object.keys(ss).forEach((k) => ss[k] === gone && delete ss[k]); put("routines", { ...er, exercise_ids: ids, superset_with: ss }); break; }
    case "rup": { const i = +b.dataset.i; if (i > 0) { const ids = [...er.exercise_ids]; [ids[i - 1], ids[i]] = [ids[i], ids[i - 1]]; put("routines", { ...er, exercise_ids: ids }); } break; }
    case "rss": { const i = +b.dataset.i, a1 = er.exercise_ids[i], a2 = er.exercise_ids[i + 1]; if (!a2) return toast("No hay un ejercicio siguiente"); const ss = { ...(er.superset_with || {}) }; if (ss[a1] === a2) delete ss[a1]; else ss[a1] = a2; put("routines", { ...er, superset_with: ss }); break; }
    case "newex": { const name = $("#ne-name").value.trim(); if (!name) return toast("Ponle nombre"); put("exercises", { id: uid(), name, muscle_group: $("#ne-group").value, equip: $("#ne-equip").value.trim(), e1rm: 0, last_kg: 0 }); toast("Ejercicio añadido"); break; }
  }
});

document.addEventListener("change", async (ev) => {
  const t = ev.target, a = t.dataset.a, c = t.dataset.c;
  if (a === "photo" && t.files[0]) return runAnalysis(() => analyze({ file: t.files[0] }), "foto");
  if (a === "barcode" && t.files[0]) return runAnalysis(async () => ({ items: [await lookupBarcode(await decodeBarcode(t.files[0]).catch(() => { throw new Error("No se leyó el código. Tecléalo debajo."); }))], confidence: null }), "codigo");
  if (a === "hevy" && t.files[0]) {
    try {
      const { workouts, sets } = hevyToRows(await t.files[0].text());
      putMany("workouts", workouts); putMany("sets", sets);
      toast(`Importados ${workouts.length} entrenos y ${sets.length} series`);
    } catch (e) { toast(e.message); }
    return;
  }
  if (c === "kg" || c === "reps") { live.entries[t.dataset.e].sets[t.dataset.s][c] = Number(t.value) || 0; saveLive(); }
  else if (c === "grams") { ui.draft.items[t.dataset.i].grams = Number(t.value) || 0; render(); }
  else if (c === "e1rm") { const e = ex(t.dataset.id); put("exercises", { ...e, e1rm: Number(t.value) || 0 }); }
  else if (c === "mode") { const m = db.modes.find((x) => x.id === t.dataset.id); const k = t.dataset.k; put("modes", { ...m, [k]: ["name", "plate", "kind"].includes(k) ? t.value : Number(t.value) || 0 }); }
  else if (c === "profile") saveProfile({ sex: $("#pf-sex").value, birth_year: Number($("#pf-birth").value) || null, height_cm: Number($("#pf-height").value) || null, activity: Number($("#pf-act").value), goal: $("#pf-goal").value });
});
document.addEventListener("input", (ev) => {
  const t = ev.target;
  if (lifeInput(t)) return;
  if (t.dataset.c !== "pickq") return;
  ui.pick.q = t.value;
  if (t.value && ui.pick.group !== "Todos") { ui.pick.group = "Todos"; document.querySelectorAll('[data-a="pickgroup"]').forEach((c) => c.classList.toggle("on", c.dataset.id === "Todos")); }
  const el = document.getElementById(`pick-list-${t.dataset.ctx}`);
  if (el) el.innerHTML = pickerRows(t.dataset.ctx);
});
$("#gear").addEventListener("click", () => { ui.tab = "ajustes"; render(); scrollTo(0, 0); });
$("#restSkip").addEventListener("click", stopRest);
$("#restPlus").addEventListener("click", () => { restEnd += 30000; restLen += 30; });
addEventListener("online", render); addEventListener("offline", render);
document.addEventListener("visibilitychange", () => { if (!document.hidden && session) flush().then(pull); });

boot();
