// Datos: caché local + cola de envíos pendientes (funciona sin cobertura) + Supabase.
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "../config.js";

export const supa = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true } });

const CK = "hodie:cache", OK = "hodie:outbox";
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const EMPTY = { profile: null, modes: [], exercises: [], routines: [], workouts: [], sets: [], food: [], favorites: [], body: [], health: [],
  tasks: [], habits: [], habitLogs: [], days: [], memos: [], moments: [] };
const TABLES = { modes: "modes", exercises: "exercises", routines: "routines", workouts: "workouts", sets: "workout_sets",
  food: "food_log", favorites: "food_favorites", body: "body_metrics",
  tasks: "tasks", habits: "habits", habitLogs: "habit_logs", days: "day_entries", memos: "memos", moments: "moments" };

export const db = { ...EMPTY, ...read(CK, {}) };
Object.keys(EMPTY).forEach((k) => { if (k !== "profile" && !Array.isArray(db[k])) db[k] = []; });
let outbox = read(OK, []);
const listeners = new Set();
export const onChange = (fn) => listeners.add(fn);
const emit = () => { write(CK, db); listeners.forEach((f) => f()); };

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
export const pending = () => outbox.length;

/** Guarda una fila (crea o actualiza) en la colección local y la encola para Supabase. */
export function put(coll, row) {
  const list = db[coll];
  const i = list.findIndex((r) => r.id === row.id);
  if (i >= 0) list[i] = { ...list[i], ...row }; else list.unshift(row);
  outbox.push({ op: "upsert", table: TABLES[coll], row: strip(row) });
  write(OK, outbox); emit(); flush();
}
export function putMany(coll, rows) {
  rows.forEach((row) => {
    const list = db[coll];
    const i = list.findIndex((r) => r.id === row.id);
    if (i >= 0) list[i] = { ...list[i], ...row }; else list.unshift(row);
  });
  for (let i = 0; i < rows.length; i += 200) outbox.push({ op: "upsert", table: TABLES[coll], rows: rows.slice(i, i + 200).map(strip) });
  write(OK, outbox); emit(); flush();
}
export function remove(coll, id) {
  db[coll] = db[coll].filter((r) => r.id !== id);
  outbox.push({ op: "delete", table: TABLES[coll], id });
  write(OK, outbox); emit(); flush();
}
export function saveProfile(p) {
  db.profile = { ...(db.profile || {}), ...p };
  outbox.push({ op: "upsert", table: "profiles", row: strip(db.profile) });
  write(OK, outbox); emit(); flush();
}
const strip = (r) => { const o = { ...r }; delete o.user_id; delete o.notion_synced_at; return o; };

let flushing = false;
export async function flush() {
  if (flushing || !navigator.onLine) return;
  const { data } = await supa.auth.getSession();
  if (!data.session) return;
  flushing = true;
  try {
    while (outbox.length) {
      const job = outbox[0];
      let res;
      if (job.op === "delete") res = await supa.from(job.table).delete().eq("id", job.id);
      else res = await supa.from(job.table).upsert(job.rows || job.row, job.table === "workouts" ? { onConflict: "id" } : undefined);
      if (res.error) { console.warn("Sync", job.table, res.error.message); if (res.error.code !== "23505") break; }
      outbox.shift(); write(OK, outbox);
    }
  } finally { flushing = false; listeners.forEach((f) => f()); }
}
addEventListener("online", flush);

/** Descarga todo de Supabase (solo si no hay cambios pendientes, para no pisarlos). */
export async function pull() {
  if (!navigator.onLine || outbox.length) return;
  const since = new Date(Date.now() - 400 * 864e5).toISOString();
  const q = (t) => supa.from(t).select("*");
  const day400 = since.slice(0, 10);
  const [pr, mo, ex, ro, wo, se, fo, fa, bo, he, ta, hb, hl, dy, me, mm] = await Promise.all([
    q("profiles").maybeSingle(), q("modes").order("position"), q("exercises").order("name"), q("routines").order("name"),
    q("workouts").gte("started_at", since).order("started_at", { ascending: false }),
    q("workout_sets").order("set_index").limit(20000),
    q("food_log").gte("eaten_at", new Date(Date.now() - 60 * 864e5).toISOString()).order("eaten_at", { ascending: false }),
    q("food_favorites").order("name"),
    q("body_metrics").gte("measured_at", since).order("measured_at", { ascending: false }),
    q("daily_health").gte("day", day400),
    q("tasks").gte("day", new Date(Date.now() - 60 * 864e5).toISOString().slice(0, 10)),
    q("habits").order("position"),
    q("habit_logs").gte("day", day400).limit(20000),
    q("day_entries").gte("day", day400),
    q("memos").order("day", { ascending: false }).limit(2000),
    q("moments").gte("day", day400).limit(20000),
  ]);
  const all = [pr, mo, ex, ro, wo, se, fo, fa, bo, he, ta, hb, hl, dy, me, mm];
  if (!all.every((r) => !r.error)) return;
  Object.assign(db, { profile: pr.data, modes: mo.data, exercises: ex.data, routines: ro.data, workouts: wo.data,
    sets: se.data, food: fo.data, favorites: fa.data, body: bo.data, health: he.data,
    tasks: ta.data, habits: hb.data, habitLogs: hl.data, days: dy.data, memos: me.data, moments: mm.data });
  emit();
}

export function resetLocal() { localStorage.removeItem(CK); localStorage.removeItem(OK); Object.assign(db, EMPTY); outbox = []; }
