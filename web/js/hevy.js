// Importación del CSV de Hevy (Perfil → Ajustes → Exportar y reimportar datos → Exportar entrenos).
// Columnas esperadas: title, start_time, end_time, exercise_title, superset_id, set_index, set_type, weight_kg, reps, ...
// Los ids salen del propio CSV, así que reimportar el mismo fichero no duplica nada.

export function parseCsv(text) {
  const rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); cell = ""; if (row.some((x) => x !== "")) rows.push(row); row = [];
    } else cell += c;
  }
  row.push(cell); if (row.some((x) => x !== "")) rows.push(row);
  const head = rows.shift().map((h) => h.trim().toLowerCase());
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
}

const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
  ene: 0, abr: 3, ago: 7, dic: 11 };
function parseDate(s) {
  if (!s) return null;
  const iso = new Date(s);
  if (!isNaN(iso) && /\d{4}-\d{2}-\d{2}/.test(s)) return iso;
  const m = s.match(/(\d{1,2})\s+([A-Za-zé]{3})[a-z]*\.?\s+(\d{4}),?\s+(\d{1,2}):(\d{2})/);
  if (!m) return isNaN(iso) ? null : iso;
  return new Date(+m[3], MONTHS[m[2].toLowerCase()] ?? 0, +m[1], +m[4], +m[5]);
}
const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").slice(0, 40);

export function hevyToRows(csvText) {
  const lines = parseCsv(csvText);
  if (!lines.length || !("exercise_title" in lines[0])) throw new Error("No parece un CSV de entrenos de Hevy");
  const workouts = new Map(), sets = [];
  for (const l of lines) {
    const start = parseDate(l.start_time);
    if (!start) continue;
    const key = `hevy:${start.toISOString()}:${slug(l.title || "")}`;
    if (!workouts.has(key)) {
      const end = parseDate(l.end_time);
      workouts.set(key, { id: key, external_key: key, started_at: start.toISOString(), ended_at: end ? end.toISOString() : null,
        routine_name: l.title || "Entreno Hevy", mode_name: "Hevy", volume_kg: 0, source: "hevy" });
    }
    const w = workouts.get(key);
    const kg = Number(String(l.weight_kg).replace(",", ".")) || 0, reps = Number(l.reps) || 0;
    const type = (l.set_type || "normal").toLowerCase();
    w.volume_kg += type === "warmup" ? 0 : kg * reps;
    sets.push({ id: `${key}:${slug(l.exercise_title)}:${l.set_index}`, workout_id: key, exercise_name: l.exercise_title,
      set_index: Number(l.set_index) || 0, set_type: type, kg, reps, e1rm: reps > 0 && kg > 0 && reps <= 12 ? Math.round(kg * (1 + reps / 30) * 10) / 10 : null });
  }
  const ws = [...workouts.values()].map((w) => ({ ...w, volume_kg: Math.round(w.volume_kg) }));
  return { workouts: ws, sets };
}
