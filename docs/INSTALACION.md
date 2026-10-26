# Hodie — MVP

Una sola app para tu día: entreno por modos, contador de calorías, peso y composición, diario de vida con portada del día, reflexión estoica y ánimo, tareas y hábitos. Todo en Supabase, con copia en Notion.

PWA personal de entreno + contador de calorías + peso y composición corporal, con copia de todo en Notion. Coste: 0 €.

## Stack

| Pieza | Tecnología | Para qué | Coste |
|---|---|---|---|
| App | PWA en HTML + JS (módulos ES, sin build) | Se instala en el iPhone desde Safari | 0 € |
| Hosting | Cloudflare Pages | Sirve la app y la función `/api/food` | Gratis |
| IA de comida | Cloudflare Workers AI (Llama 3.2 Vision) · opcional Gemini Flash | Foto/texto → alimentos y macros | Gratis (10.000 neuronas/día) |
| Códigos de barras | Open Food Facts | Datos exactos de productos envasados | Gratis |
| Base de datos | Supabase (Postgres + Auth + RLS) | Datos principales, login | Plan gratuito |
| Entrada de Salud | Atajos de iOS → Edge Function `health-ingest` | Peso, % grasa, masa magra, pasos, kcal activas | Gratis |
| Copia a Notion | n8n (Mac Mini) cada 30 min | Entrenos, comidas, cuerpo y resumen diario | Gratis |
| Báscula | Mi Body Composition Scale 2 → Zepp Life → Apple Salud | Peso y composición | — |

```
iPhone (PWA) ──► Supabase ◄── Atajo iOS ◄── Apple Salud ◄── Zepp Life ◄── Báscula
     │                │
     └─► /api/food    └──► n8n (Mac Mini) ──► Notion "Modos Gym · Métricas (puedes renombrar la página a "Hodie · Métricas")"
        (Workers AI)
```

La app guarda en el propio iPhone y sube a Supabase cuando hay red, así que en el gimnasio funciona sin cobertura.

## Estructura

```
web/                      la PWA (lo que publica Cloudflare)
  index.html  config.js   ← pon aquí tu URL y anon key de Supabase
  css/app.css  sw.js  manifest.webmanifest  icons/
  js/app.js     pantallas: Hoy, Entreno, Comida, Progreso, Ajustes
  js/store.js   caché local + cola sin conexión + Supabase
  js/macros.js  motor de macros (Katch-McArdle / Mifflin, ajuste semanal)
  js/food.js    foto/texto → IA, código de barras → Open Food Facts
  js/hevy.js    importador del CSV de Hevy
  js/life.js    diario, reflexión, ánimo, tareas y hábitos
  js/words.js   palabras del día, frases y preguntas estoicas
  js/catalog.js biblioteca de 295 ejercicios por músculo
  js/thumb.js   miniaturas de ejercicio (músculo + material)
functions/api/food.js     función de Cloudflare que llama a la IA
supabase/schema.sql       tablas + seguridad por usuario
supabase/functions/health-ingest/index.ts   recibe datos del Atajo
n8n/hodie-notion.json flujo para importar en n8n
n8n/sync-notion.js        el mismo código del nodo, legible
wrangler.toml             binding de Workers AI
```

---

## Instalación (≈ 1 h la primera vez)

### 1. Supabase (10 min)
1. Crea un proyecto en supabase.com (región Europa, p. ej. Frankfurt).
   En el asistente de creación deja marcadas **Enable Data API**, **Automatically expose new tables** y **Enable automatic RLS**: el esquema no lleva `GRANT`, así que sin ellas las tablas no responden.
2. **SQL Editor → New query**, pega `supabase/schema.sql` y pulsa **Run**.
3. **Project Settings → API Keys**, pestaña **Legacy anon, service_role API keys**: copia `anon public` y `service_role` (esta última es secreta, solo para n8n y `health-ingest`; nunca en el repo ni en el chat). El `Project URL` está en **Project Settings → Data API** (`https://<ref>.supabase.co`).
4. Pon `Project URL` y `anon` en `web/config.js` (la anon es pública por diseño; la protege la RLS).
5. **Authentication → Sign In / Providers → Email**: desactiva *Confirm email*.
6. Comprueba que las tablas `workouts`, `food_log`, `body_metrics` y `daily_health` responden 200 con la clave anon.

Proyecto actual: ref `wiwqqbcfpsamqulvnwed`, `https://wiwqqbcfpsamqulvnwed.supabase.co`.

### 2. GitHub (5 min)
1. El repo **privado** ya existe: `littleGreen73/Hodie`. Si lo creas de nuevo:
   ```bash
   cd Hodie && git init && git add . && git commit -m "MVP" \
   && git branch -M main && git remote add origin git@github.com:TU_USUARIO/Hodie.git && git push -u origin main
   ```

