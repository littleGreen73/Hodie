# Hodie · instrucciones para Claude

- Lee `docs/vision.md` antes de proponer cambios. Principios y specs viven en la bóveda; la spec de cada tarea viene en su issue de GitHub.
- No implementes sin spec aprobada. Una issue cada vez, en rama `feat/T-xxx-slug`; commits `tipo(T-xxx): descripción` y `Closes #N`.
- Stack: PWA sin build (ES modules) en `web/`, Supabase (`supabase/schema.sql`, RLS por usuario), Cloudflare Pages + Workers AI (`functions/api/food.js`), n8n → Notion (`n8n/`).
- Todo en español. Estilo Apple, sin emoji ni serif. Cinco pestañas como máximo.
