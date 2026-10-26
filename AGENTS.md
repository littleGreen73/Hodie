# Hodie · instrucciones para Codex

Hodie es una PWA personal (entreno, comida, cuerpo, diario, ánimo, hábitos y tareas) con versión Pro futura para entrenadores y nutricionistas.

## Antes de tocar nada
1. Lee `.specify/memory/constitution.md` (manda sobre todo lo demás) y `docs/vision.md`.
2. Responde y escribe siempre en español: código comentado, specs, planes, tareas y textos de la interfaz.
3. No implementes nada sin `spec.md` aprobada en `specs/NNN-nombre/`.

## Flujo Spec Kit (skills en `.agents/skills`)
`$speckit-clarify` → `$speckit-plan` → `$speckit-tasks` → `$speckit-analyze` → `$speckit-implement`.
Trabaja una spec cada vez, en una rama con su mismo nombre (p. ej. `004-ux-simple`), para que los scripts encuentren la carpeta.

## Orden de implementación (MVP)
1. `specs/004-ux-simple` — Hoy en una columna, botón «+» global, «Cerrar el día» en una hoja, Progreso en una pantalla.
2. `specs/001-ciclos-y-nutricion` — solo la parte de mesociclo (el macrociclo es fase Estándar).
Después (Estándar): 002 recetas, 003 fichas de ejercicio. Luego (Pro): 005.

## Stack (no cambiar sin justificarlo en plan.md)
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
