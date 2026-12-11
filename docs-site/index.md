---
title: Hodie
description: Tu día entero en una sola app. Entreno, comida, cuerpo y cabeza conectados, y que te dice qué hacer hoy.
---
<div class="hero">
  <span class="pill">Fase 1 · MVP «Hodie para ti»</span>
  <h1>Hodie</h1>
  <p class="lead">Tu día entero en una sola app: entreno, comida, cuerpo y cabeza conectados, y que te dice qué hacer hoy sin que tengas que configurarlo. <em>Hodie</em> significa «hoy» en latín.</p>
  <div class="flow" aria-label="Qué reúne Hodie">
    <span>Entreno</span><i>·</i><span>Comida</span><i>·</i><span>Cuerpo</span><i>·</i><span>Cabeza</span><i>→</i><span>Hoy</span>
  </div>
</div>

<div class="cards">
  <a class="card" href="INSTALACION.html"><b>Instalación</b><small>Puesta en marcha desde cero: Supabase, Cloudflare, tu usuario, el iPhone, la báscula con Apple Salud y la copia en Notion.</small></a>
  <a class="card" href="DESPLIEGUE.html"><b>Despliegue</b><small>Cómo se publica la app en Cloudflare Pages, qué variables necesita, cómo comprobarlo y qué hacer si falla.</small></a>
  <a class="card" href="DESARROLLO.html"><b>Desarrollo</b><small>Cómo se trabaja en el repositorio: specs, issues, ramas, commits, pruebas y CI.</small></a>
  <a class="card" href="PRUEBAS.html"><b>Pruebas</b><small>Pruebas unitarias con <code>node --test</code>, E2E con Playwright y el proyecto de Supabase de pruebas.</small></a>
</div>

## Qué reúne

- **Entreno** por modos y mesociclos, con rutinas y un catálogo de 295 ejercicios.
- **Comida**: calorías y macros por foto con IA, código de barras, texto o a mano.
- **Cuerpo**: peso y composición desde la báscula y Apple Salud.
- **Cabeza**: diario con portada del día, reflexión estoica, ánimo, hábitos y tareas.

## Cómo está hecho

Una PWA en HTML y JavaScript sin paso de build, publicada en Cloudflare Pages. Los datos viven en Supabase con reglas RLS por usuario y la app funciona sin conexión. La IA de comida es gratuita (Cloudflare Workers AI). Apple Salud entra con un Atajo de iOS y n8n copia los datos en Notion.

La app está en [hodie-90g.pages.dev](https://hodie-90g.pages.dev). Para montarla desde cero, empieza por la [guía de instalación](INSTALACION.html).
