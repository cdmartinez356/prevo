# Prevo

Aplicación web para la gestión de préstamos, diseñada
para ofrecer una experiencia clara, sencilla y accesible.

> Versión v0.3.1

[Demo en vivo](https://useprevo.vercel.app/)

Consulta el [changelog](CHANGELOG.md) para ver los cambios desde el prototipo v0.2.0.

## Diseño de Prevo

[Ver Prevo en Figma Community](https://www.figma.com/community/file/1716226172497019680) · Licencia del diseño: CC BY 4.0.

Capturas de las pantallas de referencia en Figma, en estado vacío.

### Desktop

![Dashboard Desktop de Prevo con sidebar, indicadores, formulario, resumen y tabla vacía](docs/capturas/prevo-desktop.png)

### Mobile

![Dashboard Mobile de Prevo con menú, indicadores, formulario, resumen y estado vacío](docs/capturas/prevo-mobile.png)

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

- Registro, edición y eliminación de préstamos, con validación progresiva por campo y resumen financiero dinámico. El resumen se actualiza con los datos financieros válidos aunque el nombre esté pendiente.
- Confirmación de eliminación con cierre exterior o mediante teclado y foco inicial en Cancelar. Las notificaciones de éxito muestran el tiempo restante y se pausan al pasar el puntero o recibir foco. Las animaciones respetan la preferencia de movimiento reducido.
- Dashboard responsive con navegación lateral en escritorio y header con drawer en Mobile y Tablet. Los registros se muestran en tabla o tarjetas según el ancho disponible.
- El cálculo aplica interés simple anual y reparte los centavos sobrantes entre cuotas. Los importes se guardan como centavos enteros y las tasas como centésimas de porcentaje.
- LocalStorage conserva los datos al recargar y sincroniza los cambios entre pestañas del mismo origen. Se mantienen la clave y el formato del prototipo, así como los identificadores válidos de registros antiguos. Si un préstamo desaparece durante una edición, el borrador queda disponible para copiarlo o cancelar.

## Limitaciones conocidas

- Los datos se guardan en el navegador para el mismo origen. Si se borran los datos del sitio, se pierden los registros locales. La sincronización funciona entre pestañas del mismo origen y perfil de navegador.
- Si dos pestañas editan el mismo préstamo y ambas guardan, prevalece el último guardado para el registro completo. Mientras editas, los cambios de otra pestaña actualizan la lista y los indicadores sin reemplazar el borrador local.
- La cuota mensual que muestra el dashboard es estimada. El cálculo conserva el reparto exacto de los centavos sobrantes entre las cuotas.

## Arquitectura

- `src/features/prestamos/` contiene cálculos, validaciones, formato monetario, persistencia y componentes de la funcionalidad. El hook `usePrestamos` coordina el CRUD y la sincronización.
- `src/components/layout/` contiene el layout, la navegación lateral y el drawer. `src/components/ui/` reúne `Input`, `Card`, `IconButton` y `Toast`.
- `src/styles/global.css` define los tokens del diseño Soft Finance. `src/App.tsx` compone el dashboard.

## Trabajo futuro

- Implementar Clientes, Pagos, Estadísticas, Calendario y Configuración. Sus entradas de menú están reservadas para esas funciones.
- Completar la revisión integral de accesibilidad e incorporar pruebas automatizadas de interfaz con Vitest y React Testing Library.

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
