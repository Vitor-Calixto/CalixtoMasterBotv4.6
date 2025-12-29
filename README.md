🚀 Calixto OmniSystem - Multi-Bot SaaS v2.0
O Calixto OmniSystem é uma infraestrutura escalável para gestão de múltiplos chatbots em diferentes plataformas (WhatsApp, Instagram, Telegram) com foco em baixa manutenção e alta performance.

📝 Registro de Mudanças (Changelog v1.0 -> v2.0)
Nesta versão, o sistema deixou de ser um bot fixo e tornou-se uma plataforma dinâmica. As principais atualizações foram:

1. Migração para Arquitetura Baseada em JSON (Dynamic Scaling)
Antes: Os clientes eram configurados manualmente no código principal.

Agora: Todo o sistema é controlado pelo database.json. Adicionar um cliente não exige mexer em uma linha de código .js.

2. Implementação do "Cérebro Universal" Multicanal
Separação de Contexto: Criamos uma lógica que identifica de qual plataforma a mensagem vem (WhatsApp ou Instagram) e busca a "gaveta" de textos correta no JSON. Isso permite formatações diferentes (ex: negrito no Zap, texto limpo no Insta) sem duplicar código.

3. Dashboard Administrativa Real-Time
Visual Cyberpunk: Interface em EJS com Socket.io para monitoramento de logs em tempo real.

Pairing Code System: Implementada a conexão via código de pareamento de 8 dígitos, eliminando a necessidade de leitura de QR Code via terminal em servidores remotos.

Cadeado de Conexão: Travas lógicas para impedir a geração múltipla de códigos, evitando banimento de IP pelo WhatsApp.

4. Gestão de Sessões Independente
Sandboxing: Cada cliente possui sua própria pasta auth_info_, garantindo que a queda de um bot não afete os outros.

Reset de Sessão: Rota de API e botão no frontend para limpar caches corrompidos diretamente pelo painel.

🛠️ Pilares do Sistema
🧠 O Cérebro (/clientes/universal.js)
Atua como um navegador de estados. Ele recebe a mensagem, consulta a etapa atual do usuário na memória e entrega a próxima resposta baseada no mapa de fluxo.

⚙️ O Motor (/modulos/whatsapp.js)
Configurado com Pino Logger (Silent) para garantir que o terminal do servidor fique limpo. Possui filtros anti-spam para grupos e status, além de delay humano para evitar banimentos.

🖥️ O Painel (/modulos/dashboard.js)
Servidor Express que gerencia as rotas de API e a entrega de logs via WebSocket.

🚀 Guia de Operação
Como adicionar um novo cliente:
Abra o database.json.

Adicione um novo objeto com a seguinte estrutura:

JSON

{
  "id": "nome_unico",
  "nome": "Nome Exibição",
  "canais": { "whatsapp": { "ativo": true, "numero": "5521..." } },
  "bot": {
    "whatsapp": { "menu": "Texto aqui", "opcao_1": "Resposta aqui" },
    "instagram": { "menu": "Texto limpo aqui" }
  }
}
Reinicie o processo: node index.js.

Como recuperar um bot travado:
Acesse o Dashboard (localhost:3000).

Clique no botão "Resetar Sessão" no card do cliente.

Aguarde o novo código de 8 dígitos aparecer e vincule o aparelho novamente.

🔒 Segurança e Boas Práticas
Git: Nunca suba as pastas auth_info_ para o repositório (contêm chaves privadas).

Maturação: Não conecte números recém-comprados. Recomenda-se 3 dias de uso humano antes de ativar o bot.

IP: Evite reiniciar o servidor muitas vezes em menos de 1 minuto para não ter o IP bloqueado temporariamente pelo WhatsApp.

Calixto OmniSystem - Transformando conversas em processos automáticos. 🤖🔥