### 3. Cloudflare Pages + IA (10 min)
1. dash.cloudflare.com → **Workers & Pages → Create → Pages → Connect to Git** → elige el repo.
2. Build: *Framework* **None**, *Build command* vacío, *Output directory* **`web`**. Deploy.
3. **Settings → Bindings → Add → Workers AI**, nombre **`AI`** (si no lo coge del `wrangler.toml`).
4. **Settings → Variables and secrets**: `SUPABASE_URL` y `SUPABASE_ANON_KEY` (los mismos que en `config.js`).
   Opcional: `GEMINI_API_KEY` (aistudio.google.com) para usar Gemini en vez de Llama; reconoce mejor los platos, pero en el plan gratuito Google puede usar los datos.
   **Estado actual: pendiente.** Hodie funciona solo con Llama (Workers AI). Para activar Gemini más adelante: crea la clave en aistudio.google.com → **Get API key**, añádela en Cloudflare como `GEMINI_API_KEY` (tipo **Secret**, Production) y haz **Retry deployment**. Nunca la guardes en el repo.
5. Vuelve a desplegar (**Deployments → Retry**). Si `hodie` ya está cogido, Cloudflare añade un sufijo; la URL actual es `https://hodie-90g.pages.dev`.
   En cuentas nuevas, **Create application** muestra primero Workers: usa el enlace **Continue to Pages** (flujo legacy), porque `functions/` y `wrangler.toml` son de Pages.

### 4. Crear tu usuario y cerrar el registro (2 min)
1. En Supabase: **Authentication → Users → Add user → Create new user**, con tu correo y contraseña y **Auto Confirm User** marcado. Guarda el **UID** (lo usa `health-ingest` en T-006).
2. En **Authentication → Sign In / Providers** deja desactivado **Allow new users to sign up**. Así nadie más puede crear cuenta ni gastar tu cuota de IA. Con el registro cerrado, el usuario solo se crea a mano desde el panel.
3. Abre la URL de la app e inicia sesión con ese usuario.

### 5. Instalar en el iPhone (1 min)
Safari → abre la URL → **Compartir → Añadir a pantalla de inicio**. Se abre a pantalla completa como una app.

Primeros pasos en la app (**⚙ Ajustes**): perfil (sexo, año, altura, actividad, objetivo) → modos (Ligero/Volumen/Finde con su carga e hidratos) → ejercicios con 1RM estimado → rutinas por carpetas. O **Importar de Hevy** para traer tu historial.

### 6. Báscula → Salud → Supabase (15 min)
**a) Zepp Life**: instala, añade la báscula (Perfil → Añadir dispositivo → Báscula), completa altura/edad/sexo y activa **Apple Salud** en el perfil. Pésate descalzo y comprueba en la app Salud que llegan *Peso*, *Porcentaje de grasa* y *Masa corporal magra*.

**b) Edge Function** (desde el panel, sin instalar nada):
1. Supabase → **Edge Functions → Deploy a new function → Via Editor**, nombre `health-ingest`, pega `supabase/functions/health-ingest/index.ts` y despliega.
2. En sus ajustes, desactiva **Verify JWT** (la protege el token propio).
3. **Edge Functions → Secrets**: `INGEST_TOKEN` = una clave larga inventada; `INGEST_USER_ID` = tu id (Authentication → Users).

**c) Atajo "Salud → Hodie"** (app Atajos → +):
1. *Buscar muestras de salud* → Tipo **Peso**, Ordenar por fecha de inicio (más reciente), Límite 1.
2. *Buscar muestras de salud* → **Porcentaje de grasa corporal**, igual (límite 1).
3. *Buscar muestras de salud* → **Masa corporal magra**, igual (límite 1).
4. *Buscar muestras de salud* → **Pasos**, filtro *Fecha de inicio es hoy* → *Calcular estadísticas*: Suma.
5. *Buscar muestras de salud* → **Energía activa**, *hoy* → *Calcular estadísticas*: Suma.
5b. *Buscar muestras de salud* → **Análisis del sueño**, *Fecha de inicio en las últimas 24 horas*, valor *Dormido* → *Calcular estadísticas*: Suma (en horas).
6. *Diccionario* con claves: `weight_kg`, `body_fat_pct`, `lean_mass_kg`, `steps`, `active_kcal`, `sleep_h` (cada valor = la variable del paso correspondiente) y `date` = *Fecha actual* con formato `yyyy-MM-dd`.
7. *Obtener contenido de URL* → `https://TU-PROYECTO.supabase.co/functions/v1/health-ingest`, Método **POST**, Cabecera `x-ingest-token: TU_INGEST_TOKEN`, Cuerpo **JSON** = el diccionario.
8. Ejecútalo a mano una vez y acepta los permisos de Salud. Debe responder `peso ok`.

