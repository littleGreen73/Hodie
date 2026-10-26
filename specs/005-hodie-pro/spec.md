# Spec 005 · Hodie Pro para entrenadores y nutricionistas

**Rama**: `005-hodie-pro`
**Creada**: 21/10/2026 · **Revisada**: 26/10/2026 (formato de la plantilla de la bóveda)
**Estado**: Borrador
**Fase**: Pro
**Depende de**: specs 001 (mesociclos), 002 (recetas) y 004 (Hoy y Diario).

## Por qué

Los profesionales gestionan clientes con hojas de cálculo, WhatsApp y 3 apps. Hodie ya tiene los datos del cliente conectados; Pro les da un panel para usarlos.

## Vocabulario

- **Profesional**: entrenador o nutricionista con suscripción Pro.
- **Cliente**: usuario de Hodie (Gratis o Estándar) vinculado a un profesional.
- **Adherencia**: grado en que el cliente cumple la semana (entrenos hechos, proteína, peso, ánimo).

## Historias de usuario y pruebas *(obligatorio)*

### Historia 1 · Invitar y vincular a un cliente (Prioridad: P1)

Como profesional, invito a un cliente con un enlace; su Hodie pasa a estar vinculado a mí, y él decide qué comparte.

**Por qué esta prioridad**: sin vínculo no hay nada que ver ni asignar.

**Prueba independiente**: invitar a una cuenta de prueba y comprobar qué datos ve el profesional.

**Escenarios de aceptación**:

1. **Dado** un profesional, **cuando** envía el enlace y el cliente lo acepta, **entonces** el alta se completa en menos de 2 minutos.
2. **Dado** un cliente recién vinculado, **cuando** el profesional abre su ficha, **entonces** no ve diario ni ánimo salvo que el cliente los active.
3. **Dado** un cliente vinculado, **cuando** se desvincula, **entonces** el profesional deja de ver sus datos y el cliente los conserva todos.

---

### Historia 2 · Panel de clientes con adherencia (Prioridad: P1)

En un panel veo a mis clientes con la adherencia de la semana (entrenos, proteína, peso, ánimo).

**Por qué esta prioridad**: es lo que el profesional paga: ver a todos sus clientes de un vistazo.

**Prueba independiente**: con 10 clientes de prueba, comprobar la adherencia y el tiempo de carga.

**Escenarios de aceptación**:

1. **Dado** un profesional con clientes, **cuando** abre el panel, **entonces** ve a cada cliente con su adherencia de la semana.
2. **Dado** el número máximo de clientes del plan, **cuando** abre el panel, **entonces** carga en menos de 2 s.

---

### Historia 3 · Asignar planes (Prioridad: P2)

Asigno a un cliente un mesociclo, rutinas con mis modos y recetas; le aparecen en su Hoy. También genero un entreno a partir de una plantilla y los datos del cliente.

**Por qué esta prioridad**: aporta mucho valor, pero el panel ya sirve para seguir a los clientes.

**Prueba independiente**: asignar un mesociclo y comprobar que aparece en el Hoy del cliente.

**Escenarios de aceptación**:

1. **Dado** un cliente vinculado, **cuando** le asigno un mesociclo, **entonces** al abrir Hoy ve el bloque y su objetivo.
2. **Dado** una plantilla de entreno, **cuando** la aplico a un cliente, **entonces** los kg se ajustan a su 1RM estimado.

---

### Historia 4 · Comentar el día del cliente (Prioridad: P2)

Comento en el día del cliente; él lo ve en su Diario.

**Por qué esta prioridad**: sustituye el WhatsApp, pero no es imprescindible para el seguimiento.

**Prueba independiente**: comentar un día y verlo en el Diario del cliente.

**Escenarios de aceptación**:

1. **Dado** un día del cliente, **cuando** el profesional comenta, **entonces** el comentario aparece en la línea de tiempo de ese día en el Diario del cliente.

---

### Historia 5 · Cobro (Prioridad: P3)

Cobro la suscripción del cliente con Stripe o la gestiono fuera de Hodie.

**Por qué esta prioridad**: el profesional puede cobrar fuera mientras tanto.

**Prueba independiente**: alta de un pago en modo de prueba de Stripe.

