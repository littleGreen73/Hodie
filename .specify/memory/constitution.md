# Constitución de Hodie

Principios que toda especificación, plan e implementación debe respetar. Si un plan choca con uno de ellos, gana la constitución o se cambia la constitución de forma explícita.

## I. Un solo lugar, el día entero
Hodie es una única PWA: entreno, comida, cuerpo, diario, ánimo, hábitos y tareas. Ninguna función nueva se convierte en otra app ni en otra pestaña si cabe en una existente.

## II. Cinco pestañas, nunca más
Hoy · Entreno · Comida · Diario · Progreso. Ajustes vive detrás del icono de engranaje. Cualquier función nueva debe decir en qué pestaña vive y qué pantalla NO crece por ella.

## III. Regla de los dos toques
Las acciones diarias (registrar una serie, una comida, el peso, el ánimo, marcar un hábito, apuntar una nota) se completan en 2 toques o menos desde Hoy o desde el botón «+». Si una spec necesita más, debe justificarlo.

## IV. Lo automático no se pregunta
Si un dato llega solo (Apple Salud, báscula, entreno hecho → hábito), la app no lo pide. Lo que se deduce (objetivo de calorías por mesociclo, día de entreno o descanso) no se configura a mano salvo para corregirlo.

## V. Sin coste de IA de pago
IA gratuita: Cloudflare Workers AI y, de respaldo, Gemini con capa gratuita. Nada de API de Claude de pago en el producto. Toda función de IA tiene una alternativa manual.

## VI. Datos del usuario, primero offline
Supabase es la fuente de verdad, con RLS por usuario. La app funciona sin red (cola local) y sincroniza al volver. Notion recibe copia vía n8n; nunca es fuente de verdad.

## VII. Estilo Apple, sin adornos
Tipografía del sistema, modo claro y oscuro, colores de iOS, sin emoji en la interfaz, sin tipografía serif. Cada pantalla cabe en un vistazo en un iPhone.

## VIII. Todo en español
Interfaz, specs, mensajes de error y datos de ejemplo.

## IX. Gratis útil, Pro para profesionales
La versión Gratis debe ser completa para una persona. Pro añade lo que necesita quien trabaja con clientes; nunca se recorta lo básico para empujar a pagar.

## X. Spec antes que código
Nada se implementa sin `spec.md` aprobada. Las specs dicen QUÉ y POR QUÉ; el cómo va en `plan.md`. Cada spec incluye criterios de aceptación comprobables.

Versión 1.0 · 21 oct 2026
