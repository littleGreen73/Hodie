# Hodie

*Hodie* significa «hoy» en latín.

## Propósito

Tu día entero en una sola app: entreno, comida, cuerpo y cabeza conectados, y
que te dice qué hacer hoy sin que tengas que configurarlo.

Hodie es una PWA personal que reúne:

- **Entreno** por modos y mesociclos, con rutinas y catálogo de ejercicios.
- **Comida**: contador de calorías y macros (foto con IA, código de barras, texto o manual).
- **Cuerpo**: peso y composición corporal desde la báscula y Apple Salud.
- **Cabeza**: diario con portada del día, reflexión estoica, ánimo, hábitos y tareas.

Más adelante tendrá una versión **Pro** para entrenadores y nutricionistas, con
un panel de clientes.

### Versiones

| Versión | Precio | Para quién |
| :--- | :--- | :--- |
| Gratis | 0 € | Completa para una persona |
| Estándar | 3–4 €/mes | Macrociclo, recetas completas con IA, sincronización con Notion |
| Pro | desde 12 €/mes | Profesionales que trabajan con clientes |

### Fases

1. **MVP · «Hodie para ti»** (semanas 1–4): uso propio.
2. **Estándar · «Validar»** (semanas 5–8): 10–20 personas de prueba.
3. **Pro · «Vender»** (semanas 9–16): 3–5 profesionales piloto.
4. **Escala** (semana 17+).

### Stack previsto

PWA en HTML + JS sin build (Cloudflare Pages), Supabase (Postgres + Auth + RLS),
IA solo gratuita (Cloudflare Workers AI y Gemini de respaldo), Open Food Facts,
Atajos de iOS para Apple Salud y n8n para la copia en Notion.

### Referencias

- Bóveda de conocimiento: `DESARROLLO_IA/PROYECTOS/bovedas Conocimiento/Hodie-vault`.
- Código y specs previos: repositorio `hodie-codex`, guardado en la bóveda en
  `02_Requisitos_y_Consultoria/inputs_cliente/hodie-codex`.

## Estructura

```
Hodie/
├── docs/         # Documentación, decisiones y notas del proyecto
├── .editorconfig # Formato común de los ficheros
├── .gitattributes
├── .gitignore
└── README.md
```

## Convenciones

Commits convencionales en español con ID de tarea, por ejemplo:

```
chore(T-001): inicializa el repositorio de Hodie
```
