# Prevo

Aplicación web para la gestión de préstamos, diseñada
para ofrecer una experiencia clara, sencilla y accesible.

> Proyecto en desarrollo — v0.3.0-dev.0

## Origen del proyecto

Prevo es la evolución de un prototipo funcional desarrollado
con HTML, CSS y JavaScript Vanilla.

[Repositorio del prototipo original](https://github.com/cdmartinez356/gestor-prestamos)

## Stack tecnológico

- React, TypeScript estricto y Vite
- Tailwind CSS v4, Lucide React y Fontsource
- LocalStorage para persistencia
- Node Test Runner para pruebas automatizadas
- Git y GitHub

## Estado del desarrollo

- La interfaz React incluye navegación lateral, tarjetas de totales, formulario con resumen dinámico y tabla de préstamos.
- El CRUD incluye registro, edición, eliminación, validación de entradas y recuperación al recargar.
- El cálculo aplica interés simple anual y reparte los centavos sobrantes entre cuotas. Los importes se guardan como centavos enteros y las tasas como centésimas de porcentaje.
- La aplicación conserva la clave y el formato de LocalStorage del prototipo. Al cargar registros antiguos, conserva los identificadores válidos y asigna identificadores a los registros que los necesitan.

Quedan pendientes el refinamiento visual según Figma, la revisión responsive y de accesibilidad, la migración a Vitest y React Testing Library y la publicación de v0.3.0.

## Instalación

Usa Node.js 24 y npm para ejecutar la aplicación y las pruebas.

```bash
npm ci
npm run dev
```

## Verificaciones

```bash
npm test
npm test -- --experimental-test-coverage
npm run check
npm run build
```

Las pruebas cubren los cálculos, las validaciones, el formato monetario y la compatibilidad del almacenamiento.

## Autor

Carlos Daniel Martínez
