# Spec 001 · Ciclos de entreno ligados a la comida

**Rama**: `001-ciclos-y-nutricion`
**Creada**: 21/10/2026 · **Revisada**: 26/10/2026
**Estado**: Aprobada (26/10/2026) para la parte de mesociclo · la parte de macrociclo sigue en borrador
**Fase**: MVP (mesociclo, historias 1–5) · Estándar (macrociclo, historia 6)
**Depende de**: spec 004 (Hoy muestra el bloque y el objetivo del día).

## Por qué

Hoy los entrenos son rutinas sueltas y las calorías un objetivo fijo. Quien entrena por bloques (volumen, definición, mantenimiento) tiene que cambiar a mano sus macros cada vez. Hodie debe hacerlo solo.

## Vocabulario

- **Mesociclo (bloque)**: periodo de 4–16 semanas con un tipo (Volumen, Definición, Mantenimiento, Fuerza).
- **Microciclo**: patrón semanal que se repite dentro del mesociclo (p. ej. 3 semanas de carga + 1 de descarga).
- **Modo**: los modos que ya existen en la app (Ligero, Volumen, Finde…), con series × repeticiones × % 1RM, descanso y reparto de hidratos. Cada semana del microciclo tiene asignado un modo.
- **Temporada (macrociclo)**: varios mesociclos encadenados (fase Estándar).

## Historias de usuario y pruebas *(obligatorio)*

### Historia 1 · Crear un mesociclo (Prioridad: P1)

Creo un mesociclo eligiendo tipo, duración (4–16 semanas), patrón de microciclo y el modo de cada semana del patrón.

**Por qué esta prioridad**: sin mesociclo no hay nada que ligar a la comida.

**Prueba independiente**: crear un mesociclo de Volumen de 8 semanas con patrón 3 + 1 y comprobar que queda activo.

**Escenarios de aceptación**:

1. **Dado** que no hay mesociclo activo, **cuando** creo uno, **entonces** lo completo en menos de 1 minuto y 4 pantallas como máximo.
2. **Dado** que ya hay un mesociclo activo, **cuando** intento crear otro, **entonces** la app me pide terminar o sustituir el actual (solo uno activo a la vez).

---

### Historia 2 · Calorías y macros del bloque (Prioridad: P1)

Al crear el mesociclo, la app me propone calorías y macros a partir de mi peso, metabolismo basal y actividad, y las aplica a Comida desde el primer día del bloque.

**Por qué esta prioridad**: es el valor central de la spec: la comida sigue al entreno sin configurarla.

**Prueba independiente**: con el perfil de referencia (80 kg, basal 1.800, actividad 1,55), comprobar las calorías de cada tipo.

**Escenarios de aceptación**:

1. **Dado** el perfil de referencia, **cuando** creo un mesociclo, **entonces** el objetivo es ≈ 3.070 kcal en Volumen, ≈ 2.790 en Mantenimiento y Fuerza, y ≈ 2.230 en Definición.
2. **Dado** un mesociclo activo, **cuando** cambio de bloque, **entonces** el objetivo de Comida cambia ese mismo día.
3. **Dado** un mesociclo activo, **cuando** abro Hoy, **entonces** veo el bloque, la semana y el objetivo del día sin entrar en otra pestaña.

---

### Historia 3 · Semana de carga o descarga (Prioridad: P1)

Cada semana veo en Entreno en qué semana estoy, si toca carga o descarga y qué modo corresponde.

**Por qué esta prioridad**: el entreno de cada sesión depende de ello.

**Prueba independiente**: avanzar el calendario hasta la semana de descarga y comprobar series y % 1RM.

**Escenarios de aceptación**:

1. **Dado** la semana 2 de un patrón 3 + 1, **cuando** abro Entreno, **entonces** veo «Semana 2 de 8 · Carga» y el modo asignado.
2. **Dado** una semana de descarga, **cuando** empiezo un entreno, **entonces** cada ejercicio tiene un 40 % menos de series (redondeando, mínimo 1) y el mismo % 1RM del modo.