**d) Automatizaciones** (Atajos → Automatización → Personal):
- **App → Zepp Life → Se cierra** → ejecutar el atajo, *Ejecutar inmediatamente*.
- **Hora del día 22:00** → ejecutar el atajo (para pasos y kcal).

### 7. n8n → Notion (15 min)
**a) Notion**: ya tienes creada la página privada **Modos Gym · Métricas** con 4 bases (Entrenos, Comidas, Cuerpo, Resumen diario).
1. notion.so/profile/integrations → **New integration** (interna) → copia el token.
2. En la página *Modos Gym · Métricas* → **⋯ → Conexiones → añadir** tu integración (le da acceso a las 4 bases).

**b) n8n en el Mac Mini**:
```bash
# sin Docker
npx n8n
# o con Docker
docker run -d --name n8n --restart unless-stopped -p 5678:5678 -v n8n_data:/home/node/.n8n n8nio/n8n
```
1. Abre http://localhost:5678 → **Workflows → Import from file** → `n8n/hodie-notion.json`.
2. En el nodo **Copiar a Notion** rellena el bloque `CFG`: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `NOTION_TOKEN` (los ids de las bases ya están puestos).
3. **Execute workflow** para probar → luego actívalo. Copia cada 30 min; si el Mac estaba apagado, al encender se pone al día (lo pendiente queda marcado en Supabase).

---

## Uso diario
- **Hoy** (o **Semana** con el selector de arriba): palabra y frase del día, reflexión de la mañana con tu ánimo, las 3 importantes, hábitos con su check, calorías restantes, entreno que toca, plan del día (lo pendiente se pasa a hoy o a mañana) y revisión de la noche.
- **Diario**: línea de tiempo del día (fotos, eventos, lugares, entrenos, peso, sueño), portada del día con la ★, calendario con las portadas, notas con etiquetas y recuerdos de "tal día como hoy".
- **Entreno**: rutinas por carpetas, sesión con la serie anterior al lado, temporizador, superseries (⇄ en el editor de rutina), calentamiento/drop set/fallo tocando el nº de serie.
- **Comida**: foto, código de barras (foto o teclearlo), texto (“200 g de arroz con pollo”), manual o favoritas. Siempre revisas gramos antes de guardar.
- **Progreso**: *Hábitos* (rachas, % del mes y mapa de 6 meses; entrenar, dormir 7 h y 10.000 pasos se marcan solos), *Ánimo* (últimos 30 días y qué te sienta bien) y *Cuerpo*: peso semanal, grasa/masa magra/FFMI, tus macros calculados y la sugerencia de ajuste semanal (botón *Aplicar*), récords.
- **Mientras sigas con Hevy**: exporta su CSV de vez en cuando e impórtalo en Ajustes. No duplica.

## Cómo calcula las macros
1. Metabolismo basal: **Katch-McArdle** (370 + 21,6 × masa magra) si hay % de grasa; si no, **Mifflin-St Jeor**.
2. × factor de actividad = gasto por fórmula. Tras 2 semanas registrando comida y peso, calcula tu **gasto real** (lo comido − variación de peso × 7.700 kcal/kg) y lo pondera al 70 %.
3. Objetivo: bajar grasa −20 %, recomposición 0 %, volumen +10 % (+ ajustes aplicados).
4. Proteína 2,0 g/kg (en déficit 2,6 g/kg de masa magra) · grasa ≥ 0,8 g/kg y ≥ 22 % · hidratos el resto.
5. El modo de la semana mueve ~5 % de calorías entre grasa e hidratos (+ hidratos en Volumen, − en Ligero), con las mismas calorías.
6. Si la media de peso semanal se sale del ritmo del objetivo, sugiere ±125 kcal en hidratos.

Valores de referencia para adultos sanos que entrenan; con alguna condición médica, valídalos con un profesional.

## Límites conocidos del MVP
- Sin Apple Watch, widgets ni Live Activity (requieren app nativa).
- La estimación de la IA en fotos es orientativa: ajusta los gramos.
- Borrar algo en la app no lo borra de Notion (Notion es copia; bórralo allí si quieres).
- Biblioteca de ejercicios con fotos y generador de entrenos con IA: siguientes fases.
- Las fotos del Diario necesitan un segundo Atajo que suba las fotos del día a Supabase Storage (siguiente paso).
- La copia a Notion de momentos, reflexiones, tareas y hábitos está pendiente; ahora copia entrenos, comidas, cuerpo y resumen diario.
- Recordatorios (reflexión de la mañana, hábitos): requieren notificaciones push de la PWA, siguiente fase.
