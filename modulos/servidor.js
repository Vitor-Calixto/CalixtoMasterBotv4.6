const express = require('express');
const app = express();
require('dotenv').config(); // Garante que lê o .env

function iniciarServidor() {
    app.use(express.json());

    app.get('/', (req, res) => {
        res.send('🤖 Bot CalixtoDev está online!');
    });

    app.post('/webhook', (req, res) => {
        const dados = req.body;
        console.log('[WEBHOOK] 🔔 Recebi dados externos:', dados);
        res.status(200).send({ status: 'recebido' });
    });

    const PORTA = process.env.PORTA_API || 3000;
    app.listen(PORTA, () => {
        // CORREÇÃO AQUI: Usei crases ` ` para funcionar a variável
        console.log(`[SERVER] 🌐 API Webhook rodando na porta ${PORTA}`);
    });
}

module.exports = iniciarServidor;