---

### Historia 4 · Más hidratos los días de entreno (Prioridad: P2)

Los días de entreno tengo más hidratos que los de descanso, sin configurar nada.

**Por qué esta prioridad**: afina el reparto, pero el bloque ya aporta valor sin ello.

**Prueba independiente**: comparar el objetivo de un día planificado de entreno con uno de descanso.

**Escenarios de aceptación**:

1. **Dado** un día con entreno planificado, **cuando** abro Comida, **entonces** el objetivo tiene un +5 % de kcal, todas en hidratos.
2. **Dado** un día de descanso, **cuando** abro Comida, **entonces** el objetivo tiene un −5 % de kcal, todas en hidratos.
3. **Dado** un día de descanso en el que al final entreno, **cuando** guardo el entreno, **entonces** el día pasa a ser de entreno y su objetivo se recalcula.

---

### Historia 5 · Ajuste semanal (Prioridad: P2)

Cada lunes la app compara mi ritmo real de peso con el previsto y me sugiere ajustar ±125 kcal; acepto o ignoro con un toque.

**Por qué esta prioridad**: corrige el rumbo, pero necesita semanas de datos para ser útil.

**Prueba independiente**: con dos semanas de peso por debajo del ritmo, comprobar que el lunes aparece la sugerencia y que no cambia nada sin aceptarla.

**Escenarios de aceptación**:

1. **Dado** que mi media semanal de peso se sale del ritmo del tipo de bloque, **cuando** llega el lunes, **entonces** veo la sugerencia de ±125 kcal en hidratos.
2. **Dado** una sugerencia, **cuando** la ignoro, **entonces** el objetivo no cambia.

---

### Historia 6 · Temporada (macrociclo) (Prioridad: P3 · fase Estándar · borrador)

Planifico una temporada encadenando bloques y veo la curva de peso prevista frente a la real. Al terminar un mesociclo, la app propone el siguiente bloque de la temporada o mantenimiento.

---

### Casos límite

- **Sin mesociclo activo:** el objetivo sale del objetivo del perfil (bajar grasa / recomposición / volumen), como hasta ahora.
- **Sin % de grasa ni masa magra:** el basal se calcula con Mifflin-St Jeor y la proteína en Definición es 2,2 g/kg de peso.
- **Fin del mesociclo sin temporada:** la app propone Mantenimiento o crear un bloque nuevo; hasta que eliges, se aplica Mantenimiento.
- **Entreno planificado que no se hace:** al cerrar el día el objetivo no se corrige hacia atrás; el día queda como planificado.
- **Menos de 2 semanas de datos:** no hay sugerencia semanal; el gasto sale solo de la fórmula.

## Requisitos *(obligatorio)*

### Requisitos funcionales

- **FR-001**: El usuario DEBE poder crear un mesociclo con tipo (Volumen, Definición, Mantenimiento, Fuerza), duración de 4–16 semanas, patrón de microciclo y un modo por semana del patrón.
- **FR-002**: Solo DEBE haber un mesociclo activo a la vez.
- **FR-003**: El objetivo de calorías DEBE ser el gasto × (1 + ajuste del tipo): Volumen +10 %, Definición −20 %, Mantenimiento 0 %, Fuerza 0 %.
- **FR-004**: El gasto DEBE calcularse con Katch-McArdle si hay masa magra o Mifflin-St Jeor si no, × factor de actividad, ponderado al 70 % con el gasto real tras 2 semanas de datos.
- **FR-005**: La proteína DEBE ser 2,0 g/kg de peso; en Definición, 2,6 g/kg de masa magra si la hay y 2,2 g/kg de peso si no.
- **FR-006**: La grasa DEBE ser ≥ 0,8 g/kg de peso y ≥ 22 % de las kcal, también tras el reparto del modo semanal. *Nota:* hoy `web/js/macros.js` deja bajar la grasa a 0,7 g/kg con el modo; se corrige al implementar esta spec.
- **FR-007**: El resto de calorías DEBEN ir a hidratos.
- **FR-008**: Con un mesociclo activo, su tipo DEBE mandar sobre el objetivo del perfil; sin mesociclo, se usa el del perfil.
- **FR-009**: Un día DEBE contar como de entreno si tiene entreno planificado por el microciclo, y pasar a serlo si se guarda un entreno ese día.
- **FR-010**: Los días de entreno DEBEN sumar un +5 % de kcal en hidratos y los de descanso restar un −5 %.
- **FR-011**: Las semanas de descarga DEBEN reducir un 40 % las series de cada ejercicio (redondeando, mínimo 1) manteniendo el % 1RM del modo.
- **FR-012**: Cada lunes, si la media semanal de peso se sale del ritmo del tipo, la app DEBE sugerir ±125 kcal en hidratos, y no DEBE aplicarla sin confirmación.
- **FR-013**: Cambiar de bloque DEBE cambiar el objetivo de Comida el mismo día.
- **FR-014**: Los mesociclos DEBEN guardarse en Supabase con seguridad por usuario y copiarse a Notion, como el resto de datos.

