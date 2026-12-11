# Desarrollo

Cómo se trabaja en el repositorio de Hodie. Las reglas completas para agentes están en `AGENTS.md` y `CLAUDE.md`.

## Antes de tocar nada

1. Lee `docs/vision.md`. Los principios del producto y las specs viven en la bóveda de conocimiento del proyecto, no en este repositorio.
2. Nada se implementa sin una spec aprobada. La spec de cada tarea (sus `FR` y `SC`) viene en el cuerpo de su issue de GitHub.
3. Todo se escribe en español: código comentado, textos de la interfaz, issues y commits.

## Flujo de una tarea

| Paso | Qué se hace |
|---|---|
| Issue | Una issue por tarea, con el título `[T-xxx] Título`, su milestone (F1, F2 o F3) y la spec en el cuerpo. |
| Rama | `feat/T-xxx-slug`, `fix/T-xxx-slug` o `chore/T-xxx-slug`, siempre desde `main`. |
| Commits | Convencionales y en español: `tipo(T-xxx): descripción`, por ejemplo `feat(T-101): Hoy en una columna`. |
| PR | Contra `main`, con `Closes #N` para cerrar la issue al fusionar. |
| CI | El check `tests` ejecuta `npm test` en cada PR y en cada push a `main`. |
| Despliegue | Al fusionar en `main`, Cloudflare Pages publica la app y GitHub Pages esta documentación. Ver [Despliegue](DESPLIEGUE.md). |

## Estructura del repositorio

| Carpeta | Qué contiene |
|---|---|
| `web/` | La PWA, lo que publica Cloudflare Pages. Sin build ni dependencias npm en el cliente. |
| `functions/api/` | La función `/api/food` de Cloudflare para la IA de comida. |
| `supabase/` | Esquema SQL con RLS por usuario y la Edge Function `health-ingest`. |
| `n8n/` | Flujo de copia de Supabase a Notion. |
| `test/` y `e2e/` | Pruebas con `node --test` y con Playwright. Ver [Pruebas](PRUEBAS.md). |
| `docs/` | Guías que se publican en esta web. |
| `docs-site/` | Diseño y ensamblado de esta web (marca Rumbo Norte). |

## Reglas que no se saltan

- **Stack**: PWA sin build con módulos ES, Supabase con RLS `own_rows`, Cloudflare Pages con Workers AI y n8n hacia Notion. No se cambia sin justificarlo en la issue.
- **IA solo gratuita**: Workers AI y, de respaldo, Gemini con capa gratuita. Toda función de IA tiene alternativa manual.
- **Offline primero**: toda escritura pasa por `put`, `putMany` o `remove` de `web/js/store.js`.
- **Tablas nuevas**: RLS por usuario, trigger `mark_unsynced` y su sincronización en n8n.
- **Interfaz**: estilo Apple con la fuente del sistema, modo claro y oscuro, sin emoji ni serif, cinco pestañas como máximo y acciones diarias en dos toques o menos.
- **Secretos**: nunca en el repositorio ni en la documentación. Solo los nombres de las variables.

## Comprobar un cambio

```bash
npm test                              # pruebas unitarias, sin instalar nada
python -m http.server -d web 8080     # sirve la app en http://localhost:8080
```

Prueba la app a 390 px de ancho, en claro y en oscuro, sin errores en la consola.

## Publicar una guía nueva

1. Escríbela en `docs/` en Markdown.
2. Añádela a la lista `GUIDES` de `docs-site/build.mjs` y, si debe salir en el menú, a `docs-site/_layouts/default.html`.
3. `npm test` comprueba que existe y que sus enlaces apuntan a páginas publicadas.
