# Mesa de cuentas · CRM industrial

Campaña de una cuenta industrial: promoción, formularios, cualificación, primera venta, tickets y expansión. Datos ficticios; no es un producto de HubSpot ni está conectado a servicios o buzones. La partida vive solo en la pestaña: al recargar o cerrar, el progreso se pierde. Cada fase termina con un repaso; la ruta de Durango incluye una negociación de rappel por compras efectivas.

La campaña muestra directamente los ganchos disponibles cuando el canal y el destinatario son únicos. El [reto rápido de Durango](https://thesecurestore.com/?reto=durango) parte de una cita ya concertada y termina al registrar el primer pedido, sin alterar la campaña ni guardar el progreso.

## Abrir y publicar

Publica la raíz de la rama del repositorio en GitHub Pages y conserva la estructura de archivos, incluida la carpeta `retos/`. Para previsualizar todo en local, ejecuta `python -m http.server 8000` desde esa raíz y abre `http://localhost:8000/`. El sitio publicado no necesita npm, servidor de aplicación, claves ni APIs.

## Estructura

- `motor.js`: registros CRM, decisiones, calendario, eventos, notas y mentoría.
- `caso.js`: empresas, personajes, opciones, cifras y reacciones de la campaña. Cada escena declara sus fichas y la decisión define qué cambia y qué evento se programa.
- `app.js`: interfaz, pipeline, registros, historial y progreso. Las evaluaciones no cambian artificialmente la etapa del negocio.
- `teoria.js`: lecciones por fase y comparador de descuentos.
- `test.cjs` y `test-reto.cjs`: pruebas de la campaña y del reto, ejecutables con `node test.cjs` y `node test-reto.cjs`.

Para ampliar la historia, añade escenas y eventos al caso: el motor no depende de la historia ni de los nombres de las empresas. El flujo y la terminología se inspiran en [Formularios](https://knowledge.hubspot.com/es/forms/create-and-edit-forms), [Pipelines](https://knowledge.hubspot.com/es/object-settings/set-up-and-customize-pipelines) y [Actividades](https://knowledge.hubspot.com/es/records/manually-log-activities-on-records). Las restricciones pedagógicas, las reacciones y el calendario son del simulador.

## Biblioteca y retos independientes

`/retos/` reúne nueve ejercicios. El [índice de tácticas](/tacticas.html) explica en qué situación usar cada táctica y enlaza al reto correspondiente. Las fichas son páginas estáticas con una URL propia, un ejercicio legible sin JavaScript y su solución bajo un desplegable. La portada mantiene el inicio de la campaña; Durango sigue usando `?reto=durango`.

`jugar.html` abre los otros ocho retos: `?reto=renovacion`, `?reto=cartera`, `?reto=distribuidor`, `?reto=subida`, `?reto=competidor`, `?reto=condiciones`, `?reto=artatza` y `?reto=arm`. Cada reto tiene su propio archivo de escenario y usa `motor.js` a través de `motor-retos.js`. Las fichas indican canal, destinatario y coste en agenda; al mover se actualizan registros y señales del CRM. El resultado incluye un plan imprimible. No se guarda ningún dato de partida ni se envían datos a un servicio. Las URLs de juego independientes no se indexan: remiten a las fichas de la biblioteca para leer y compartir el contenido.

El reto ARM simula, con reglas locales, la detección de una reposición, el registro de tareas por un agente y la aprobación humana del contacto. No conecta con un CRM, ERP o modelo de IA real.

Ejecuta `node test.cjs`, `node test-reto.cjs` y `node test-retos-nuevos.cjs` antes de publicar. Los retos independientes no modifican el guion ni el motor base de la campaña.
