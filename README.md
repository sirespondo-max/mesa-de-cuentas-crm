# Mesa de cuentas · CRM industrial

Simulador de una sola cuenta industrial: promoción, formularios, cualificación, primera venta, tickets y expansión. Datos ficticios; no es un producto de HubSpot ni está conectado a servicios o buzones. La partida vive solo en la pestaña: al recargar o cerrar, el progreso se pierde. Cada fase termina con un repaso; la ruta de Durango incluye una negociación de rappel por compras efectivas.

## Abrir y publicar

Abre `index.html` desde la carpeta que contiene los cinco archivos del sitio, o usa la edición HTML autocontenida. En GitHub Pages, sube `index.html`, `estilo.css`, `motor.js`, `caso.js` y `app.js` a la raíz de la rama elegida. Configura Pages para servir esa raíz. No necesita npm, servidor, claves ni APIs.

## Estructura

- `motor.js`: registros CRM, decisiones, calendario, eventos, notas y mentoría.
- `caso.js`: empresas, personajes, opciones, cifras y reacciones de la campaña. Cada escena declara sus fichas y la decisión define qué cambia y qué evento se programa.
- `app.js`: interfaz, pipeline, registros, historial y progreso. Las evaluaciones no cambian artificialmente la etapa del negocio.
- `test.cjs`: pruebas del motor, ejecutables con `node test.cjs`.

Para ampliar la historia, añade escenas y eventos al caso: el motor no depende de la historia ni de los nombres de las empresas. El flujo y la terminología se inspiran en [Formularios](https://knowledge.hubspot.com/es/forms/create-and-edit-forms), [Pipelines](https://knowledge.hubspot.com/es/object-settings/set-up-and-customize-pipelines) y [Actividades](https://knowledge.hubspot.com/es/records/manually-log-activities-on-records). Las restricciones pedagógicas, las reacciones y el calendario son del simulador.
