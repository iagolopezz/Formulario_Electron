# Formulario Electron con MongoDB

## MongoDB Atlas

En el archivo `.env` de la raíz, sustituye la línea comentada por
`MONGODB_URI='URI_DE_ATLAS'`. Usa la conexión de **Connect → Drivers** con
un usuario de base de datos que pueda escribir en la base elegida. Codifica
los caracteres especiales de la contraseña en formato URL y permite la IP
de salida del equipo en Atlas. Mantén la URI privada.

Electron y Docker Compose usan esta configuración al arrancar. Si la URI
omite la base, los documentos se guardan en `formulario.registros`.
Si incluye una base, se usa su colección `registros`. Puedes comprobar los
envíos en Data Explorer. Para escritorio con Atlas basta con `npm ci` y
`npm start`. Para la web con Atlas usa `docker compose up -d --build --no-deps app`.
Los datos guardados previamente en local no se migran automáticamente.

## Aplicación de escritorio con MongoDB local

Con Node.js 24 y Docker en ejecución, abre una terminal en este directorio.
Si usas nvm, activa Node con `nvm use 24`.

```bash
npm ci
docker compose up -d mongo
npm start
```

Si ya tienes MongoDB en localhost en el puerto 27017, omite el comando de Docker.
Electron usa por defecto `mongodb://127.0.0.1:27017/formulario`. Para usar otra
base, configura la variable de entorno `MONGODB_URI` con la URI completa,
incluido el nombre de la base, antes de ejecutar `npm start`.

## Versión web

Ejecuta `docker compose up -d --build` y abre http://localhost:3002.
La versión web y Electron con la configuración predeterminada comparten la base.
Para detener ambos servicios usa `docker compose down`. El volumen conserva los datos.

## Consultar registros

En MongoDB Compass conecta a `mongodb://127.0.0.1:27017` y abre
`formulario.registros`. Con Docker también puedes ejecutar:

```bash
docker compose exec mongo mongosh formulario --eval 'db.registros.find()'
```

Cada envío crea un documento con nombre, email, país, aceptación de términos y fecha.
La pestaña conserva una copia temporal para mostrar el resumen. Los registros
anteriores de localStorage no se importan. Esta configuración es para uso local
sin autenticación. Usa datos ficticios y evita exponer los puertos a Internet.

## Prueba

Con un escritorio gráfico y MongoDB local en ejecución, ejecuta `npm test`.
Se crea una base de prueba con nombre aleatorio y se elimina al terminar con éxito.
