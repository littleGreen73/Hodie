# Spec 004 · UX simple: menos toques, menos pantallas

**Rama**: `004-ux-simple`
**Creada**: 21/10/2026 · **Revisada**: 26/10/2026
**Estado**: Aprobada (26/10/2026)
**Fase**: MVP
**Depende de**: nada para empezar; muestra el mesociclo cuando exista la spec 001.

## Por qué

Hodie junta muchas funciones; si cada una tiene su pantalla, la app se vuelve un laberinto. Objetivo: abrir Hoy, ver qué toca y hacerlo.

## Historias de usuario y pruebas *(obligatorio)*

### Historia 1 · Hoy en una sola columna (Prioridad: P1)

Abro la app y Hoy me enseña, de arriba abajo y en este orden: palabra del día en una línea, reflexión de la mañana (se pliega cuando la hago), bloque y objetivo del día, entreno de hoy con botón Empezar, comida sugerida, hábitos sin marcar, tareas prioritarias y, por la noche, «Cerrar el día». Lo ya hecho se pliega.

**Por qué esta prioridad**: Hoy es la única pantalla que hace falta abrir a diario (visión); si no funciona, lo demás no importa.

**Prueba independiente**: con un día de prueba (entreno planificado, 5 hábitos, 3 tareas), abrir Hoy a 390 × 844 px y comprobar orden, plegado y altura.

**Escenarios de aceptación**:

1. **Dado** un día con entreno, 5 hábitos y 3 tareas, **cuando** abro Hoy, **entonces** veo las secciones en el orden indicado y todo cabe en 1,5 alturas de pantalla (≤ 1.266 px a 390 × 844).
2. **Dado** que ya hice la reflexión de la mañana, **cuando** vuelvo a Hoy, **entonces** la reflexión aparece plegada en una línea.
3. **Dado** que son las 20:00 o más tarde, **cuando** abro Hoy, **entonces** aparece «Cerrar el día» al final.
4. **Dado** que no hay mesociclo activo, **cuando** abro Hoy, **entonces** el bloque muestra el objetivo del perfil (bajar grasa / recomposición / volumen) y sus calorías.

---

### Historia 2 · Botón «+» global (Prioridad: P1)

Desde Hoy, Comida y Diario hay un botón «+» que abre: Comida, Peso, Serie suelta, Nota/foto y Ánimo.

**Por qué esta prioridad**: concentra todas las acciones de registro en un único gesto (regla de los dos toques).

**Prueba independiente**: contar los toques de cada acción desde Hoy.

**Escenarios de aceptación**:

1. **Dado** que estoy en Hoy, **cuando** pulso «+» → Ánimo y elijo un valor, **entonces** queda registrado en 2 toques.
2. **Dado** que estoy en Hoy, **cuando** pulso «+» → Comida → Foto, **entonces** tras hacer la foto llego a la pantalla de revisión (3 toques contando la foto).
3. **Dado** que estoy en Comida o Diario, **cuando** pulso «+», **entonces** veo las mismas cinco opciones.

---

### Historia 3 · «Cerrar el día» en una sola hoja (Prioridad: P2)

Por la noche abro «Cerrar el día» (desde Hoy o Diario) y, en una única hoja, marco el ánimo con un toque, los factores, respondo una pregunta estoica y apunto la tarea de mañana.

**Por qué esta prioridad**: cierra el ciclo diario y alimenta Diario y Progreso, pero la app ya es útil sin él.

**Prueba independiente**: completar el cierre sin salir de la hoja y comprobar que la tarea aparece mañana en Hoy.

**Escenarios de aceptación**:

1. **Dado** que abro «Cerrar el día», **cuando** marco ánimo, factores, respuesta y tarea, **entonces** todo se guarda sin cambiar de pantalla.
2. **Dado** que apunté una tarea de mañana, **cuando** abro Hoy al día siguiente, **entonces** aparece entre las tareas prioritarias.

---

### Historia 4 · Pestañas más limpias (Prioridad: P2)

- **Entreno:** arriba el mesociclo y la semana; debajo las sesiones de la semana y el selector Semana (que sale de Hoy). Rutinas, modos y temporada a un toque, no en la vista principal.
- **Comida:** selector «Mi día / Recetas»; registrar comida desde el botón «+» (foto, código de barras, buscar, reciente).
- **Diario:** tira de 7 días, portada y línea de tiempo automática (peso, comidas, entreno, notas, fotos).
- **Progreso:** una sola pantalla con periodo (4 semanas / mesociclo / año): peso, grasa, 1RM, proteína media, hábitos y ánimo. El ánimo se cruza con entreno y sueño.

**Por qué esta prioridad**: ordena lo que ya existe; no añade funciones nuevas.

**Prueba independiente**: recorrer las cinco pestañas y comprobar que ninguna tiene sub-pestañas.

**Escenarios de aceptación**:

1. **Dado** que abro Progreso, **cuando** cambio el periodo, **entonces** todas las métricas se recalculan en la misma pantalla, sin sub-pestañas.
2. **Dado** que abro Entreno, **cuando** quiero editar rutinas o modos, **entonces** llego en un toque desde la vista principal.

---

### Casos límite

