# Spec 001 · Ciclos de entreno ligados a la comida

**Fase:** MVP (mesociclo) · Estándar (macrociclo) · **Estado:** borrador

## Por qué
Hoy los entrenos son rutinas sueltas y las calorías un objetivo fijo. Quien entrena por bloques (volumen, definición, mantenimiento) tiene que cambiar a mano sus macros cada vez. Hodie debe hacerlo solo.

## Historias de usuario
1. Como usuario, creo un **mesociclo** eligiendo tipo (Volumen, Definición, Mantenimiento, Fuerza), duración (4–16 semanas) y patrón de microciclo (p. ej. 3 semanas de carga + 1 de descarga).
2. Al crearlo, la app me propone calorías y macros a partir de mi peso, metabolismo basal y actividad, y las aplica a Comida desde el primer día del bloque.
3. Cada semana veo en Entreno en qué semana estoy, si toca carga o descarga y qué modo (series × repeticiones × % 1RM) corresponde.
4. Los días de entreno tengo más hidratos que los de descanso, sin configurar nada.
5. Cada lunes la app compara mi ritmo real de peso con el previsto y me sugiere ajustar ±125 kcal; acepto o ignoro con un toque.
6. (Estándar) Planifico una **temporada** (macrociclo) encadenando bloques y veo la curva de peso prevista frente a la real.

## Reglas
- Volumen: +10 % sobre gasto; Definición: −20 %; Mantenimiento: 0 %.
- Proteína 2,0 g/kg (2,6 g/kg de masa magra en definición); grasa ≥ 0,8 g/kg y ≥ 22 % de kcal; el resto, hidratos.
- Día de entreno vs descanso: ±5 % de kcal en hidratos.
- Ejemplo de referencia (80 kg, basal 1.800, actividad 1,55): Volumen ≈ 3.070 kcal · Mantenimiento ≈ 2.790 · Definición ≈ 2.230.
- Solo un mesociclo activo a la vez. Al terminar, propone el siguiente bloque de la temporada o mantenimiento.

## Criterios de aceptación
- [ ] Crear un mesociclo lleva menos de 1 minuto y 4 pantallas como máximo.
- [ ] Hoy muestra el bloque, la semana y el objetivo del día sin entrar en otra pestaña.
- [ ] Cambiar de bloque cambia el objetivo de Comida el mismo día.
- [ ] La sugerencia semanal nunca cambia el objetivo sin confirmación.
- [ ] Las semanas de descarga reducen volumen automáticamente.

## Fuera de alcance
Periodización ondulante diaria, planes para varios deportes a la vez.
