// Motor de macros: metabolismo basal → gasto total → objetivo → reparto, con ajuste adaptativo semanal.

const GOALS = { cut: -0.2, recomp: 0, bulk: 0.1 };
export const GOAL_LABEL = { cut: "Bajar grasa", recomp: "Recomposición", bulk: "Volumen limpio" };
export const GOAL_RATE = { cut: [-1, -0.5], recomp: [-0.15, 0.15], bulk: [0.25, 0.5] }; // % del peso por semana

const day = (d) => new Date(d).toISOString().slice(0, 10);

/** Media de peso de los últimos 7 días con datos (y la de la semana anterior para el ritmo). */
export function weightTrend(body) {
  const sorted = [...body].filter((b) => b.weight_kg).sort((a, b) => a.measured_at.localeCompare(b.measured_at));
  if (!sorted.length) return null;
  const now = Date.now();
  const avg = (from, to) => {
    const xs = sorted.filter((b) => { const t = new Date(b.measured_at).getTime(); return t > now - from * 864e5 && t <= now - to * 864e5; });
    return xs.length ? xs.reduce((a, b) => a + Number(b.weight_kg), 0) / xs.length : null;
  };
  const last = sorted[sorted.length - 1];
  const a7 = avg(7, 0) ?? Number(last.weight_kg);
  const p7 = avg(14, 7);
  const withFat = [...sorted].reverse().find((b) => b.body_fat_pct);
  return {
    avg7: a7, prev7: p7, weeklyChange: p7 ? a7 - p7 : null,
    last, fatPct: withFat ? Number(withFat.body_fat_pct) : null,
    lean: withFat ? (withFat.lean_mass_kg ? Number(withFat.lean_mass_kg) : a7 * (1 - withFat.body_fat_pct / 100)) : null,
  };
}

/** Gasto real estimado a partir de lo comido y la variación de peso (últimos 14 días). */
export function adaptiveTdee(food, body) {
  const since = Date.now() - 14 * 864e5;
  const days = {};
  food.filter((f) => new Date(f.eaten_at).getTime() > since).forEach((f) => { days[day(f.eaten_at)] = (days[day(f.eaten_at)] || 0) + Number(f.kcal || 0); });
  const logged = Object.values(days).filter((k) => k > 800); // ignora días casi sin registrar
  if (logged.length < 10) return null;
  const ws = body.filter((b) => b.weight_kg && new Date(b.measured_at).getTime() > since)
    .sort((a, b) => a.measured_at.localeCompare(b.measured_at));
  if (ws.length < 6) return null;
  const half = Math.floor(ws.length / 2);
  const m1 = ws.slice(0, half).reduce((a, b) => a + Number(b.weight_kg), 0) / half;
  const m2 = ws.slice(half).reduce((a, b) => a + Number(b.weight_kg), 0) / (ws.length - half);
  const spanDays = Math.max(7, (new Date(ws[ws.length - 1].measured_at) - new Date(ws[0].measured_at)) / 864e5 / 2 + 3.5);
  const intake = logged.reduce((a, b) => a + b, 0) / logged.length;
  return Math.round(intake - ((m2 - m1) / spanDays) * 7700);
}

/** Ajuste de calorías por tipo de mesociclo (FR-003). */
export const MESO_AJUSTE = { volumen: 0.1, definicion: -0.2, mantenimiento: 0, fuerza: 0 };

/** Grasa mínima: 0,8 g/kg de peso y 22 % de las kcal (FR-006). */
const grasaMinima = (peso, kcal) => Math.round(Math.max(peso * 0.8, (kcal * 0.22) / 9));

/**
 * Objetivo de calorías y macros de un mesociclo (FR-003 a FR-007). Lógica pura, sin perfil ni datos.
 * `basal` manda sobre las fórmulas; `masaMagra` activa Katch-McArdle y `gastoReal` pondera al 70 %.
 */
export function objetivoBloque({ peso, basal, actividad = 1.55, tipo, masaMagra = null, gastoReal = null, modo = null }) {
  const bmr = basal ?? (masaMagra ? 370 + 21.6 * masaMagra : null);
  if (bmr === null) throw new Error("Falta el metabolismo basal o la masa magra");
  const formula = Math.round(bmr * actividad);
  const tdee = gastoReal ? Math.round(gastoReal * 0.7 + formula * 0.3) : formula;
  const kcal = Math.round(tdee * (1 + (MESO_AJUSTE[tipo] ?? 0)));
  const protein = Math.round(tipo === "definicion" && masaMagra ? masaMagra * 2.6 : peso * (tipo === "definicion" ? 2.2 : 2.0));
  let fat = grasaMinima(peso, kcal);
  const bias = Number(modo?.carb_bias || 0);
  if (bias) fat = Math.max(fat, Math.round(fat - ((kcal * 0.05) / 9) * bias));
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, protein, carbs, fat, tdee, formula, basal: Math.round(bmr) };
}

export function targets(profile, body, food, mode) {
  const t = weightTrend(body);
  if (!profile || !t || !profile.height_cm || !profile.birth_year) return null;
  const w = t.avg7, age = new Date().getFullYear() - profile.birth_year;
  const bmr = t.lean
    ? 370 + 21.6 * t.lean                                                       // Katch-McArdle
    : 10 * w + 6.25 * profile.height_cm - 5 * age + (profile.sex === "m" ? -161 : 5); // Mifflin-St Jeor
  const formula = Math.round(bmr * (Number(profile.activity) || 1.55));
  const adaptive = adaptiveTdee(food, body);
  const tdee = adaptive ? Math.round(adaptive * 0.7 + formula * 0.3) : formula;
  const goal = profile.goal || "recomp";
  let kcal = Math.round(tdee * (1 + GOALS[goal]));

  const protein = Math.round(goal === "cut" && t.lean ? t.lean * 2.6 : w * (goal === "cut" ? 2.2 : 2.0));
  let fat = grasaMinima(w, kcal);
  kcal += Number(profile.kcal_offset || 0); // ajustes aplicados a mano, siempre en hidratos
  let carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  // Ciclado según el modo de la semana: pasa ~5 % de las calorías entre grasa e hidratos
  const bias = Number(mode?.carb_bias || 0);
  if (bias) {
    fat = Math.max(grasaMinima(w, kcal), Math.round(fat - ((kcal * 0.05) / 9) * bias));
    carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4)); // mismas calorías, otro reparto
  }

  // Sugerencia de ajuste si el ritmo no cuadra con el objetivo
  let suggestion = null;
  if (t.weeklyChange !== null) {
    const ratePct = (t.weeklyChange / w) * 100;
    const [lo, hi] = GOAL_RATE[goal];
    if (ratePct < lo) suggestion = { kcal: +125, text: "Vas por debajo del ritmo objetivo: +125 kcal en hidratos." };
    else if (ratePct > hi) suggestion = { kcal: -125, text: "Vas por encima del ritmo objetivo: −125 kcal en hidratos." };
  }
  return { kcal, protein, carbs, fat, tdee, formula, adaptive, bmr: Math.round(bmr), trend: t,
    ffmi: t.lean ? t.lean / (profile.height_cm / 100) ** 2 : null, suggestion, goal };
}

/** % de grasa por el método de la Marina de EE. UU. (cm). */
export function navyBodyFat({ sex, height, waist, neck, hip }) {
  const log = Math.log10;
  if (sex === "m") return 495 / (1.29579 - 0.35004 * log(waist + hip - neck) + 0.221 * log(height)) - 450;
  return 495 / (1.0324 - 0.19077 * log(waist - neck) + 0.15456 * log(height)) - 450;
}
