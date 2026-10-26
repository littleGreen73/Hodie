// Supabase → Notion. Código del nodo "Code" de n8n (modo "Run Once for All Items", JavaScript).
// Copia lo pendiente (notion_synced_at vacío) y luego lo marca como copiado. Si una fila cambia en
// Supabase vuelve a quedar pendiente y se actualiza la misma página de Notion (busca por "Supabase ID").

// ======== CONFIGURA AQUÍ ========
const CFG = {
  SUPABASE_URL: "https://TU-PROYECTO.supabase.co",
  SUPABASE_SERVICE_KEY: "TU_SERVICE_ROLE_KEY",      // Project Settings → API → service_role (secreta)
  NOTION_TOKEN: "ntn_TU_TOKEN",                     // notion.so/profile/integrations → Internal integration
  DB: {                                             // ya creadas en tu Notion, página "Modos Gym · Métricas"
    entrenos: "ab9150b9fb3944b09a1d158067127cb1",
    comidas: "1bbe8c4c656e40c6a819b05b711f2ad0",
    cuerpo: "20d7443df37745c1b189a59420dd3b75",
    resumen: "846925031e084c2f9967ba2e423c778b",
  },
  TZ: "Europe/Madrid",
  BATCH: 80, // filas por tabla y ejecución (Notion admite ~3 peticiones/s)
};
// ================================

