const { makeWASocket, useMultiFileAuthState, DisconnectReason, Browsers } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');

// 👇 IMPORTANTE: Importa o "Cérebro" do bot que processa a lógica
const interpretador = require('./interpretador'); 

// Mapa para guardar as conexões ativas na memória do servidor
const sessionMap = new Map();

/**
 * Função principal para iniciar uma instância do WhatsApp para um cliente
 * @param {Object} cliente - Dados do cliente vindos do banco
 * @param {Object} io - Instância do Socket.io para comunicar com o Dashboard
 * @param {Object} prisma - Instância do banco de dados para buscar o fluxo atualizado
 */
async function iniciarCliente(cliente, io, prisma) {
    // Define o caminho onde a sessão (QR Code/Credenciais) será salva
    const sessionPath = `./sessions/${cliente.id}`;
    
    // Se a pasta não existir, cria ela
    if (!fs.existsSync(sessionPath)) {
        fs.mkdirSync(sessionPath, { recursive: true });
    }

    // Carrega o estado de autenticação (salva/lê arquivos da pasta sessions)
    const { state, saveCreds } = await useMultiFileAuthState(sessionPath);

    // --- 1. CONFIGURAÇÃO DO SOCKET (BAILEYS) ---
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: false, // Não queremos QR no terminal (usaremos Código de Pareamento)
        logger: pino({ level: 'silent' }), // Silencia logs desnecessários para limpar o terminal
        browser: Browsers.macOS("Chrome"), // Simula um Mac para evitar desconexões
        connectTimeoutMs: 60000, // Tempo limite de conexão
        
        // 🔥 OTIMIZAÇÃO: Não baixa histórico antigo (Economiza muita memória e evita travar)
        syncFullHistory: false, 
        
        // Desativa prévias de link (deixa mais rápido)
        generateHighQualityLinkPreview: false,
        
        // Delay para tentar reconectar se falhar
        retryRequestDelayMs: 5000, 
    });

    // Salva as credenciais sempre que elas atualizarem
    sock.ev.on('creds.update', saveCreds);

    // --- 2. GERENCIAMENTO DE CONEXÃO ---
    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect } = update;

        if (connection === 'close') {
            // Verifica se o motivo da queda permite reconexão (ex: internet caiu)
            const shouldReconnect = lastDisconnect.error?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log(`[${cliente.nome}] Conexão caiu. Reconectar? ${shouldReconnect}`);
            
            // Remove da lista de ativos e avisa o Dashboard
            sessionMap.delete(cliente.id);
            io.emit('status_change', { clienteId: cliente.id, status: 'OFFLINE' });

            // Se o cliente ainda estiver "Ativo" no banco e o erro permitir, tenta reconectar
            if (shouldReconnect && cliente.ativo) {
                setTimeout(() => iniciarCliente(cliente, io, prisma), 5000);
            }
        } else if (connection === 'open') {
            // Conexão estabelecida com sucesso!
            console.log(`[${cliente.nome}] ✅ CONECTADO E BLINDADO!`);
            sessionMap.set(cliente.id, sock);
            
            // Avisa o Dashboard que está tudo certo
            io.emit('pairing_code', { clienteId: cliente.id, code: '✅ CONECTADO' });
            io.emit('status_change', { clienteId: cliente.id, status: 'ONLINE' });
        }
    });

    // --- 3. ESCUTAR MENSAGENS (COM FILTROS DE SEGURANÇA) ---
    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        try {
            const msg = messages[0]; // Pega a primeira mensagem
            if (!msg.message) return; // Se não tiver conteúdo, ignora

            // Extrai dados da mensagem
            const remoteJid = msg.key.remoteJid;
            const isGroup = remoteJid.endsWith('@g.us'); // Verifica se é grupo
            const isStatus = remoteJid === 'status@broadcast'; // Verifica se é Status/Story
            const fromMe = msg.key.fromMe; // Verifica se fui eu que mandei

            // 🛑 TRAVAS DE SEGURANÇA 🛑
            if (fromMe) return; // Não responde a si mesmo (evita loop infinito)
            if (isStatus) return; // Não responde a stories
            if (isGroup) return; // Não responde em grupos
            
            // Filtra mensagens antigas (tipo histórico)
            if (type !== 'notify') return; 
            
            // Verificação extra de tempo: ignora msg com mais de 10 segundos
            const messageTimestamp = msg.messageTimestamp;
            const now = Math.floor(Date.now() / 1000);
            if ((now - messageTimestamp) > 10) return;

            // Extrai o texto da mensagem (seja texto simples ou extendido)
            const textoMensagem = msg.message.conversation || 
                                  msg.message.extendedTextMessage?.text || 
                                  "";

            console.log(`[${cliente.nome}] Recebido: ${textoMensagem}`);

            // 👇 CHAMADA DO CÉREBRO (INTERPRETADOR)
            // Passamos o ID e o PRISMA para ele buscar o fluxo atualizado no banco
            await interpretador.processarMensagem(
                cliente.id,     // ID do cliente (para query no banco)
                remoteJid,      // Quem mandou a mensagem (JID)
                textoMensagem,  // O que foi escrito
                sock,           // O socket para enviar a resposta
                prisma          // Conexão com o banco de dados
            );

        } catch (erro) {
            console.error(`[${cliente.nome}] Erro ao processar mensagem:`, erro);
        }
    });

    // --- 4. CÓDIGO DE PAREAMENTO (PAIRING CODE) ---
    // Só executa se não estiver registrado ainda
    if (!sock.authState.creds.registered) {
        setTimeout(async () => {
            try {
                // Limpa o número (deixa só números)
                let numeroLimpo = cliente.numero.replace(/\D/g, '');
                
                // Adiciona o código do Brasil (55) se faltar
                if(!numeroLimpo.startsWith('55')) numeroLimpo = '55' + numeroLimpo;

                // Solicita o código ao WhatsApp
                const code = await sock.requestPairingCode(numeroLimpo);
                
                // Formata (ABC-123)
                const codeFormatado = code?.match(/.{1,4}/g)?.join('-') || code;
                
                // Envia para o Dashboard (Socket.io)
                io.emit('pairing_code', { clienteId: cliente.id, code: codeFormatado });
            } catch (erro) {
                console.error(`[${cliente.nome}] Aguardando reconexão para parear...`);
            }
        }, 5000); // Espera 5s para garantir que o socket iniciou
    }
}

// Exporta a função e o mapa de sessões
module.exports = { iniciarCliente, sessionMap };