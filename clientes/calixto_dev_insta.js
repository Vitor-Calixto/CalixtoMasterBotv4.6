// CÉREBRO ESPECIALISTA: INSTAGRAM 📸
// Foco: Respostas curtas, sem negrito (*), links diretos.

const memoria = {};

function processarResposta(mensagem, plataforma, idUsuario) {
    if (!mensagem) return null;
    const texto = mensagem.toLowerCase().trim();

    // Reset Rápido
    if (texto === 'menu' || texto === 'voltar') {
        memoria[idUsuario] = 'INICIO';
        return "🔙 Menu:\n1. Preços\n2. Site Oficial";
    }

    if (!memoria[idUsuario]) memoria[idUsuario] = 'INICIO';
    const etapa = memoria[idUsuario];

    // --- FLUXO DE DIRECT (DM) ---
    if (etapa === 'INICIO') {
        
        // Gatilhos de saudação
        if (texto.match(/oi|ola|olá|opa|preço|valor|funciona/)) {
            return "Olá! 👋 Sou o assistente virtual do Calixto.\n\nComo posso ajudar?\n1. Ver Planos e Preços 💰\n2. Acessar Site Oficial 🌐";
        }

        if (texto === '1') {
            // Nota: O Instagram não aceita negrito (*). Use emojis para destacar.
            return "💰 Nossos Planos:\n\n🔹 Start: R$ 397\n🔹 Growth: R$ 597\n🔹 Enterprise: R$ 997\n\nChame no WhatsApp para contratar: link.wa/calixto";
        }
        
        if (texto === '2') {
             return "Acesse nosso portfólio completo aqui:\n👇\nwww.calixtodev.com";
        }

        // Gatilho de "Humano"
        if (texto.match(/humano|pessoa|atendente|suporte/)) {
            return "Vou chamar um atendente real para você. Aguarde um momento! ⏳";
        }
    }

    return null; // Se não entender, não responde (para parecer natural)
}

module.exports = { processarResposta };