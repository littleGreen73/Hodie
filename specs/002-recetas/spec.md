# Spec 002 · Biblioteca de recetas

**Rama**: `002-recetas`
**Creada**: 21/10/2026 · **Revisada**: 26/10/2026 (formato de la plantilla de la bóveda)
**Estado**: Borrador
**Fase**: Estándar
**Depende de**: spec 004 (selector «Mi día / Recetas» en Comida y comida sugerida en Hoy).

## Por qué

Contar calorías dice cuánto queda, pero no qué cocinar. La biblioteca propone platos españoles saludables que encajan con lo que te queda hoy.

## Historias de usuario y pruebas *(obligatorio)*

### Historia 1 · Ver y registrar recetas (Prioridad: P1)

En Comida › Recetas veo una cuadrícula de platos con foto, kcal, proteína y tiempo. En la ficha veo raciones, macros por ración, ingredientes y pasos; «Añadir a mi día» registra la comida en un toque.

**Por qué esta prioridad**: es el núcleo de la biblioteca; sin ella no hay nada que sugerir.

**Prueba independiente**: abrir una receta, cambiar las raciones y añadirla al día.

**Escenarios de aceptación**:

1. **Dado** que abro Comida › Recetas, **cuando** toco un plato, **entonces** veo raciones, macros por ración, ingredientes y pasos.
2. **Dado** una ficha abierta, **cuando** cambio las raciones, **entonces** los macros se recalculan al instante.
3. **Dado** una ficha abierta, **cuando** pulso «Añadir a mi día», **entonces** la comida queda registrada en la franja actual con un toque.

---

### Historia 2 · «Me encajan hoy» y sugerencia en Hoy (Prioridad: P1)

El filtro «Me encajan hoy» ordena las recetas por lo que mejor cuadra con mis macros restantes, y Hoy me sugiere una receta para la siguiente comida.

**Por qué esta prioridad**: es lo que diferencia la biblioteca de un recetario: te dice qué cocinar ahora.

**Prueba independiente**: con 60 g de proteína y 800 kcal restantes, comprobar el orden del filtro y la tarjeta de Hoy.

**Escenarios de aceptación**:

1. **Dado** unos macros restantes, **cuando** activo «Me encajan hoy», **entonces** arriba aparecen las recetas que menos se desvían de lo que queda.
2. **Dado** que abro Hoy, **cuando** hay receta sugerida, **entonces** la registro en 2 toques.

---

### Historia 3 · Receta propia con IA (Prioridad: P2)

Creo una receta propia pegando un texto o una foto; la IA gratuita la convierte en ingredientes y macros, que reviso antes de guardar.

**Por qué esta prioridad**: amplía la biblioteca con lo que ya cocinas, pero la biblioteca base funciona sin ello.

**Prueba independiente**: pegar el texto de una receta y comprobar que pasa por la pantalla de revisión.

**Escenarios de aceptación**:

1. **Dado** un texto o una foto de receta, **cuando** la IA la estructura, **entonces** siempre llego a una pantalla de revisión antes de guardar.
2. **Dado** que la IA no está disponible, **cuando** creo la receta, **entonces** puedo introducir ingredientes y gramos a mano.

---

### Historia 4 · Lista de la compra (Prioridad: P3)

«Comprar» manda los ingredientes de una receta a una lista.

**Por qué esta prioridad**: cómoda, pero no imprescindible para elegir y registrar comida.

**Prueba independiente**: pulsar «Comprar» en una receta y ver los ingredientes en la lista.

**Escenarios de aceptación**:

1. **Dado** una receta, **cuando** pulso «Comprar», **entonces** sus ingredientes aparecen en la lista elegida, ajustados a las raciones.

---

### Casos límite

- **Ingrediente sin dato en BEDCA ni Open Food Facts:** la IA puede proponer un valor, marcado como estimado, que se revisa antes de guardar.
- **Usuario Gratis que llega a la receta 31:** ve la ficha bloqueada con la explicación de Estándar; nunca pierde las recetas propias ya creadas.
- **Sin conexión:** las recetas ya abiertas y las propias se ven desde la caché; la IA y la sincronización esperan a la red.
- **Sin macros restantes (día ya cubierto):** «Me encajan hoy» prioriza las recetas más ligeras.

