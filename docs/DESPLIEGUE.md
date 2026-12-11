# Despliegue en Cloudflare Pages

> **Aquí no hay valores secretos**: solo los nombres de las variables y dónde se sacan. La puesta en marcha completa está en la [guía de instalación](INSTALACION.md).

## 1. Qué se despliega

| Pieza | Dónde está en el repo | Qué hace |
|---|---|---|
| PWA | `web/` | La app. Sin build: Cloudflare publica la carpeta tal cual. |
| Función `/api/food` | `functions/api/food.js` | Analiza la foto o el texto de una comida con IA gratuita (Workers AI; Gemini opcional). |
| Configuración | `wrangler.toml` | Nombre `hodie`, salida `web`, binding `AI`. |

- **Proyecto en Cloudflare:** Workers & Pages → `hodie` (tipo **Pages**, conectado a GitHub `littleGreen73/Hodie`).
- **URL de producción:** https://hodie-90g.pages.dev (el sufijo `-90g` lo puso Cloudflare porque `hodie` estaba cogido).
- **Rama de producción:** `main`. Cada PR genera además una URL de vista previa (`<hash>.hodie-90g.pages.dev` y `<rama>.hodie-90g.pages.dev`), que el bot de Cloudflare comenta en el PR.

## 2. Cómo se despliega

**Automático:** cada push o fusión a `main` despliega producción. No hay que hacer nada.

**Volver a desplegar a mano** (después de cambiar variables o si algo falló):
1. dash.cloudflare.com → Workers & Pages → `hodie`.
2. Pestaña **Deployments** → último despliegue de Production → menú `···` → **Retry deployment**.

**Ajustes de build** (solo si se crea el proyecto de nuevo):
- Create → Pages → **Connect to Git** (en cuentas nuevas, usar «Continue to Pages»: `functions/` y `wrangler.toml` son de Pages, no de Workers).
- Framework **None**, Build command **vacío**, Output directory **`web`**.

## 3. Variables y bindings necesarios

Settings → **Variables and secrets** (entorno Production; también Preview si se quieren probar las vistas previas).

| Nombre | Tipo | Obligatoria | De dónde sale |
|---|---|---|---|
| `SUPABASE_URL` | Texto | Sí | Supabase → Project Settings → Data API. Es la misma que en `web/config.js`. |
| `SUPABASE_ANON_KEY` | Texto | Sí | Supabase → Project Settings → API Keys → `anon public`. Es la misma que en `web/config.js` (pública por diseño; la protege la RLS). |
| `AI` | **Binding** Workers AI | Sí (si no hay Gemini) | Settings → Bindings → Add → Workers AI, nombre `AI`. Debería venir del `wrangler.toml`. |
| `GEMINI_API_KEY` | **Secret** | No | aistudio.google.com → Get API key. Si existe, se usa Gemini en lugar de Llama. Pendiente por decisión (el plan gratuito de Google puede usar los datos). |
| `VISION_MODEL` / `TEXT_MODEL` / `GEMINI_MODEL` | Texto | No | Solo para cambiar el modelo por defecto. |

**Nunca** van aquí ni en el repo: la `service_role` de Supabase, el `INGEST_TOKEN` de `health-ingest` ni el token de Notion.

## 4. Comprobar que funciona

1. Abrir https://hodie-90g.pages.dev e iniciar sesión.
2. Botón de comida → foto o texto → debe devolver alimentos con calorías.
3. Si falla, el aviso de la app muestra el detalle entre paréntesis (desde el PR #56 dice qué variable falta). En el ordenador también sale en la consola del navegador como `/api/food: …`.
4. Logs de la función: Cloudflare → `hodie` → Deployments → despliegue → **Functions** → *Real-time logs*.

## 5. Problemas conocidos

| Síntoma | Causa | Solución |
|---|---|---|
| «No se pudo analizar» sin detalle, error 500 | Faltaban `SUPABASE_URL` / `SUPABASE_ANON_KEY` y la función caía antes de responder (diagnóstico del 11/12/2026). | Añadir las variables y **Retry deployment**. El PR #56 hace que el error lo diga. |
| «Inicia sesión otra vez» (401) | Sesión caducada o URL/clave de Supabase incorrectas en Cloudflare. | Volver a entrar; revisar que las variables coinciden con `web/config.js`. |
| Error que menciona «agree» | Llama 3.2 Vision exige aceptar la licencia de Meta una vez por cuenta. | La función lo acepta sola en el primer uso; si persiste, reintentar. |
| Vistas previas de PR sin IA | Las variables solo están en Production. | Añadirlas también en Preview. |

## 6. Historial

- 26/10/2026 · Proyecto creado y publicado en `hodie-90g.pages.dev`, binding `AI` hecho. Faltaban variables.
- 26/10/2026 · `004eb9c` muestra el detalle del error de `/api/food`.
- 11/12/2026 · Diagnóstico: faltan las variables de Supabase. PR #56 para que el error diga qué falta.
