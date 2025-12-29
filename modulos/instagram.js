const { IgApiClient } = require('instagram-private-api');
const dashboard = require('./dashboard');

// Memória RAM volátil para evitar loops de resposta (Reseta ao reiniciar)
const mensagensProcessadas = new Set();

async function iniciar(cerebro, nomeSessao, login, senha) {
    const ig = new IgApiClient();
    const nomeDashboard = `${nomeSessao}_IG`; // Ex: Calixto_Dev_IG

    // Gera um "celular" único para esse login
    ig.state.generateDevice(login);

    // Avisa no painel que está acordando
    dashboard.enviarDados({ 
        nome: nomeDashboard, 
        status: 'offline', 
        numero: login, 
        ultimoLog: '🔄 Iniciando motor do Instagram...' 
    });

    try {
        // Tenta Logar
        // DICA: O delay aqui é proposital para simular humano digitando a senha
        await new Promise(r => setTimeout(r, 2000));
        await ig.account.login(login, senha);

        console.log(`[INSTAGRAM] ${nomeSessao} logado com sucesso: @${login}`);
        
        dashboard.enviarDados({ 
            nome: nomeDashboard, 
            status: 'online', 
            numero: `@${login}`, 
            ultimoLog: '✅ Conexão Estabelecida!' 
        });

        // Loop de Verificação (Heartbeat) - Roda a cada 45 segundos
        setInterval(async () => {
            try {
                const inbox = ig.feed.directInbox();
                const threads = await inbox.items();

                if (threads.length === 0) return;

                // Pega a conversa mais recente
                const thread = threads[0];
                const lastMsg = thread.items[0];

                // --- 🛡️ FILTROS DE SEGURANÇA ---
                // 1. Ignora msg enviada por mim mesmo
                if (lastMsg.user_id === ig.state.cookieUserId) return;
                
                // 2. Ignora se não for texto (foto, áudio, like)
                if (lastMsg.item_type !== 'text') return;

                // 3. Ignora se já respondi essa msg específica (ID único)
                if (mensagensProcessadas.has(lastMsg.item_id)) return;
                // -------------------------------

                const texto = lastMsg.text;
                const chatId = thread.thread_id;

                // Avisa Dashboard
                dashboard.enviarDados({ 
                    nome: nomeDashboard, 
                    status: 'online', 
                    numero: `@${thread.users[0].username}`, // Mostra quem mandou
                    ultimoLog: `📩 DM: ${texto.substring(0, 20)}...` 
                });

                // Processa Inteligência
                // 'instagram' é a flag para o cérebro saber formatar texto curto
                const resposta = cerebro.processarResposta(texto, 'instagram', chatId);

                // Marca como processada para não travar em loop
                mensagensProcessadas.add(lastMsg.item_id);

                if (resposta) {
                    // Simula "Visto"
                    await ig.directThread.broadcast(chatId, 'item_seen');
                    
                    // Delay Humano (Digitação)
                    await new Promise(r => setTimeout(r, 3000));

                    // Envia Resposta
                    await ig.entity.directThread(chatId).broadcastText(resposta);

                    dashboard.enviarDados({ 
                        nome: nomeDashboard, 
                        status: 'online', 
                        numero: `@${thread.users[0].username}`, 
                        ultimoLog: `✅ Respondido.` 
                    });
                }

                // Limpeza de Memória (Opcional)
                if (mensagensProcessadas.size > 1000) mensagensProcessadas.clear();

            } catch (error) {
                // Erros de rede (timeout) são comuns e ignorados para não parar o bot
                if (!error.message.includes('ETIMEDOUT')) {
                    console.error(`[INSTA ERRO LOOP]`, error.message);
                }
            }
        }, 45000); // 45 segundos (Não diminua isso ou levará Block)

    } catch (error) {
        let msgErro = 'Erro desconhecido de login';
        
        if (error.message.includes('checkpoint')) {
            msgErro = '⚠️ CHECKPOINT: Abra o app no celular e aprove o acesso ("Fui eu").';
        } else if (error.message.includes('password')) {
            msgErro = '❌ Senha incorreta. Verifique o arquivo .env ou index.js';
        } else if (error.message.includes('feedback_required')) {
            msgErro = '🚨 SOFT BAN: Você está agindo rápido demais. Desligue por 24h.';
        }

        console.error(`[INSTA FATAL] ${nomeSessao}: ${msgErro}`);
        dashboard.enviarDados({ 
            nome: nomeDashboard, 
            status: 'offline', 
            numero: 'Erro Login', 
            ultimoLog: msgErro 
        });
    }
}

module.exports = { iniciar };