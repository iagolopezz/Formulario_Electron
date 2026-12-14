# Formulario Electron con MongoDB

## Aplicación de escritorio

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
