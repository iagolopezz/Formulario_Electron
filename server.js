const express = require('express');
const { MongoClient } = require('mongodb');
const path = require('node:path');

const { readFileSync } = require('node:fs');
const { parseEnv } = require('node:util');

function obtenerURI() {
    if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
    try {
        const env = parseEnv(readFileSync(path.join(__dirname, '.env'), 'utf8'));
        if (env.MONGODB_URI) return env.MONGODB_URI;
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
    }
    return 'mongodb://127.0.0.1:27017/formulario';
}

function iniciarServidor(puerto, host) {
    const uri = obtenerURI();
    const cliente = new MongoClient(uri, {
        serverSelectionTimeoutMS: 10000
    });
    // Atlas puede entregar la URI sin nombre de base.
    const ruta = uri.split('?')[0].split('://')[1];
    const base = /\/./.test(ruta) ? cliente.db() : cliente.db('formulario');
    const registros = base.collection('registros', { writeConcern: { w: 'majority' } });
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
