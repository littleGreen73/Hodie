import { test } from "node:test";
import assert from "node:assert/strict";
import { onRequestPost } from "../functions/api/food.js";

const peticion = () => new Request("https://hodie.test/api/food", {
  method: "POST",
  headers: { authorization: "Bearer x", "content-type": "application/json" },
  body: JSON.stringify({ text: "un plátano" }),
});

test("T-003: sin variables de Supabase responde JSON que dice cuáles faltan", async () => {
  const r = await onRequestPost({ request: peticion(), env: { AI: {} } });
  assert.equal(r.status, 500);
  const d = await r.json();
  assert.match(d.detail, /SUPABASE_URL/);
  assert.match(d.detail, /SUPABASE_ANON_KEY/);
});

test("T-003: sin binding de IA ni Gemini también lo dice", async () => {
  const r = await onRequestPost({ request: peticion(), env: { SUPABASE_URL: "https://x", SUPABASE_ANON_KEY: "k" } });
  const d = await r.json();
  assert.match(d.detail, /AI/);
});

test("T-003: si Supabase no responde, devuelve JSON y no un 500 vacío", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error("sin red"); };
  try {
    const r = await onRequestPost({ request: peticion(), env: { SUPABASE_URL: "https://x", SUPABASE_ANON_KEY: "k", AI: {} } });
    assert.equal(r.status, 502);
    assert.match((await r.json()).detail, /sin red/);
  } finally { globalThis.fetch = original; }
});
