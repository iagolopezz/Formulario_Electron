const { app, BrowserWindow } = require('electron');
const iniciarServidor = require('./server');

app.whenReady().then(() => {
    const servidor = iniciarServidor(0, '127.0.0.1');
    servidor.once('listening', () => {
        const ventana = new BrowserWindow({ width: 1200, height: 800 });
        ventana.loadURL(`http://127.0.0.1:${servidor.address().port}/`);
    });
    app.once('before-quit', () => servidor.close());
});

app.on('window-all-closed', () => app.quit());
