# Lista compartida de confirmados

Si no se configura, cada persona solo ve en la sección **¿Quién va?** los nombres que
confirmó en su propio celular. Para que **todos vean la misma lista**, se conecta a una
hoja de Google Sheets (gratis, unos 5 minutos):

1. Crea una hoja nueva en <https://sheets.new> y ponle de nombre algo como "Asado confirmados".
2. En la hoja, ve a **Extensiones → Apps Script**.
3. Borra lo que aparece y pega el contenido de [`rsvp-apps-script.gs`](rsvp-apps-script.gs). Guarda.
4. Arriba a la derecha: **Implementar → Nueva implementación**.
   - Tipo: **Aplicación web**
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
5. Autoriza los permisos que pide Google y copia la **URL de la aplicación web**
   (termina en `/exec`).
6. Pégala en [`js/config.js`](../js/config.js), en `rsvpEndpoint: "..."`, y sube el cambio.

Listo: los nombres que se confirmen quedan en la hoja y todos ven la misma lista
(la página se actualiza sola cada 30 segundos).