**Escenarios de aceptación**:

1. **Dado** un cliente vinculado, **cuando** el profesional activa el cobro, **entonces** el cliente recibe el enlace de pago de Stripe.

---

### Casos límite

- **Cliente que desactiva compartir en mitad de la semana:** el panel deja de mostrar esos datos desde ese momento.
- **Profesional que llega al máximo de clientes del plan:** no puede invitar a más hasta cambiar de plan.
- **Profesional que cancela Pro:** sus clientes siguen con su Hodie y sus datos; los planes asignados se quedan como propios del cliente.
- **Cliente vinculado a dos profesionales:** [NECESITA ACLARACIÓN: se permite (p. ej. un entrenador y un nutricionista) o solo uno].

## Requisitos *(obligatorio)*

### Requisitos funcionales

- **FR-001**: El profesional DEBE poder invitar a un cliente con un enlace.
- **FR-002**: El cliente DEBE decidir qué comparte; diario y ánimo DEBEN estar desactivados por defecto.
- **FR-003**: El cliente DEBE poder desvincularse en cualquier momento y conservar todos sus datos.
- **FR-004**: El panel DEBE mostrar la adherencia semanal de cada cliente (entrenos, proteína, peso, ánimo si lo comparte).
- **FR-005**: El panel DEBE vivir en [NECESITA ACLARACIÓN: la misma PWA, como vista de escritorio para cuentas Pro, o una web aparte; la constitución (principio I) pide una única app].
- **FR-006**: El profesional DEBE poder asignar mesociclos, rutinas con sus modos y recetas, que aparecen en el Hoy del cliente.
- **FR-007**: El profesional DEBE poder generar un entreno desde una plantilla y los datos del cliente.
- **FR-008**: Los comentarios del profesional DEBEN aparecer en el Diario del cliente, en el día comentado.
- **FR-009**: El cobro DEBE poder hacerse con Stripe o gestionarse fuera de Hodie.
- **FR-010**: El acceso del profesional DEBE limitarse por RLS a los datos que el cliente comparte; hoy las reglas son `own_rows` (solo el propio usuario) y habrá que ampliarlas.
- **FR-011**: El precio de partida DEBE ser 12 €/mes hasta [NECESITA ACLARACIÓN: 10 clientes, según la regla original, o 30, según el criterio de carga del panel; y precio a partir de ese número].

### Entidades clave

- **Vínculo**: profesional, cliente, fecha de alta y permisos de lo que se comparte.
- **Asignación**: mesociclo, rutina o receta que un profesional asigna a un cliente.
- **Comentario**: texto del profesional sobre un día del cliente.
- **Suscripción Pro**: plan del profesional, número máximo de clientes y estado del cobro.

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **SC-001**: Alta de cliente en menos de 2 minutos.
- **SC-002**: El panel carga el máximo de clientes del plan en menos de 2 s.
- **SC-003**: El cliente puede desvincularse en cualquier momento y sus datos siguen siendo suyos.
- **SC-004**: 3 de 3–5 profesionales piloto pagan (puerta de la fase Pro).

## Comprobación contra la constitución

- [ ] I · Un solo lugar: pendiente de FR-005 (el panel en la misma PWA o aparte).
- [x] II · Cinco pestañas: para el cliente, todo llega a Hoy y Diario; no hay pestaña nueva.
- [x] III · Dos toques: las acciones diarias del cliente no cambian.
- [x] IV · Lo automático no se pregunta: la adherencia se calcula sola.
- [x] V · Sin IA de pago: la generación desde plantilla no usa IA de pago.
- [ ] VI · Datos del usuario primero: pendiente de diseñar RLS compartida (FR-010).
- [x] VII · Estilo Apple, sin emoji ni serif.
- [x] VIII · Todo en español.
- [x] IX · Gratis para profesionales: Pro añade el panel sin recortar el Hodie del cliente.
- [x] X · Criterios comprobables: SC-001 a SC-004.

## Supuestos

- Los clientes usan Hodie Gratis o Estándar; Pro es solo para el profesional.
- La fase Pro empieza con 3–5 profesionales piloto.

## Fuera de alcance

Marca propia en PDF y enlaces, plantillas compartidas entre profesionales (fase Escala).
