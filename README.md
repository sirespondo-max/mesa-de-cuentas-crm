# Mesa de cuentas · CRM industrial

Campaña de una cuenta industrial: promoción, formularios, cualificación, primera venta, tickets y expansión. Datos ficticios; no es un producto de HubSpot ni está conectado a servicios o buzones. La partida vive solo en la pestaña: al recargar o cerrar, el progreso se pierde. Cada fase termina con un repaso; la ruta de Durango incluye una negociación de rappel por compras efectivas.

La campaña muestra directamente los ganchos disponibles cuando el canal y el destinatario son únicos. El [reto rápido de Durango](https://thesecurestore.com/?reto=durango) parte de una cita ya concertada y termina al registrar el primer pedido, sin alterar la campaña ni guardar el progreso.

## Abrir y publicar

Abre `index.html` desde la carpeta que contiene los seis archivos del sitio. En GitHub Pages, sube `index.html`, `estilo.css`, `motor.js`, `caso.js`, `teoria.js` y `app.js` a la raíz de la rama elegida. Configura Pages para servir esa raíz. No necesita npm, servidor, claves ni APIs.

## Estructura

- `motor.js`: registros CRM, decisiones, calendario, eventos, notas y mentoría.
- `caso.js`: empresas, personajes, opciones, cifras y reacciones de la campaña. Cada escena declara sus fichas y la decisión define qué cambia y qué evento se programa.
- `app.js`: interfaz, pipeline, registros, historial y progreso. Las evaluaciones no cambian artificialmente la etapa del negocio.
- `teoria.js`: lecciones por fase y comparador de descuentos.
- `test.cjs` y `test-reto.cjs`: pruebas de la campaña y del reto, ejecutables con `node test.cjs` y `node test-reto.cjs`.

Para ampliar la historia, añade escenas y eventos al caso: el motor no depende de la historia ni de los nombres de las empresas. El flujo y la terminología se inspiran en [Formularios](https://knowledge.hubspot.com/es/forms/create-and-edit-forms), [Pipelines](https://knowledge.hubspot.com/es/object-settings/set-up-and-customize-pipelines) y [Actividades](https://knowledge.hubspot.com/es/records/manually-log-activities-on-records). Las restricciones pedagógicas, las reacciones y el calendario son del simulador.
