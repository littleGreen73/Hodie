# Spec 002 · Biblioteca de recetas

**Fase:** Estándar · **Estado:** borrador

## Por qué
Contar calorías dice cuánto queda, pero no qué cocinar. La biblioteca propone platos españoles saludables que encajan con lo que te queda hoy.

## Historias de usuario
1. Veo en Comida › Recetas una cuadrícula de platos con foto, kcal, proteína y tiempo.
2. El filtro «Me encajan hoy» ordena por lo que mejor cuadra con mis macros restantes.
3. En la ficha veo raciones, macros por ración, ingredientes y pasos; «Añadir a mi día» registra la comida en un toque.
4. «Comprar» manda los ingredientes a una lista (Recordatorios o lista interna).
5. Creo una receta propia pegando un texto o una foto; la IA gratuita la convierte en ingredientes y macros que reviso antes de guardar.
6. Hoy me sugiere una receta para la siguiente comida.

## Reglas
- Datos nutricionales base: BEDCA y Open Food Facts; la IA solo estructura, no inventa valores si hay dato de base.
- Gratis: 30 recetas; Estándar: biblioteca completa e IA; Pro: recetas propias asignables a clientes.

## Criterios de aceptación
- [ ] De Hoy a registrar una receta sugerida: 2 toques.
- [ ] Cambiar raciones recalcula macros al instante.
- [ ] Una receta generada por IA siempre pasa por pantalla de revisión.

## Fuera de alcance
Planificador semanal de menús (se evalúa en Pro).
