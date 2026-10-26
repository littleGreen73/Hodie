// Comida: foto o texto → /api/food (IA gratuita en Cloudflare); código de barras → Open Food Facts.
import { supa } from "./store.js";

/** Reduce la foto a 1024 px y la devuelve en base64 (JPEG). */
export async function photoToBase64(file) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.8).split(",")[1];
}

export async function analyze({ file, text }) {
  if (!navigator.onLine) throw new Error("Sin conexión: apúntalo a mano o inténtalo luego");
  const { data } = await supa.auth.getSession();
  const body = text ? { text } : { image: await photoToBase64(file), mime: "image/jpeg" };
  const r = await fetch("/api/food", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${data.session?.access_token}` },
    body: JSON.stringify(body),
  });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (out.detail) console.error("/api/food:", out.detail);
    throw new Error(out.detail ? `${out.error} (${out.detail})` : out.error || "No se pudo analizar");
  }
  return out; // { items:[{name, grams, kcal100, p100, c100, f100}], confidence }
}

export async function lookupBarcode(code) {
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,product_name_es,brands,nutriments,serving_quantity`);
  const d = await r.json();
  if (d.status !== 1) throw new Error("Producto no encontrado en Open Food Facts");
  const p = d.product, n = p.nutriments || {};
  const kcal = n["energy-kcal_100g"] ?? (n["energy_100g"] ? n["energy_100g"] / 4.184 : 0);
  return { name: [p.product_name_es || p.product_name, p.brands].filter(Boolean).join(" · "),
    grams: Number(p.serving_quantity) || 100, kcal100: Math.round(kcal),
    p100: n.proteins_100g || 0, c100: n.carbohydrates_100g || 0, f100: n.fat_100g || 0 };
}

/** Lee el código de barras de una foto (Safari en iPhone no tiene lector nativo en web). */
export async function decodeBarcode(file) {
  const { BrowserMultiFormatReader } = await import("https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/+esm");
  const url = URL.createObjectURL(file);
  try { return (await new BrowserMultiFormatReader().decodeFromImageUrl(url)).getText(); }
  finally { URL.revokeObjectURL(url); }
}

export const itemTotals = (i) => {
  const f = (Number(i.grams) || 0) / 100;
  return { kcal: Math.round(i.kcal100 * f), protein: Math.round(i.p100 * f * 10) / 10,
    carbs: Math.round(i.c100 * f * 10) / 10, fat: Math.round(i.f100 * f * 10) / 10 };
};
