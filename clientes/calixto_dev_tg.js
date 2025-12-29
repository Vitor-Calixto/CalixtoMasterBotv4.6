// CÉREBRO EXCLUSIVO DO TELEGRAM ✈️
const memoria = {};

function processarResposta(mensagem, plataforma, idUsuario) {
    if (!mensagem) return null;
    const texto = mensagem.toLowerCase().trim();

    // Reset
    if (texto === '/start' || texto === 'menu' || texto === 'voltar') {
        memoria[idUsuario] = 'INICIO';
        return "✈️ *Bem-vindo ao Telegram da CalixtoDev*\n\nEscolha uma opção:\n\n1️⃣ Ver Planos\n2️⃣ Falar com Suporte";
    }

    if (!memoria[idUsuario]) memoria[idUsuario] = 'INICIO';
    const etapa = memoria[idUsuario];

    // --- FLUXO TELEGRAM ---
    if (etapa === 'INICIO') {
        if (texto.match(/oi|ola|bom dia/)) {
            return "Olá! Sou o bot do Telegram 🤖\nDigite /start para ver o menu.";
        }

        if (texto === '1') {
            return "💰 *Nossos Planos Telegram:*\n\n- Bot Básico: Grátis\n- Bot Pro: R$ 50,00\n\nDigite 'voltar' para o menu.";
        }
        
        if (texto === '2') {
             return "👨‍💻 *Suporte:*\nEntre em contato direto comigo: @SeuUsuarioPessoal";
        }
    }

    return null;
}

module.exports = { processarResposta };