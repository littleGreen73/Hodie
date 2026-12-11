// Cloudflare Pages Function: POST /api/food
// Analiza una foto o un texto de comida y devuelve alimentos con gramos y macros por 100 g.
// Bindings / variables (Cloudflare → Pages → Settings):
//   AI               → binding de Workers AI (en wrangler.toml)
//   SUPABASE_URL     → https://xxxx.supabase.co
//   SUPABASE_ANON_KEY
//   VISION_MODEL     (opcional) por defecto @cf/meta/llama-3.2-11b-vision-instruct
//   TEXT_MODEL       (opcional) por defecto @cf/meta/llama-3.1-8b-instruct
//   GEMINI_API_KEY   (opcional) si existe, se usa Gemini en lugar de Workers AI
//   GEMINI_MODEL     (opcional) por defecto gemini-2.5-flash

const PROMPT = `Eres un nutricionista. Identifica cada alimento del plato o de la descripción.
Estima los gramos de cada uno y sus valores por 100 g. Responde SOLO con JSON válido, sin texto extra, con esta forma:
{"items":[{"name":"Arroz blanco cocido","grams":180,"kcal100":130,"p100":2.7,"c100":28,"f100":0.3}],"confidence":"alta|media|baja"}
Nombres en español. Si la descripción da cantidades, respétalas.`;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });

function extractJson(text) {
  const m = String(text || "").match(/\{[\s\S]*\}/);
  if (!m) throw new Error("La IA no devolvió JSON");
  const data = JSON.parse(m[0]);
  const items = (data.items || []).map((i) => ({
    name: String(i.name || "Alimento"),
    grams: Math.max(0, Number(i.grams) || 100),
    kcal100: Number(i.kcal100) || 0,
    p100: Number(i.p100) || 0,
    c100: Number(i.c100) || 0,
    f100: Number(i.f100) || 0,
  }));
  return { items, confidence: data.confidence || "media" };
}

async function checkUser(request, env) {
  const auth = request.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) return false;
  const r = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { authorization: auth, apikey: env.SUPABASE_ANON_KEY },
  });
  return r.ok;
}

async function withWorkersAI(env, { image, text }) {
  const messages = [
    { role: "system", content: PROMPT },
    { role: "user", content: text ? `Descripción: ${text}` : "Analiza la comida de esta foto." },
  ];
  if (image) {
    const model = env.VISION_MODEL || "@cf/meta/llama-3.2-11b-vision-instruct";
    const bytes = [...Uint8Array.from(atob(image), (c) => c.charCodeAt(0))];
    const run = () => env.AI.run(model, { messages, image: bytes, max_tokens: 800 });
    try {
      return (await run()).response;
    } catch (e) {
      // Llama 3.2 Vision exige aceptar la licencia de Meta una vez por cuenta
      if (String(e).toLowerCase().includes("agree")) {
        await env.AI.run(model, { prompt: "agree" });
        return (await run()).response;
      }
      throw e;
    }
  }
  const model = env.TEXT_MODEL || "@cf/meta/llama-3.1-8b-instruct";
  return (await env.AI.run(model, { messages, max_tokens: 800 })).response;
}

async function withGemini(env, { image, text, mime }) {
  const model = env.GEMINI_MODEL || "gemini-2.5-flash";
  const parts = [{ text: PROMPT + (text ? `\nDescripción: ${text}` : "") }];
  if (image) parts.push({ inline_data: { mime_type: mime || "image/jpeg", data: image } });
  const r = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.GEMINI_API_KEY}`,
    { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: "application/json" } }) }
  );
  if (!r.ok) throw new Error(`Gemini ${r.status}`);
  const d = await r.json();
  return d.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "";
}

export async function onRequestPost({ request, env }) {
  // Sin estas variables la función fallaba con un 500 de Cloudflare sin explicación.
  const faltan = ["SUPABASE_URL", "SUPABASE_ANON_KEY"].filter((k) => !env[k]);
  if (!env.GEMINI_API_KEY && !env.AI) faltan.push("AI (binding de Workers AI)");
  if (faltan.length) {
    return json({ error: "Falta configurar el servidor", detail: `Variables sin definir en Cloudflare Pages: ${faltan.join(", ")}` }, 500);
  }
  let ok;
  try { ok = await checkUser(request, env); } catch (e) {
    return json({ error: "No se pudo comprobar la sesión", detail: String(e).slice(0, 200) }, 502);
  }
  if (!ok) return json({ error: "Inicia sesión otra vez" }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Petición no válida" }, 400); }
  const { image, text, mime } = body;
  if (!image && !text) return json({ error: "Manda una foto o una descripción" }, 400);
  if (image && image.length > 6_000_000) return json({ error: "Foto demasiado grande" }, 413);
  try {
    const raw = env.GEMINI_API_KEY ? await withGemini(env, { image, text, mime }) : await withWorkersAI(env, { image, text });
    return json(extractJson(raw));
  } catch (e) {
    return json({ error: "No se pudo analizar. Prueba otra foto o escríbelo.", detail: String(e).slice(0, 200) }, 502);
  }
}
