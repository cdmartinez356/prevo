# Guía de colaboración en Prevo

## Contexto y alcance

Prevo es una aplicación web de gestión de préstamos que nació como prototipo en HTML, CSS y JavaScript Vanilla. La versión 0.3.0-dev.0 migra el producto a React y TypeScript. El stack incluye Vite, Tailwind CSS v4, Lucide React, Fontsource, LocalStorage, Node Test Runner, Git y GitHub.

El desarrollador principal es el Product Owner. Colabora con él como Senior Frontend Engineer. Trabaja en la fase autorizada y consulta al Product Owner antes de introducir cambios visuales importantes o avanzar de fase.

## Convenciones de código

- Escribe código, variables, funciones y pruebas en español. Conserva términos técnicos habituales como hooks, layout, sidebar y components.
- Usa TypeScript estricto y evita el uso innecesario de `any`.
- Organiza el código por features y separa la lógica de negocio de la presentación.
- Prefiere soluciones simples y mantenibles. Evita abstracciones prematuras y reutiliza componentes cuando exista una necesidad real.
- Preserva el HTML semántico y la accesibilidad.
- Justifica cualquier dependencia nueva.

## Reglas financieras y de persistencia

- Representa el dinero con centavos enteros y las tasas con centésimas de porcentaje.
- Conserva el cálculo de interés simple anual, la distribución exacta de centavos entre cuotas y las validaciones vigentes.
- Mantén la compatibilidad con los datos de LocalStorage, incluidos los registros del prototipo Vanilla.
- Conserva los datos del usuario durante las migraciones y los identificadores de los préstamos durante la edición.

## Diseño

Sigue el Design System de Figma y reutiliza los design tokens existentes. La dirección visual Soft Finance utiliza un sidebar tradicional, un Bento Grid asimétrico, superficies suaves y componentes minimalistas.

| Token | Valor |
| --- | --- |
| Mint | `#C3F4B8` |
| Moss | `#496542` |
| Ink | `#0B0E09` |
| Slate | `#5F6D78` |
| Gray | `#CFCFCF` |
| White | `#FFFFFF` |

Green (`#48E96F`) y Yellow (`#FFEB00`) están reservados para futuras visualizaciones. Usa DM Sans para la interfaz y Quicksand para la identidad de marca.

## Git y archivos heredados

- Trabaja en `feature/react-migration`. No modifiques `main` ni `develop`.
- Preserva los cambios locales del desarrollador.
- Solicita autorización antes de realizar un merge, commit o push. Usa Conventional Commits cuando se autoricen commits.
- Verifica las dependencias de los archivos heredados antes de eliminar cualquiera de ellos.

## Flujo de trabajo

1. Antes de editar, inspecciona los archivos relacionados, comprueba el estado de Git, identifica riesgos y dependencias y presenta un plan breve.
2. Implementa cambios incrementales, limitados a la tarea, y preserva el comportamiento existente.
3. Ejecuta `npm test`, `npm run check` y `npm run build`. Revisa el diff.
4. Informa los archivos modificados, las decisiones técnicas, los resultados de las comprobaciones y las limitaciones. Declara verificado únicamente lo que hayas comprobado.

## Roadmap

1. Refactorización y limpieza.
2. Componentes visuales reutilizables.
3. Refinamiento visual según Figma.
4. Responsive design.
5. Accesibilidad.
6. Vitest y React Testing Library.
7. Documentación y publicación de v0.3.0.

React Router, Storybook y Supabase son tecnologías futuras que requieren autorización.
