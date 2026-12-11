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

import { extractJson, withWorkersAI } from "../functions/api/food.js";

const plato = { items: [{ name: "Arroz", grams: 180, kcal100: 130, p100: 2.7, c100: 28, f100: 0.3 }], confidence: "alta" };
const foto = btoa("x");

test("T-003: extractJson acepta la respuesta como objeto (modo JSON de Workers AI)", () => {
  assert.equal(extractJson(plato).items[0].name, "Arroz");
});

test("T-003: extractJson saca el JSON de un texto y explica qué dijo la IA si no lo hay", () => {
  assert.equal(extractJson(`Aquí tienes: ${JSON.stringify(plato)} ¡listo!`).items.length, 1);
  assert.throws(() => extractJson("Veo un plato de paella"), /paella/);
  assert.throws(() => extractJson({ items: [] }), /ningún alimento/);
});

test("T-003: la foto se pide en modo JSON", async () => {
  const llamadas = [];
  const env = { AI: { run: async (model, input) => { llamadas.push({ model, input }); return { response: plato }; } } };
  const r = await withWorkersAI(env, { image: foto });
  assert.equal(r, plato);
  assert.ok(llamadas[0].input.response_format);
  assert.match(llamadas[0].model, /vision/);
});

test("T-003: si la visión responde en prosa, el modelo de texto lo convierte a JSON", async () => {
  const llamadas = [];
  const env = { AI: { run: async (model, input) => {
    llamadas.push(model);
    return { response: /vision/.test(model) ? "Un plato de paella con gambas, unos 300 g" : plato };
  } } };
  const r = await withWorkersAI(env, { image: foto });
  assert.equal(r, plato);
  assert.equal(llamadas.length, 2);
  assert.match(llamadas[1], /llama-3\.1-8b/);
});

test("T-003: si el modo JSON falla, se repite sin él", async () => {
  let n = 0;
  const env = { AI: { run: async (model, input) => {
    n++;
    if (input.response_format) throw new Error("JSON Mode couldn't be met");
    return { response: JSON.stringify(plato) };
  } } };
  const r = await withWorkersAI(env, { text: "arroz" });
  assert.equal(extractJson(r).items[0].name, "Arroz");
  assert.equal(n, 2);
});