## Requisitos *(obligatorio)*

### Requisitos funcionales

- **FR-001**: Comida › Recetas DEBE mostrar una cuadrícula con foto, kcal, proteína y tiempo de cada plato.
- **FR-002**: La ficha DEBE mostrar raciones, macros por ración, ingredientes y pasos, y recalcular los macros al cambiar las raciones.
- **FR-003**: «Añadir a mi día» DEBE registrar la receta en un toque, en la franja actual.
- **FR-004**: El filtro «Me encajan hoy» DEBE ordenar por cercanía a los macros restantes del día.
- **FR-005**: Hoy DEBE sugerir una receta para la siguiente comida (sustituye a la sugerencia por favoritas o recientes de la spec 004, FR-004).
- **FR-006**: Los valores nutricionales DEBEN salir de BEDCA y Open Food Facts; la IA solo estructura y NO DEBE inventar un valor si hay dato de base.
- **FR-007**: Una receta creada con IA DEBE pasar siempre por una pantalla de revisión, y DEBE poder crearse a mano sin IA.
- **FR-008**: «Comprar» DEBE mandar los ingredientes a [NECESITA ACLARACIÓN: una lista interna de Hodie, Recordatorios de iOS (necesita un Atajo, porque una PWA no escribe en Recordatorios) o ambas].
- **FR-009**: Gratis DEBE incluir 30 recetas; Estándar, la biblioteca completa y la IA; Pro, recetas propias asignables a clientes (spec 005).
- **FR-010**: Las recetas de la biblioteca DEBEN venir de [NECESITA ACLARACIÓN: quién escribe la biblioteca inicial (curada a mano, generada con IA y revisada, o una fuente abierta), cuántas recetas tiene y de dónde salen las fotos].
- **FR-011**: Las recetas propias DEBEN guardarse en Supabase con RLS por usuario y copiarse a Notion.

### Entidades clave

- **Receta**: nombre, foto, tiempo, raciones, pasos, origen (biblioteca o propia) y nivel (Gratis o Estándar).
- **Ingrediente de receta**: alimento, gramos y su referencia en BEDCA u Open Food Facts (o «estimado»).
- **Lista de la compra**: ingredientes pendientes con su cantidad.

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **SC-001**: De Hoy a registrar una receta sugerida: 2 toques.
- **SC-002**: Cambiar raciones recalcula los macros en menos de 100 ms.
- **SC-003**: El 100 % de las recetas creadas con IA pasan por la pantalla de revisión.
- **SC-004**: [NECESITA ACLARACIÓN: objetivo de uso, p. ej. «el X % de las comidas registradas en la fase Estándar salen de una receta»].

## Comprobación contra la constitución

- [x] I · Un solo lugar: vive dentro de Comida, no es otra app.
- [x] II · Cinco pestañas: Recetas es un selector dentro de Comida (spec 004), no una pestaña nueva.
- [x] III · Dos toques: SC-001.
- [x] IV · Lo automático no se pregunta: los macros salen de la base de datos, no se piden.
- [x] V · Sin IA de pago: IA gratuita con alternativa manual (FR-007).
- [x] VI · Offline primero; Supabase con RLS y copia a Notion (FR-011).
- [ ] VII · Estilo Apple: pendiente de validar con el diseño de la cuadrícula (lienzo «Hodie · ciclos, recetas y ejercicios»).
- [x] VIII · Todo en español.
- [x] IX · Gratis útil: 30 recetas en Gratis y la creación manual no se recorta.
- [ ] X · Criterios comprobables: falta SC-004.

## Supuestos

- Las recetas son platos españoles saludables, con ingredientes de supermercado.
- La spec 004 está implementada (selector «Mi día / Recetas» y tarjeta de sugerencia en Hoy).

## Fuera de alcance

Planificador semanal de menús (se evalúa en Pro).
