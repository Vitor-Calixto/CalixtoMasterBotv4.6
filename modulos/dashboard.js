const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// --- CONFIGURAÇÕES ---
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(express.json()); // Necessário para ler dados enviados pelo botão de Reset

// --- ROTA PRINCIPAL ---
app.get('/', (req, res) => {
    let clientes = [];
    try {
        // Busca o caminho absoluto do banco de dados
        const dbPath = path.join(__dirname, '../database.json');
        const dados = fs.readFileSync(dbPath, 'utf8');
        clientes = JSON.parse(dados);
    } catch (e) {
        console.log("❌ Erro ao ler database.json no Dashboard");
    }
    res.render('index', { clientes: clientes });
});

// --- ROTA DE SEGURANÇA: RESET DE SESSÃO ---
app.post('/api/desconectar/:id', (req, res) => {
    const clienteId = req.params.id;
    
    // Caminho da pasta de autenticação (sobe um nível para a raiz do projeto)
    const pastaSessao = path.join(__dirname, `../auth_info_${clienteId}`);

    console.log(`🗑️ [SISTEMA] Solicitado reset total para: ${clienteId}`);

    try {
        if (fs.existsSync(pastaSessao)) {
            // Apaga a pasta de forma recursiva e forçada
            fs.rmSync(pastaSessao, { recursive: true, force: true });
            
            console.log(`✅ [${clienteId}] Pasta de sessão removida com sucesso.`);
            res.json({ 
                status: 'sucesso', 
                mensagem: `Sessão de ${clienteId} apagada. O bot será reiniciado no próximo ciclo.` 
            });
        } else {
            console.log(`⚠️ [${clienteId}] Tentativa de reset, mas a pasta não existe.`);
            res.status(404).json({ status: 'erro', mensagem: 'Sessão não encontrada ou já removida.' });
        }
    } catch (error) {
        console.error(`❌ Erro ao apagar pasta: ${error.message}`);
        res.status(500).json({ status: 'erro', mensagem: 'Falha ao apagar arquivos de sessão.' });
    }
});

// --- COMUNICAÇÃO EM TEMPO REAL ---
io.on('connection', (socket) => {
    // console.log('🔌 Novo acesso ao painel admin.');
});

// Função exportada para enviar logs e QRs do WhatsApp/Insta para a tela
function enviarDados(dados) {
    io.emit('atualizacao', dados);
}

// Inicia o servidor na porta 3000
function iniciar() {
    server.listen(3000, () => {
        console.log('-------------------------------------------');
        console.log('🖥️  DASHBOARD ONLINE: http://localhost:3000');
        console.log('-------------------------------------------');
    });
}

module.exports = { iniciar, enviarDados };