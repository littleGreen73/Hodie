// Supabase Edge Function: recibe los datos de Apple Salud enviados por el Atajo del iPhone.
// Secrets necesarios (supabase secrets set ...):
//   INGEST_TOKEN    → clave larga que pondrás también en el Atajo
//   INGEST_USER_ID  → tu user id de Supabase (Authentication → Users)
// SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY los inyecta Supabase automáticamente.
//
// Cuerpo esperado (cualquier campo puede faltar):
// { "date": "2026-10-18", "weight_kg": 78.4, "body_fat_pct": 17.8, "lean_mass_kg": 64.4,
//   "bmi": 23.1, "steps": 9120, "active_kcal": 640, "sleep_h": 7.4 }

import { createClient } from "npm:@supabase/supabase-js@2.45.4";

const num = (v: unknown) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(String(v).replace(",", ".").replace(/[^0-9.\-]/g, ""));
  return Number.isFinite(n) ? n : null;
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Usa POST", { status: 405 });
  if (req.headers.get("x-ingest-token") !== Deno.env.get("INGEST_TOKEN")) {
    return new Response("Token incorrecto", { status: 401 });
  }
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return new Response("JSON no válido", { status: 400 }); }

  const userId = Deno.env.get("INGEST_USER_ID")!;
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const day = String(body.date || new Date().toISOString().slice(0, 10)).slice(0, 10);
  const out: string[] = [];

  let weight = num(body.weight_kg);
  const fat = num(body.body_fat_pct);
  // Salud a veces da el % de grasa como fracción (0.178)
  const fatPct = fat !== null && fat < 1 ? fat * 100 : fat;
  let lean = num(body.lean_mass_kg);
  if (weight && fatPct && !lean) lean = Math.round(weight * (1 - fatPct / 100) * 10) / 10;

  if (weight) {
    const { error } = await db.from("body_metrics").upsert({
      id: `salud:${day}`, user_id: userId, measured_at: `${day}T08:00:00Z`,
      weight_kg: weight, body_fat_pct: fatPct, lean_mass_kg: lean, bmi: num(body.bmi),
      source: "salud", notion_synced_at: null,
    });
    out.push(error ? `peso: ${error.message}` : "peso ok");
  }
  const steps = num(body.steps), kcal = num(body.active_kcal), sleep = num(body.sleep_h);
  if (steps !== null || kcal !== null || sleep !== null) {
    const { error } = await db.from("daily_health").upsert({
      user_id: userId, day, steps: steps === null ? null : Math.round(steps), active_kcal: kcal, sleep_h: sleep, notion_synced_at: null,
    });
    out.push(error ? `actividad: ${error.message}` : "actividad ok");
  }
  return new Response(JSON.stringify({ day, result: out.length ? out : ["sin datos"] }), {
    headers: { "content-type": "application/json" },
  });
});
