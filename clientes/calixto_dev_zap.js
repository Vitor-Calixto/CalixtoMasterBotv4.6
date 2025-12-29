// =================================================================
// 🧠 CÉREBRO INTELIGENTE (Calixto Dev) - VERSÃO CORRIGIDA
// =================================================================

// Memória temporária para saber onde cada cliente está
const memoriaUsuarios = {};

function processarResposta(mensagem, plataforma, idUsuario) {
    // 1. Segurança básica
    if (!mensagem) return null;
    
    // 2. Padronização (tudo minúsculo)
    const texto = mensagem.toLowerCase().trim();

    // =================================================================
    // 🚨 RESET DE EMERGÊNCIA (GLOBAL)
    // =================================================================
    // Essa lógica vem ANTES de tudo. Se digitar 0, menu ou voltar,
    // o bot ignora a etapa atual e joga o cliente para o INÍCIO.
    if (texto === '0' || texto === 'voltar' || texto === 'menu') {
        memoriaUsuarios[idUsuario] = 'INICIO';
        return "🔙 *Voltando ao Menu Principal...*\n\nEscolha uma opção:\n\n1️⃣ *Ver Planos e Preços*\n2️⃣ *Suporte Técnico*\n3️⃣ *Falar com Atendente*\n\nDigite o número da opção.";
    }

    // 3. Inicialização de novos usuários
    if (!memoriaUsuarios[idUsuario]) {
        memoriaUsuarios[idUsuario] = 'INICIO';
    }

    const etapaAtual = memoriaUsuarios[idUsuario];
    console.log(`[MEMÓRIA] ${idUsuario} está em: ${etapaAtual} | Disse: "${texto}"`);

    // =================================================================
    // 📍 ETAPA 1: MENU INICIAL
    // =================================================================
    if (etapaAtual === 'INICIO') {
        
        // Palavras que ativam o bot (Saudação)
        if (texto.match(/^(oi|olá|ola|bom dia|boa tarde|boa noite|início|start)$/)) {
            return "👋 Olá! Bem-vindo à *CalixtoDev*.\n\nSou seu assistente virtual. Como posso ajudar?\n\n1️⃣ *Ver Planos e Preços*\n2️⃣ *Suporte Técnico*\n3️⃣ *Falar com Atendente*\n\nDigite apenas o número.";
        }

        // Opção 1 -> Vai para Preços
        if (texto === '1' || texto.includes('preço') || texto.includes('plano')) {
            memoriaUsuarios[idUsuario] = 'MENU_PRECOS';
            return "💰 *Tabela de Preços*\n\nConfira nossas soluções:\n\n1️⃣ Bot Simples (R$ 100)\n2️⃣ Bot com IA (R$ 250)\n3️⃣ Sistema Completo (R$ 500)\n\n0️⃣ *Voltar ao Início*";
        }

        // Opção 2 -> Vai para Suporte
        if (texto === '2' || texto.includes('suporte') || texto.includes('ajuda')) {
            memoriaUsuarios[idUsuario] = 'MENU_SUPORTE';
            return "🛠️ *Suporte Técnico*\n\nO que aconteceu?\n\n1️⃣ Esqueci a senha\n2️⃣ Bot parou de funcionar\n\n0️⃣ *Voltar ao Início*";
        }
        
        // Opção 3 -> Apenas responde (não muda etapa)
        if (texto === '3' || texto.includes('atendente')) {
             return "👨‍💻 Entendi! Vou chamar o Vitor. Aguarde um momento, ele já vai te responder aqui.";
        }

        /* // 📝 ESPAÇO RESERVADO PARA NOVO MENU (Ex: Financeiro)
        if (texto === '4') {
            memoriaUsuarios[idUsuario] = 'MENU_FINANCEIRO';
            return "💸 *Financeiro*\n\n1️⃣ Boleto\n2️⃣ Pix\n0️⃣ Voltar";
        }
        */
    }

    // =================================================================
    // 📍 ETAPA 2: MENU DE PREÇOS
    // =================================================================
    if (etapaAtual === 'MENU_PRECOS') {
        if (texto === '1') return "🤖 *Bot Simples*: Responde com textos prontos e menu. Ideal para iniciantes.\n\nValor: R$ 100,00.\nLink: pag.com/simples\n\nDigite 0 para voltar.";
        if (texto === '2') return "🧠 *Bot com IA*: Entende o que o cliente fala e responde de forma natural.\n\nValor: R$ 250,00.\nLink: pag.com/ia\n\nDigite 0 para voltar.";
        if (texto === '3') return "🚀 *Sistema Completo*: Bot + Agendamento + Site.\n\nValor: R$ 500,00.\nLink: pag.com/full\n\nDigite 0 para voltar.";
        
        // O "Voltar" (0) já é tratado lá em cima no Reset Global, 
        // mas se digitar algo errado aqui, cai no padrão.
    }

    // =================================================================
    // 📍 ETAPA 3: MENU DE SUPORTE
    // =================================================================
    if (etapaAtual === 'MENU_SUPORTE') {
        if (texto === '1') return "🔒 Para recuperar sua senha, acesse: calixtodev.com/reset\n\nDigite 0 para voltar.";
        if (texto === '2') return "⚠️ Se o bot parou, verifique se seu celular tem internet e se o PC está ligado.\n\nDigite 0 para voltar.";
    }

    /*
    // =================================================================
    // 📍 ETAPA 4: MENU FINANCEIRO (Modelo)
    // =================================================================
    if (etapaAtual === 'MENU_FINANCEIRO') {
        if (texto === '1') return "Seu boleto é: 1234.5678...";
    }
    */

    // =================================================================
    // ❓ RESPOSTA PADRÃO (Não entendeu)
    // =================================================================
    return "Desculpe, não entendi. 😕\n\nDigite o número da opção desejada ou *0* para voltar ao menu principal.";
}

module.exports = { processarResposta };

