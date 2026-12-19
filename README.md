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

## Funcionalidades disponibles

- Registro, edición y eliminación de préstamos, con validación por campo, resumen dinámico, confirmación de eliminación y notificaciones de éxito.
- Dashboard responsive con navegación lateral en escritorio y header con drawer en Mobile y Tablet. Los registros se muestran en tabla o tarjetas según el ancho disponible.
- El cálculo aplica interés simple anual y reparte los centavos sobrantes entre cuotas. Los importes se guardan como centavos enteros y las tasas como centésimas de porcentaje.
- LocalStorage conserva los datos al recargar y sincroniza los cambios entre pestañas del mismo origen. Se mantienen la clave y el formato del prototipo, así como los identificadores válidos de registros antiguos. Si un préstamo desaparece durante una edición, el borrador queda disponible para copiarlo o cancelar.

### Límite de edición simultánea

Si dos pestañas editan el mismo préstamo y ambas guardan, prevalece el último guardado para el registro completo. Mientras editas, los cambios de otra pestaña actualizan la lista y los indicadores sin reemplazar el borrador local.

## Arquitectura

- `src/features/prestamos/` contiene cálculos, validaciones, formato monetario, persistencia y componentes de la funcionalidad. El hook `usePrestamos` coordina el CRUD y la sincronización.
- `src/components/layout/` contiene el layout, la navegación lateral y el drawer. `src/components/ui/` reúne `Input`, `Card`, `IconButton` y `Toast`.
- `src/styles/global.css` define los tokens del diseño Soft Finance. `src/App.tsx` compone el dashboard.

## Trabajo futuro

Quedan pendientes la revisión integral de accesibilidad, la incorporación de Vitest y React Testing Library y la publicación de v0.3.0. Clientes, Pagos, Estadísticas, Calendario y Configuración aparecen en el menú como secciones futuras.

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

Las pruebas cubren los cálculos, las validaciones, el formato monetario, la compatibilidad del almacenamiento y la suscripción a cambios externos.

## Autor

Carlos Daniel Martínez
