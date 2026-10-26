# Hodie · instrucciones para Codex

Hodie es una PWA personal (entreno, comida, cuerpo, diario, ánimo, hábitos y tareas) con versión Pro futura para entrenadores y nutricionistas.

## Antes de tocar nada
1. Lee `docs/vision.md`. Los principios del producto (mandan sobre todo lo demás) y las specs viven en la bóveda de conocimiento, no en este repo.
2. Responde y escribe siempre en español: código comentado, planes, tareas y textos de la interfaz.
3. No implementes nada sin spec aprobada: la spec de cada tarea (sus `FR` y `SC`) viene en el cuerpo de su issue de GitHub.

## Flujo de trabajo
Una issue cada vez (`[T-xxx] Título`), en una rama `feat/T-xxx-slug` (o `fix/`, `chore/`). Commits `tipo(T-xxx): descripción` y `Closes #N` en el commit o PR final.

## Orden de implementación
Sigue los milestones: F1 · MVP (specs 004 y 001 mesociclo), F2 · Estándar (002 recetas, 003 fichas; macrociclo cuando esté especificado), F3 · Pro (005).

## Stack (no cambiar sin justificarlo en la issue o en el TEC-01)
- `web/`: PWA sin build, ES modules, service worker. Sin frameworks ni dependencias npm en el cliente.
- `supabase/schema.sql`: Postgres con RLS `own_rows` por usuario; las tablas nuevas siguen el mismo patrón y el trigger `mark_unsynced`.
- `supabase/functions/health-ingest`: entrada de Apple Salud (Atajo de iOS).
- `functions/api/food.js`: Cloudflare Pages Function con Workers AI (gratis) y Gemini de respaldo. Prohibido usar APIs de IA de pago.
- `n8n/`: copia Supabase → Notion. Toda tabla nueva necesita su sincronización.
- Offline: `web/js/store.js` (caché + cola local). Toda escritura pasa por `put/putMany/remove`.

## Reglas de UI
Estilo Apple (fuente del sistema, modo claro y oscuro con los tokens de `web/css/app.css`), sin emoji ni serif, cinco pestañas como máximo, acciones diarias en dos toques o menos. Diseños de referencia: lienzo «Hodie · ciclos, recetas y ejercicios».

## Comprobar
Sirve `web/` con `python -m http.server` y prueba en móvil (390 px) en claro y oscuro, sin errores en la consola.