- **Sin mesociclo (antes de la spec 001):** Hoy muestra el objetivo del perfil y Entreno las rutinas de la semana.
- **Sin datos de Apple Salud** (Atajo de iOS aún no montado o sin datos del día): los hábitos de sueño 7 h y 10.000 pasos se pueden marcar a mano; en cuanto llega el dato, se marcan solos y no se piden.
- **Sin comidas favoritas ni recientes:** la tarjeta de comida sugerida se oculta.
- **Día sin entreno planificado:** la tarjeta de entreno muestra «Descanso» y el botón Empezar sigue disponible para un entreno libre.
- **Sin conexión:** todo lo anterior funciona desde la caché local y se sincroniza al volver la red.

## Requisitos *(obligatorio)*

### Requisitos funcionales

- **FR-001**: Hoy DEBE mostrar una sola columna con este orden: palabra del día (una línea), reflexión de la mañana, bloque y objetivo del día, entreno de hoy, comida sugerida, hábitos sin marcar, tareas prioritarias y «Cerrar el día» (desde las 20:00).
- **FR-002**: Hoy DEBE plegar en una línea cada sección ya completada.
- **FR-003**: El selector Semana DEBE salir de Hoy y vivir en Entreno.
- **FR-004**: En el MVP, la comida sugerida DEBE salir de las favoritas o de las comidas recientes, elegida según la franja horaria y los macros que quedan por cubrir. Con la spec 002 pasará a sugerir recetas.
- **FR-005**: Hoy, Comida y Diario DEBEN mostrar un botón «+» global con cinco opciones: Comida, Peso, Serie suelta, Nota/foto y Ánimo.
- **FR-006**: «Serie suelta» DEBE registrar una serie de un ejercicio (ejercicio, kg, repeticiones) fuera de un entreno en curso, guardada en el día.
- **FR-007**: Registrar ánimo DEBE costar 2 toques y marcar un hábito 1 toque.
- **FR-008**: Registrar una comida por foto DEBE costar 3 toques contando la foto. *Justificación (principio III):* el tercer toque es el disparo de la cámara, que no se puede eliminar sin quitar la revisión obligatoria de gramos.
- **FR-009**: «Cerrar el día» DEBE ser una única hoja con ánimo (1 toque), factores, una pregunta estoica y la tarea de mañana.
- **FR-010**: Progreso DEBE ser una sola pantalla con selector de periodo (4 semanas / mesociclo / año) y sin sub-pestañas.
- **FR-011**: Los hábitos automáticos (entreno hecho, sueño ≥ 7 h, ≥ 10.000 pasos) DEBEN marcarse solos cuando llega el dato y no pedirse; sin dato del día, DEBEN poder marcarse a mano.
- **FR-012**: Ninguna pantalla principal DEBE tener sub-pestañas, y la app DEBE mantener cinco pestañas (Hoy · Entreno · Comida · Diario · Progreso) con Ajustes tras el engranaje.

### Entidades clave

- **Comida sugerida**: una favorita o reciente propuesta para la franja actual; no se guarda hasta que se registra.
- **Serie suelta**: serie (ejercicio, kg, repeticiones, fecha) que no pertenece a un entreno.
- **Cierre del día**: ánimo, factores, respuesta estoica y tarea de mañana de una fecha.

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **SC-001**: En un iPhone de 390 × 844 px y con un día de entreno, 5 hábitos y 3 tareas, Hoy cabe en 1,5 alturas de pantalla.
- **SC-002**: Registrar ánimo: 2 toques. Marcar hábito: 1 toque. Comida por foto: 3 toques incluyendo la foto.
- **SC-003**: Ninguna de las cinco pestañas tiene sub-pestañas.
- **SC-004**: Los hábitos automáticos nunca piden marcarse cuando el dato del día ya ha llegado.
- **SC-005**: Durante el MVP, lo usas 21 de 28 días (puerta de la fase).

## Comprobación contra la constitución

- [x] I · Un solo lugar: reordena pantallas existentes; no añade apps ni pestañas.
- [x] II · Cinco pestañas: FR-012 las fija; el selector Semana sale de Hoy (Hoy NO crece) y Progreso pierde sus sub-pestañas.
- [x] III · Dos toques: ánimo 2, hábito 1; la comida por foto cuesta 3 y está justificada en FR-008.
- [x] IV · Lo automático no se pregunta: FR-011 (hábitos automáticos).
- [x] V · Sin IA de pago: no añade IA; la foto de comida ya usa IA gratuita y tiene alternativa manual (buscar, código de barras, texto).
- [x] VI · Offline primero: caso límite «Sin conexión».
- [x] VII · Estilo Apple, sin emoji ni serif.
- [x] VIII · Todo en español.
- [x] IX · Gratis útil: todo lo de esta spec está en Gratis.
- [x] X · Criterios comprobables: SC-001 a SC-005.

## Supuestos

- El único usuario del MVP es Luis Miguel, en un iPhone con la PWA instalada.
- Los textos de la palabra del día, frases y preguntas estoicas ya existen en `web/js/words.js`.
- Sin la spec 001 implementada, el «bloque» es el objetivo del perfil.
- La entrada de Apple Salud puede no estar montada al empezar; por eso los hábitos automáticos admiten marca manual.

## Fuera de alcance

Recetas (spec 002), fichas de ejercicio con fotos (spec 003), notificaciones push y recordatorios.
