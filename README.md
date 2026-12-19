# Ocaso para dos

## En una red Wi-Fi de confianza

Con Node.js 20 o superior instalado, abre Jugar-WiFi.cmd en Windows. Usa la dirección de la red Wi-Fi que muestra la consola en ambos teléfonos. Si Windows pide acceso, permite solo redes privadas. Mantén la PC encendida. Esta versión usa HTTP y memoria local. Al cerrar el proceso se pierden las salas. No expongas el puerto a Internet.

## Por Internet

1. En un proyecto Supabase, ejecuta setup.sql una sola vez en SQL Editor.
2. Importa esta carpeta desde un repositorio en Vercel como proyecto estático (Other, sin compilación, directorio raíz de salida). Conserva api/room.js.
3. En las variables de entorno del proyecto Vercel agrega SUPABASE_URL (URL del proyecto sin /rest/v1) y SUPABASE_SECRET_KEY (clave secreta del servidor o service_role). Nunca las pegues en el frontend ni en el repositorio.
4. Despliega y abre el enlace HTTPS en dos dispositivos. Antes de compartir públicamente, configura límites de solicitudes en Vercel para evitar abuso de la creación de salas. Cada pestaña activa consulta la sala cada 1,5 segundos.

## Jugar

Pulsa Jugar en dúo, escribe un nombre y elige un avatar. Crea una sala y comparte el enlace o el código con una persona. La primera persona que se une ocupa el segundo puesto. Ambos deben pulsar Siguiente ronda o Revancha. Para reconectar recarga la misma pestaña. Las salas duran seis horas. Al salir, el rival puede salir y crear otra sala. Los registros caducados en Supabase se borran al crear otra sala.
