const { app, BrowserWindow } = require('electron');
const assert = require('node:assert/strict');
const { once } = require('node:events');

const { MongoClient } = require('mongodb');
const { randomUUID } = require('node:crypto');
process.env.MONGODB_URI = 'mongodb://127.0.0.1:' + (process.env.TEST_MONGO_PORT || 27017) + '/test_' + randomUUID();
const cliente = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 3000 });

app.setPath("userData", require("node:fs").mkdtempSync(require("node:path").join(app.getPath("temp"), "form-test-")));
app.once('browser-window-created', async (_, ventana) => {
    const web = ventana.webContents;
    const ejecutar = codigo => web.executeJavaScript(codigo);
    try {
        await once(web, 'did-finish-load');
        assert.equal(await ejecutar('document.querySelector("img").naturalWidth > 0'), true);
        assert.equal(await ejecutar('document.forms[0].checkValidity()'), false);
        await cliente.connect();
        const resultado = once(web, 'did-finish-load');
        await ejecutar(`
            document.querySelector('#nombre').value = ' Ana López ';
            document.querySelector('#email').value = 'ana@example.org';
            document.querySelector('#pais').value = 'México';
            document.querySelector('#terminos').checked = true;
            document.forms[0].requestSubmit();
        `);
        await resultado;
        assert.deepEqual(await ejecutar('Array.from(document.querySelectorAll("[id^=res-]"), el => el.textContent)'),
            ['Ana López', 'ana@example.org', 'México']);
        const registro = await cliente.db().collection('registros').findOne();
        assert.equal(registro.nombre, 'Ana López');
        assert.equal(registro.email, 'ana@example.org');
        assert.equal(registro.pais, 'México');
        assert.equal(registro.terminos, true);
        await cliente.db().dropDatabase();
        await cliente.close();
        console.log('Registro verificado en MongoDB');
        app.exit(0);
    } catch (error) {
        console.error(error);
        app.exit(1);
    }
});
setTimeout(() => app.exit(1), 15000);
require('./main');
