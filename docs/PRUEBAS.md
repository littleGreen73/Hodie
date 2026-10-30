# Pruebas de Hodie

Guía para ejecutar las pruebas y montar el entorno de pruebas. Los casos concretos están en el plan de pruebas (TEC-02).

## Niveles de prueba

| Nivel | Qué cubre | Cuándo corre | Quién lo ejecuta |
| --- | --- | --- | --- |
| Automática (`node --test`) | Lógica pura, estructura del repo y `/api/food` con respuesta simulada | En cada tarea, sin red | La factory y la persona |
| RLS | Que cada usuario solo ve sus filas | Al cambiar `supabase/schema.sql` | La persona, con el Supabase de pruebas |
| E2E (Playwright) | La PWA en el navegador a 390 × 844 px | Al cerrar cada fase | La persona |
| Humo de producción | Que lo desplegado responde | Tras cada despliegue | La persona |

La factory solo ejecuta el nivel automático. RLS y E2E usan claves que no están en el repo.

## Requisitos

- Node.js con `npm`.
- `python` en el PATH (sirve `web/` en local para el E2E).

## Pruebas automáticas

```
npm test
```

Ejecuta `node --test` sobre `test/`. No necesita `npm install` ni red.

## Pruebas E2E

Primera vez:

```
npm install
npx playwright install chromium
```

Después:

```
npm run e2e
```

Playwright arranca `python -m http.server` sobre `web/` (puerto 4173), abre la PWA a 390 × 844 px y ejecuta los ficheros `e2e/*.spec.js`. Si ya hay un servidor en ese puerto, lo reutiliza. El caso de ejemplo solo comprueba que la PWA carga; no llama a Supabase ni a la IA.

Los ficheros de `e2e/` se llaman `*.spec.js`, nunca `*.test.js`, para que `node --test` no los recoja.

## Proyecto Supabase de pruebas (`hodie-test`)

Es un proyecto gratuito aparte. Nunca se usa el de producción.

1. Crea en Supabase un proyecto llamado `hodie-test`.
2. En el editor SQL, aplica `supabase/schema.sql`.
3. En Authentication, desactiva «Confirm email».
4. Crea dos usuarios de prueba (A y B) con correo y contraseña. Sirven para comprobar que RLS aísla los datos.
5. Crea el fichero `.env.test` en la raíz con las variables de abajo. Está en `.gitignore`: no se sube.

### Variables de `.env.test`

| Variable | Contenido |
| --- | --- |
| `SUPABASE_URL` | URL del proyecto `hodie-test` |
| `SUPABASE_ANON_KEY` | Clave `anon` |
| `SUPABASE_SERVICE_KEY` | Clave de servicio (solo para preparar y limpiar datos) |
| `TEST_USER_A_EMAIL` | Correo del usuario A |
| `TEST_USER_A_PASSWORD` | Contraseña del usuario A |
| `TEST_USER_B_EMAIL` | Correo del usuario B |
| `TEST_USER_B_PASSWORD` | Contraseña del usuario B |

Esta guía solo lista nombres. Los valores reales no se escriben en ningún fichero versionado.