const helpers = this?.helpers;
async function http(method, url, headers, body) {
  if (helpers?.httpRequest) {
    return helpers.httpRequest({ method, url, headers, body, json: true, returnFullResponse: false });
  }
  const r = await fetch(url, { method, headers: { "content-type": "application/json", ...headers }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${url} → ${r.status} ${t.slice(0, 300)}`);
  return t ? JSON.parse(t) : null;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SB = { apikey: CFG.SUPABASE_SERVICE_KEY, authorization: `Bearer ${CFG.SUPABASE_SERVICE_KEY}` };
const NH = { authorization: `Bearer ${CFG.NOTION_TOKEN}`, "notion-version": "2022-06-28", "content-type": "application/json" };
const sb = (path) => http("GET", `${CFG.SUPABASE_URL}/rest/v1/${path}`, SB);
const sbPatch = (table, filter, body) => http("PATCH", `${CFG.SUPABASE_URL}/rest/v1/${table}?${filter}`, { ...SB, prefer: "return=minimal", "content-type": "application/json" }, body);

// Límites del día en hora de Madrid (con su desfase real, también en cambio de hora)
function bounds(day) {
  const off = new Intl.DateTimeFormat("en", { timeZone: CFG.TZ, timeZoneName: "longOffset" })
    .formatToParts(new Date(`${day}T12:00:00Z`)).find((p) => p.type === "timeZoneName").value.replace("GMT", "") || "+00:00";
  const enc = encodeURIComponent(off);
  return { from: `${day}T00:00:00${enc}`, to: `${day}T23:59:59${enc}` };
}
const localDay = (iso) => new Intl.DateTimeFormat("sv-SE", { timeZone: CFG.TZ }).format(new Date(iso));
const T = (s) => ({ title: [{ text: { content: String(s ?? "").slice(0, 200) } }] });
const R = (s) => ({ rich_text: [{ text: { content: String(s ?? "").slice(0, 1900) } }] });
const N = (x) => ({ number: x === null || x === undefined || x === "" ? null : Math.round(Number(x) * 10) / 10 });
const S = (s) => (s ? { select: { name: String(s).slice(0, 100).replace(/,/g, " ") } } : { select: null });
const D = (iso, withTime = true) => ({ date: { start: withTime ? iso : String(iso).slice(0, 10), time_zone: withTime ? CFG.TZ : undefined } });
const Dt = (iso) => ({ date: { start: new Intl.DateTimeFormat("sv-SE", { timeZone: CFG.TZ, dateStyle: "short", timeStyle: "medium" }).format(new Date(iso)).replace(" ", "T") } });

async function upsertPage(dbId, key, properties) {
  const q = await http("POST", `https://api.notion.com/v1/databases/${dbId}/query`, NH,
    { filter: { property: "Supabase ID", rich_text: { equals: key } }, page_size: 1 });
  await sleep(340);
  if (q.results?.length) await http("PATCH", `https://api.notion.com/v1/pages/${q.results[0].id}`, NH, { properties });
  else await http("POST", "https://api.notion.com/v1/pages", NH, { parent: { database_id: dbId }, properties: { ...properties, "Supabase ID": R(key) } });
  await sleep(340);
}

const log = [];
const touchedDays = new Set();

// 1) Entrenos
const workouts = await sb(`workouts?notion_synced_at=is.null&order=started_at.asc&limit=${CFG.BATCH}`);
for (const w of workouts) {
  const sets = await sb(`workout_sets?workout_id=eq.${encodeURIComponent(w.id)}&select=exercise_name,set_type,kg,reps&order=set_index.asc`);
  const work = sets.filter((s) => s.set_type !== "warmup");
  const byEx = {};
  work.forEach((s) => (byEx[s.exercise_name] ||= []).push(`${s.kg}×${s.reps}`));
  const mins = w.ended_at ? Math.round((new Date(w.ended_at) - new Date(w.started_at)) / 60000) : null;
  await upsertPage(CFG.DB.entrenos, w.id, {
    Rutina: T(w.routine_name), Fecha: Dt(w.started_at), Modo: S(w.mode_name), "Volumen kg": N(w.volume_kg),
    "Duración min": N(mins), Series: N(work.length), Origen: S(w.source),
    Ejercicios: R(Object.entries(byEx).map(([n, xs]) => `${n}: ${xs.join(", ")}`).join("\n")),
  });
  await sbPatch("workouts", `id=eq.${encodeURIComponent(w.id)}`, { notion_synced_at: new Date().toISOString() });
  touchedDays.add(localDay(w.started_at));
}
log.push(`entrenos: ${workouts.length}`);

// 2) Comidas
const foods = await sb(`food_log?notion_synced_at=is.null&order=eaten_at.asc&limit=${CFG.BATCH}`);
for (const f of foods) {
  await upsertPage(CFG.DB.comidas, f.id, {
    Alimento: T(f.name), Fecha: Dt(f.eaten_at), Comida: S(f.meal), Gramos: N(f.grams), kcal: N(f.kcal),
    "Proteína g": N(f.protein), "Hidratos g": N(f.carbs), "Grasa g": N(f.fat), Origen: S(f.source),
  });
  await sbPatch("food_log", `id=eq.${encodeURIComponent(f.id)}`, { notion_synced_at: new Date().toISOString() });
  touchedDays.add(localDay(f.eaten_at));
}
log.push(`comidas: ${foods.length}`);

// 3) Cuerpo (peso/composición) + actividad diaria de Salud, una fila por día
const body = await sb(`body_metrics?notion_synced_at=is.null&order=measured_at.asc&limit=${CFG.BATCH}`);
const health = await sb(`daily_health?notion_synced_at=is.null&order=day.asc&limit=${CFG.BATCH}`);
const days = new Set([...body.map((b) => localDay(b.measured_at)), ...health.map((h) => h.day)]);
for (const day of days) {
  const { from, to } = bounds(day);
  const [b] = await sb(`body_metrics?measured_at=gte.${from}&measured_at=lte.${to}&order=measured_at.desc&limit=1`);
  const [h] = await sb(`daily_health?day=eq.${day}&limit=1`);
  await upsertPage(CFG.DB.cuerpo, `dia:${day}`, {
    "Día": T(day), Fecha: D(day, false), "Peso kg": N(b?.weight_kg), "Grasa %": N(b?.body_fat_pct),
    "Masa magra kg": N(b?.lean_mass_kg), IMC: N(b?.bmi), Pasos: N(h?.steps), "kcal activas": N(h?.active_kcal), Origen: S(b?.source || "salud"),
  });
  touchedDays.add(day);
}
for (const b of body) await sbPatch("body_metrics", `id=eq.${encodeURIComponent(b.id)}`, { notion_synced_at: new Date().toISOString() });
for (const h of health) await sbPatch("daily_health", `day=eq.${h.day}&user_id=eq.${h.user_id}`, { notion_synced_at: new Date().toISOString() });
log.push(`días de cuerpo: ${days.size}`);

// 4) Resumen diario de cada día que ha cambiado
for (const day of touchedDays) {
  const { from, to } = bounds(day);
  const fs = await sb(`food_log?eaten_at=gte.${from}&eaten_at=lte.${to}&select=kcal,protein,carbs,fat`);
  const ws = await sb(`workouts?started_at=gte.${from}&started_at=lte.${to}&select=volume_kg`);
  const [b] = await sb(`body_metrics?measured_at=gte.${from}&measured_at=lte.${to}&order=measured_at.desc&limit=1&select=weight_kg`);
  const sum = (k) => fs.reduce((a, x) => a + Number(x[k] || 0), 0);
  await upsertPage(CFG.DB.resumen, `resumen:${day}`, {
    "Día": T(day), Fecha: D(day, false), "kcal comidas": N(sum("kcal")), "Proteína g": N(sum("protein")),
    "Hidratos g": N(sum("carbs")), "Grasa g": N(sum("fat")), Entrenos: N(ws.length),
    "Volumen kg": N(ws.reduce((a, x) => a + Number(x.volume_kg || 0), 0)), "Peso kg": N(b?.weight_kg),
  });
}
log.push(`resúmenes: ${touchedDays.size}`);

return [{ json: { ok: true, resumen: log.join(" · "), at: new Date().toISOString() } }];
