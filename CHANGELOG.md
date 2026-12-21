# Historial de cambios

## v0.3.1 — 2026-12-20

- Validación progresiva por campo, recuperación al corregir el valor y normalización de ceros iniciales. La entrada numérica admite coma y punto decimal.
- El resumen financiero se actualiza con monto, interés anual y plazo válidos, aunque el nombre del cliente esté pendiente.
- Transiciones del drawer y del modal, desplazamiento suave al editar y avisos de éxito con indicador de tiempo. Las animaciones respetan la preferencia de movimiento reducido.
- Drawer y modal con cierre por Escape o interacción exterior y devolución del foco. El modal de eliminación prioriza Cancelar al abrir y adapta el orden de las acciones según su disposición vertical u horizontal.
- Navegación Mobile y Tablet más estable al desplazar la página y al abrir diálogos. El isotipo de la tarjeta de capital ajusta su encuadre para conservar la legibilidad del importe.
- Se amplió la cobertura de validaciones con el Node Test Runner. Las pruebas automatizadas de interfaz y las secciones pendientes del sidebar siguen en el roadmap.
- La persistencia sigue siendo local. Al editar simultáneamente el mismo préstamo en dos pestañas, prevalece el último guardado.

## v0.3.0

Cambios principales respecto al prototipo v0.2.0.

### Migración técnica

- Migración de la interfaz Vanilla a React y TypeScript estricto con Vite. Los cálculos, las validaciones, el formato monetario y la persistencia están separados de la presentación. Se retiraron los módulos JavaScript y CSS del prototipo.
- Integración de Tailwind CSS v4, Lucide React y Fontsource. El design system Soft Finance se aplica mediante tokens y los componentes reutilizables `Input`, `Card`, `IconButton` y `Toast`.

### Interfaz y flujos de préstamos

- Dashboard responsive con sidebar en escritorio y header con drawer en Mobile y Tablet. Los registros se presentan en tabla o tarjetas según el ancho disponible.
- Formulario con resumen dinámico, unidades visibles en los campos numéricos y mensajes de validación asociados al campo correspondiente.
- Modal accesible para confirmar la eliminación, con nombre, monto y plazo del préstamo. Las operaciones exitosas se anuncian mediante Toast y el formulario devuelve el foco al nombre del cliente al guardar o cancelar una edición.

### Persistencia y pruebas

- Se conservan el interés simple anual, el reparto exacto de centavos, la clave y el formato de LocalStorage y los identificadores válidos de los préstamos existentes.
- Los cambios actualizan la lista y los indicadores entre pestañas del mismo origen sin reemplazar un borrador abierto. Si otra pestaña elimina el préstamo en edición, el borrador se conserva para copiarlo o cancelar y se bloquea el guardado.
- El Node Test Runner amplía la cobertura a cálculos, validaciones, formato monetario, compatibilidad del almacenamiento y sincronización.

### Limitaciones y trabajo pendiente

- Los datos se guardan en el navegador. Si dos pestañas guardan cambios en el mismo préstamo, prevalece el último guardado para el registro completo.
- Quedan pendientes Clientes, Pagos, Estadísticas, Calendario y Configuración, la revisión integral de accesibilidad y las pruebas automatizadas de interfaz.