### Entidades clave

- **Mesociclo**: tipo, fecha de inicio, duración en semanas, patrón de microciclo (carga/descarga por semana) y modo de cada semana; estado activo o terminado.
- **Modo** (ya existe): series, repeticiones, % 1RM, descanso, tipo y reparto de hidratos.
- **Objetivo del día**: calorías y macros calculados para una fecha a partir del mesociclo (o del perfil), el tipo de día y los ajustes aceptados.

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **SC-001**: Crear un mesociclo lleva menos de 1 minuto y 4 pantallas como máximo.
- **SC-002**: Con el perfil de referencia, las calorías calculadas no se desvían más de un 1 % de los valores de ejemplo (3.070 / 2.790 / 2.230).
- **SC-003**: Cambiar de bloque cambia el objetivo de Comida el mismo día.
- **SC-004**: La sugerencia semanal nunca cambia el objetivo sin confirmación.
- **SC-005**: Las semanas de descarga reducen un 40 % las series sin intervención del usuario.

## Comprobación contra la constitución

- [x] I · Un solo lugar: vive en Entreno y Comida; no crea pantallas nuevas fuera de ellas.
- [x] II · Cinco pestañas: el mesociclo vive en Entreno, arriba de la vista principal; las rutinas pasan a un toque (spec 004), así que Entreno NO crece. Hoy solo muestra una línea de bloque y objetivo.
- [x] III · Dos toques: crear un mesociclo no es una acción diaria (SC-001: < 1 min, ≤ 4 pantallas); aceptar o ignorar la sugerencia semanal cuesta 1 toque.
- [x] IV · Lo automático no se pregunta: el objetivo del día, el tipo de día y la descarga se deducen (FR-008 a FR-011).
- [x] V · Sin IA de pago: no usa IA.
- [x] VI · Offline primero y Supabase con RLS + copia a Notion: FR-014.
- [x] VII · Estilo Apple, sin emoji ni serif.
- [x] VIII · Todo en español.
- [x] IX · Gratis útil: un mesociclo activo en Gratis; el macrociclo (historia 6) es de Estándar.
- [x] X · Criterios comprobables: SC-001 a SC-005.

## Supuestos

- Los modos actuales se mantienen y se reutilizan como el modo de cada semana del microciclo.
- El objetivo del perfil se conserva como respaldo cuando no hay mesociclo.
- El ritmo de peso esperado por tipo usa los rangos actuales de la app (bajar grasa −1 % a −0,5 %/sem; recomposición ±0,15 %; volumen +0,25 % a +0,5 %); Fuerza y Mantenimiento usan el de recomposición.
- Valores de referencia para adultos sanos que entrenan; con alguna condición médica, conviene validarlos con un profesional.

## Fuera de alcance

Periodización ondulante diaria, planes para varios deportes a la vez.
