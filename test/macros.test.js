import { test } from "node:test";
import assert from "node:assert/strict";
import { objetivoBloque, targets } from "../web/js/macros.js";

const ref = { peso: 80, basal: 1800, actividad: 1.55 };
const cerca = (real, esperado) => assert.ok(Math.abs(real - esperado) / esperado <= 0.01, `${real} no está a ±1 % de ${esperado}`);

test("SC-002: perfil de referencia, Volumen ≈ 3.070 kcal", () => {
  cerca(objetivoBloque({ ...ref, tipo: "volumen" }).kcal, 3070);
});

test("SC-002: perfil de referencia, Mantenimiento y Fuerza ≈ 2.790 kcal", () => {
  cerca(objetivoBloque({ ...ref, tipo: "mantenimiento" }).kcal, 2790);
  cerca(objetivoBloque({ ...ref, tipo: "fuerza" }).kcal, 2790);
});

test("SC-002: perfil de referencia, Definición ≈ 2.230 kcal", () => {
  cerca(objetivoBloque({ ...ref, tipo: "definicion" }).kcal, 2230);
});

test("FR-005: proteína 2,0 g/kg; en Definición 2,2 g/kg sin masa magra y 2,6 g/kg de masa magra con ella", () => {
  assert.equal(objetivoBloque({ ...ref, tipo: "volumen" }).protein, 160);
  assert.equal(objetivoBloque({ ...ref, tipo: "definicion" }).protein, 176);
  assert.equal(objetivoBloque({ ...ref, tipo: "definicion", masaMagra: 65 }).protein, 169);
});

test("FR-006 y FR-007: grasa ≥ 0,8 g/kg y ≥ 22 % de kcal; el resto, hidratos", () => {
  const o = objetivoBloque({ ...ref, tipo: "definicion" });
  assert.ok(o.fat >= 64);
  assert.ok(o.fat * 9 >= o.kcal * 0.22 - 5);
  assert.ok(Math.abs(o.protein * 4 + o.fat * 9 + o.carbs * 4 - o.kcal) <= 6);
});

test("FR-006: con el modo semanal la grasa no baja de 0,8 g/kg", () => {
  for (const carb_bias of [1, 2, 5, 10]) {
    const o = objetivoBloque({ ...ref, tipo: "definicion", modo: { carb_bias } });
    assert.ok(o.fat >= 64, `grasa ${o.fat} con sesgo ${carb_bias}`);
    assert.ok(o.fat * 9 >= o.kcal * 0.22 - 5);
  }
});

test("FR-004: Katch-McArdle con masa magra y ponderación 70/30 con el gasto real", () => {
  const kma = objetivoBloque({ ...ref, basal: null, tipo: "mantenimiento", masaMagra: 60 });
  assert.equal(kma.basal, Math.round(370 + 21.6 * 60));
  const adaptado = objetivoBloque({ ...ref, tipo: "mantenimiento", gastoReal: 3000 });
  assert.equal(adaptado.tdee, Math.round(3000 * 0.7 + 2790 * 0.3));
});

test("targets(): con modo la grasa tampoco baja de 0,8 g/kg", () => {
  const hoy = new Date().toISOString();
  const perfil = { height_cm: 180, birth_year: 1990, sex: "m", activity: 1.55, goal: "cut" };
  const cuerpo = [{ weight_kg: 80, measured_at: hoy }];
  const r = targets(perfil, cuerpo, [], { carb_bias: 10 });
  assert.ok(r.fat >= 64);
});
