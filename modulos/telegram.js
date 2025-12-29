const TelegramBot = require('node-telegram-bot-api');
const dashboard = require('./dashboard');

async function iniciar(cerebro, nomeSessao, token) {
    // Cria o nome para o Dashboard (Ex: Calixto_TG)
    const nomeDashboard = `${nomeSessao}_TG`;

    try {
        // Inicializa o Bot com "Polling" (ele fica perguntando se tem msg nova)
        const bot = new TelegramBot(token, { polling: true });

        // Avisa no painel que está Online
        dashboard.enviarDados({ 
            nome: nomeDashboard, 
            status: 'online', 
            numero: 'Bot Telegram', 
            ultimoLog: 'Conectado aos servidores do Telegram!' 
        });

        console.log(`[TELEGRAM] ${nomeSessao} iniciado com sucesso!`);

        // Escuta mensagens de texto
        bot.on('message', async (msg) => {
            const chatId = msg.chat.id;
            const texto = msg.text;

            // Ignora se não tiver texto (ex: adesivos, fotos sem legenda)
            if (!texto) return;

            // Log no Dashboard
            dashboard.enviarDados({ 
                nome: nomeDashboard, 
                status: 'online', 
                numero: `Chat ID: ${chatId}`, 
                ultimoLog: `📩 Recebi: ${texto}` 
            });

            // Processa na Inteligência (Cérebro)
            // Passamos 'telegram' como plataforma
            const resposta = cerebro.processarResposta(texto, 'telegram', chatId);

            if (resposta) {
                // Simula um delay pequeno para parecer natural
                await new Promise(r => setTimeout(r, 1000));
                
                // Envia a resposta
                bot.sendMessage(chatId, resposta);
                
                dashboard.enviarDados({ 
                    nome: nomeDashboard, 
                    status: 'online', 
                    numero: `Chat ID: ${chatId}`, 
                    ultimoLog: `✅ Respondi.` 
                });
            }
        });

        // Tratamento de Erros de Conexão
        bot.on('polling_error', (error) => {
            console.error(`[TELEGRAM ERRO] ${error.code}: ${error.message}`);
            // Não derruba o sistema, apenas loga
        });

    } catch (error) {
        console.error(`[TELEGRAM FATAL] Erro ao iniciar ${nomeSessao}:`, error.message);
        dashboard.enviarDados({ 
            nome: nomeDashboard, 
            status: 'offline', 
            numero: 'Erro Token', 
            ultimoLog: 'Falha ao conectar. Verifique o Token.' 
        });
    }
}

module.exports = { iniciar };