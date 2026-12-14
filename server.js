const express = require('express');
const { MongoClient } = require('mongodb');
const path = require('node:path');

function iniciarServidor(puerto, host) {
    const cliente = new MongoClient(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/formulario', {
        serverSelectionTimeoutMS: 5000
    });
    const registros = cliente.db().collection('registros');
    const api = express();
    api.use(express.static(path.join(__dirname, 'public')));
    api.use(express.json({ limit: '8kb' }));

    api.post('/api/registros', async (req, res) => {
        const { nombre, email, pais, terminos } = req.body || {};
        if (![nombre, email, pais].every(v => typeof v === 'string' && v.trim() && v.length <= 254)
            || !/^[^\s@]+@[^\s@]+$/.test(email) || terminos !== true) {
            return res.sendStatus(400);
        }
        try {
            const resultado = await registros.insertOne({
                nombre: nombre.trim(), email, pais: pais.trim(), terminos, fecha: new Date()
            });
            res.sendStatus(resultado.acknowledged ? 201 : 503);
        } catch (error) {
            console.error('Error al guardar en MongoDB', error.name);
            res.sendStatus(503);
        }
    });

    const servidor = api.listen(puerto, host);
    servidor.on('close', () => cliente.close());
    return servidor;
}

if (require.main === module) iniciarServidor(3000, '0.0.0.0');
module.exports = iniciarServidor;
