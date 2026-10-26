# Spec 003 · Fichas de ejercicio con fotos

**Rama**: `003-fichas-ejercicio`
**Creada**: 21/10/2026 · **Revisada**: 26/10/2026 (formato de la plantilla de la bóveda)
**Estado**: Borrador
**Fase**: Estándar (historia 4: Pro)
**Depende de**: spec 001 (lo que toca hoy según el mesociclo); spec 005 para la historia 4.

## Por qué

Las miniaturas con maniquí orientan, pero para aprender la técnica hacen falta fotos, instrucciones y tu historial en el mismo sitio.

## Historias de usuario y pruebas *(obligatorio)*

### Historia 1 · Ficha con fotos e instrucciones (Prioridad: P1)

Al tocar un ejercicio veo foto de inicio y final, músculos, material e instrucciones en español.

**Por qué esta prioridad**: es lo que da sentido a la spec: aprender la técnica.

**Prueba independiente**: abrir la ficha de un ejercicio con fotos y la de uno sin fotos.

**Escenarios de aceptación**:

1. **Dado** un ejercicio con fotos, **cuando** lo toco, **entonces** veo foto de inicio y final, músculos, material e instrucciones en español.
2. **Dado** un ejercicio sin foto, **cuando** lo toco, **entonces** veo la miniatura de maniquí y el resto de la ficha.
3. **Dado** que ya abrí una ficha, **cuando** la vuelvo a abrir sin conexión, **entonces** se ve con sus imágenes en menos de 1 s.

---

### Historia 2 · Mi historial en la ficha (Prioridad: P2)

En la ficha veo mi 1RM estimado de las últimas semanas y lo que toca hoy según el mesociclo.

**Por qué esta prioridad**: une la técnica con el progreso, pero la ficha ya sirve sin ello.

**Prueba independiente**: con 4 semanas de entrenos de un ejercicio, comprobar la evolución del 1RM y el peso de hoy.

**Escenarios de aceptación**:

1. **Dado** que tengo entrenos del ejercicio, **cuando** abro su ficha, **entonces** veo la evolución de mi 1RM estimado de las últimas [NECESITA ACLARACIÓN: cuántas semanas, p. ej. 8] semanas.
2. **Dado** un mesociclo activo, **cuando** abro la ficha, **entonces** veo las series, repeticiones y kg que tocan hoy.

---

### Historia 3 · Añadir con un toque (Prioridad: P2)

Desde la ficha añado el ejercicio a una rutina o al entreno en curso con un toque.

**Por qué esta prioridad**: ahorra pasos, pero las rutinas ya se editan desde Entreno.

**Prueba independiente**: con un entreno en curso, añadir el ejercicio desde su ficha.

**Escenarios de aceptación**:

1. **Dado** un entreno en curso, **cuando** pulso «Añadir» en la ficha, **entonces** el ejercicio entra en el entreno con un toque.

---

### Historia 4 · Vídeo o nota del profesional (Prioridad: P3 · Pro)

Un profesional sube su propio vídeo o nota técnica para sus clientes.

**Por qué esta prioridad**: depende de Hodie Pro (spec 005).

**Prueba independiente**: un cliente vinculado ve el vídeo de su profesional en la ficha.

**Escenarios de aceptación**:

1. **Dado** un cliente vinculado a un profesional, **cuando** abre una ficha con vídeo del profesional, **entonces** lo ve encima de las fotos estándar.

---

### Casos límite

- **Ejercicio del catálogo sin pareja en free-exercise-db:** se mantiene la miniatura de maniquí.
- **Ejercicio creado por el usuario:** ficha sin fotos, con músculos y material que haya indicado.
- **Sin historial del ejercicio:** la ficha no muestra la gráfica de 1RM.
- **Primera apertura sin conexión:** la ficha se muestra sin fotos y con la miniatura.

## Requisitos *(obligatorio)*

### Requisitos funcionales

- **FR-001**: La ficha DEBE mostrar foto de inicio y final, músculos, material e instrucciones en español.
- **FR-002**: Las fotos e instrucciones DEBEN venir de free-exercise-db (licencia Unlicense, ~870 ejercicios), emparejadas con el catálogo actual de 295 ejercicios. wger solo como referencia (CC BY-SA, requiere atribución).
- **FR-003**: Las instrucciones DEBEN traducirse al español mediante [NECESITA ACLARACIÓN: traducción hecha una vez con IA gratuita y revisada a mano, o traducción manual].
- **FR-004**: Sin foto emparejada, la ficha DEBE mantener la miniatura de maniquí.
- **FR-005**: Las imágenes DEBEN guardarse en caché para verse sin conexión tras la primera apertura.
- **FR-006**: La ficha DEBE mostrar la evolución del 1RM estimado del usuario y lo que toca hoy según el mesociclo.
- **FR-007**: La ficha DEBE permitir añadir el ejercicio a una rutina o al entreno en curso con un toque.
- **FR-008**: (Pro) Un profesional DEBE poder adjuntar un vídeo o una nota técnica a un ejercicio para sus clientes.

### Entidades clave

- **Ficha de ejercicio**: ejercicio del catálogo, fotos, músculos, material, instrucciones y fuente.
- **Medio del profesional**: vídeo o nota de un profesional sobre un ejercicio, visible para sus clientes.

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **SC-001**: El 90 % del catálogo de 295 ejercicios tiene al menos una foto.
- **SC-002**: La ficha abre en menos de 1 s con las imágenes en caché tras la primera vez.
- **SC-003**: Añadir un ejercicio al entreno en curso desde la ficha: 1 toque.

## Comprobación contra la constitución

- [x] I · Un solo lugar: la ficha se abre desde Entreno y desde el catálogo; no es otra app.
- [x] II · Cinco pestañas: la ficha es una hoja sobre Entreno; ninguna pestaña crece.
- [x] III · Dos toques: SC-003.
- [x] IV · Lo automático no se pregunta: el 1RM y lo de hoy se calculan solos.
- [x] V · Sin IA de pago: la traducción, si usa IA, es gratuita y se hace una vez.
- [x] VI · Offline primero: FR-005.
- [x] VII · Estilo Apple, sin emoji ni serif.
- [x] VIII · Todo en español: FR-003.
- [x] IX · Gratis útil: las fichas con fotos están en Gratis; Pro solo añade vídeos propios.
- [x] X · Criterios comprobables: SC-001 a SC-003.

## Supuestos

- El catálogo actual de 295 ejercicios (`web/js/catalog.js`) se mantiene como lista base.
- Las imágenes de free-exercise-db se sirven desde el hosting de la app, no desde un tercero.

## Fuera de alcance

Generador de entrenos con IA, análisis de técnica por vídeo.
