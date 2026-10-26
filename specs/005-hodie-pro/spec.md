# Spec 005 · Hodie Pro para entrenadores y nutricionistas

**Fase:** Pro · **Estado:** borrador

## Por qué
Los profesionales gestionan clientes con hojas de cálculo, WhatsApp y 3 apps. Hodie ya tiene los datos del cliente conectados; Pro les da un panel para usarlos.

## Historias de usuario
1. Como profesional, invito a un cliente con un enlace; su Hodie Gratis pasa a estar vinculado a mí.
2. En un panel web veo a mis clientes con adherencia de la semana (entrenos, proteína, peso, ánimo).
3. Asigno a un cliente un mesociclo, rutinas con mis modos y recetas; le aparecen en su Hoy.
4. Genero un entreno a partir de una plantilla y los datos del cliente.
5. Comento en el día del cliente; él lo ve en su Diario.
6. Cobro la suscripción del cliente (Stripe) o la gestiono fuera.

## Reglas
- El cliente decide qué comparte (diario y ánimo desactivados por defecto).
- Precio de partida: 12 €/mes hasta 10 clientes.

## Criterios de aceptación
- [ ] Alta de cliente en menos de 2 minutos.
- [ ] El panel carga 30 clientes en menos de 2 s.
- [ ] El cliente puede desvincularse en cualquier momento y sus datos siguen siendo suyos.
