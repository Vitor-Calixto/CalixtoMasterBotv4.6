require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const { PrismaClient } = require('@prisma/client');
const whatsapp = require('./modulos/whatsapp');

// Configurações
const app = express();
const server = http.createServer(app);
const io = new Server(server);
const prisma = new PrismaClient();

app.use(express.json());
app.set('view engine', 'ejs');
app.set('views', './views');
app.use(express.static('public'));

// --- ROTAS DE VISUALIZAÇÃO ---
app.get('/', (req, res) => res.render('dashboard'));

app.get('/editor/:id', async (req, res) => {
    try {
        const cliente = await prisma.cliente.findUnique({ where: { id: req.params.id } });
        if (!cliente) return res.redirect('/');
        // Garante que o fluxo não quebre a tela se for null
        let fluxo = cliente.fluxoJson;
        if (!fluxo || typeof fluxo !== 'object') fluxo = { nodes: [], connections: [] };
        
        res.render('editor', { cliente, fluxo });
    } catch (e) {
        res.status(500).send("Erro: " + e.message);
    }
});

// --- API ---

// 1. Listar Clientes
app.get('/api/clientes', async (req, res) => {
    const clientes = await prisma.cliente.findMany({ orderBy: { criadoEm: 'desc' } });
    const dados = clientes.map(c => ({
        ...c,
        status: whatsapp.sessionMap.has(c.id) ? 'ONLINE' : 'OFFLINE'
    }));
    res.json(dados);
});

// 2. Criar Cliente
app.post('/api/clientes', async (req, res) => {
    try {
        const { nome, numero } = req.body;
        const novo = await prisma.cliente.create({
            data: { nome, numero, ativo: true, fluxoJson: { nodes: [], connections: [] } }
        });
        whatsapp.iniciarCliente(novo, io, prisma);
        res.json(novo);
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// 3. Toggle ON/OFF (NOVO) ✅
app.put('/api/clientes/:id/toggle', async (req, res) => {
    try {
        const cliente = await prisma.cliente.findUnique({ where: { id: req.params.id } });
        const novoStatus = !cliente.ativo;
        
        await prisma.cliente.update({
            where: { id: req.params.id },
            data: { ativo: novoStatus }
        });

        if (novoStatus) {
            whatsapp.iniciarCliente(cliente, io, prisma);
        } else {
            // Desconectar
            if (whatsapp.sessionMap.has(cliente.id)) {
                whatsapp.sessionMap.get(cliente.id).end(undefined);
                whatsapp.sessionMap.delete(cliente.id);
            }
        }
        res.json({ status: novoStatus ? 'ONLINE' : 'OFFLINE' });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// 4. Salvar Fluxo
app.post('/api/fluxo/:id', async (req, res) => {
    try {
        await prisma.cliente.update({
            where: { id: req.params.id },
            data: { fluxoJson: req.body.fluxo }
        });
        res.json({ ok: true });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// 5. EXCLUIR CLIENTE (CORRIGIDO)
app.delete('/api/clientes/:id', async (req, res) => {
    const { id } = req.params;
    try {
        // 1. Derruba a conexão do Socket em memória
        if (whatsapp.sessionMap.has(id)) {
            const socket = whatsapp.sessionMap.get(id);
            console.log(`[SISTEMA] Encerrando conexão de ${id}...`);
            socket.end(undefined); // Encerra conexão com WhatsApp
            socket.ws.close(); // Fecha socket WebSocket
            whatsapp.sessionMap.delete(id); // Remove do mapa
        }

        // 2. Apaga a pasta de sessão (opcional, para limpar disco)
        const sessionPath = `./sessions/${id}`;
        if (require('fs').existsSync(sessionPath)) {
            require('fs').rmSync(sessionPath, { recursive: true, force: true });
        }

        // 3. Apaga do Banco
        await prisma.cliente.delete({ where: { id } });
        console.log(`[SISTEMA] Cliente ${id} removido completamente.`);
        
        res.json({ status: 'deletado' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ erro: 'Erro ao excluir' });
    }
});
// --- BOOT ---
async function boot() {
    console.clear();
    console.log("🚀 CALIXTO OMNISYSTEM - v4.0 (Stable)");
    const clientes = await prisma.cliente.findMany({ where: { ativo: true } });
    for (const c of clientes) whatsapp.iniciarCliente(c, io, prisma);
    server.listen(3000, () => console.log("📡 Server rodando na porta 3000"));
}
boot();