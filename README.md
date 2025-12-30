# 🚀 Calixto OmniSystem - SaaS v4.0

Plataforma de automação de atendimento via WhatsApp (SaaS) com construtor de fluxo visual (Drag & Drop), atendimento humanizado e arquitetura multi-tenant.

---

## 🛠️ Stack Tecnológica

* **Backend:** Node.js + Express
* **Database:** PostgreSQL + Prisma ORM
* **WhatsApp Engine:** @whiskeysockets/baileys (Socket puro)
* **Frontend:** EJS (Server-side rendering) + HTML5/CSS3
* **Real-time:** Socket.io (para status e pareamento)

---

## 📂 Estrutura de Pastas e Arquitetura

O projeto segue uma arquitetura modular para facilitar a manutenção e escalabilidade.

### 1. Raiz do Projeto
* **`index.js`**: O coração do sistema.
    * Inicia o servidor Express (Porta 3000).
    * Gerencia as rotas da API (`/api/clientes`, `/api/fluxo`).
    * Renderiza as views (Dashboard e Editor).
    * Inicializa o Socket.io e o Banco de Dados.
* **`.env`**: Armazena credenciais sensíveis (URL do Banco de Dados).
* **`schema.prisma`** (dentro de `/prisma`): Define a estrutura do banco de dados (Tabelas: Clientes, Sessões).

### 2. Pasta `modulos/` (O Motor)
Aqui reside a lógica pesada do sistema.
* **`whatsapp.js`**: Gerencia a conexão com a API do Baileys.
    * Gera o **Código de Pareamento**.
    * Aplica **Travas de Segurança** (Anti-grupo, Anti-spam, Anti-delay).
    * Escuta mensagens recebidas e repassa para o Cérebro.
* **`interpretador.js`**: O "Cérebro" do Bot.
    * Lê o fluxo JSON do cliente no banco de dados.
    * Gerencia o estado do usuário (onde ele está no fluxo).
    * **Humanização:** Calcula delays de digitação baseados no tamanho do texto e envia status `composing` (digitando...).
    * Executa a lógica de nós (Start, Menu, Condição de Horário).

### 3. Pasta `views/` (O Frontend)
Interfaces visuais renderizadas pelo EJS.
* **`dashboard.ejs`**: Painel Administrativo.
    * Listagem de clientes em Cards.
    * Botão ON/OFF (Switch) para ligar/desligar bots.
    * Caixa de recebimento do Código de Pareamento em tempo real.
* **`editor.ejs`**: Construtor de Fluxos (Visual).
    * Interface Drag & Drop (Arrastar e Soltar).
    * Criação de nós: Mensagem, Menu, Condição, Transferir.
    * Desenho de linhas de conexão (SVG Bézier Curves).
    * Salva a estrutura JSON diretamente no banco.

### 4. Pasta `sessions/`
* Armazena as credenciais de autenticação do WhatsApp (arquivos de sessão).
* *Nota:* Esta pasta é gerada automaticamente e **não** deve ser enviada para o GitHub (`.gitignore`).

### 5. Pasta `prisma/`
* Contém o `schema.prisma` que define as tabelas `Cliente` e `Sessao`.
* Gerencia as migrações do banco de dados PostgreSQL.

---

## ⚙️ Funcionalidades Principais

1.  **Conexão via Pairing Code:** Sem necessidade de QR Code. O sistema gera um código de 8 dígitos para conectar no celular.
2.  **Editor Visual de Fluxo:** Crie árvores de decisão complexas arrastando caixinhas.
3.  **Atendimento Humanizado:** O bot simula o tempo de leitura e digitação antes de responder.
4.  **Sistema Anti-Travas:** Ignora mensagens antigas, grupos e status para não sobrecarregar a memória.
5.  **Multi-Tenant:** Um único servidor roda múltiplos clientes isolados.

---

## 🚀 Como Rodar o Projeto

### Pré-requisitos
* Node.js instalado (v18+)
* Banco de Dados PostgreSQL (Local ou Nuvem ex: Neon/Supabase)

### Instalação

1.  **Instale as dependências:**
    ```bash
    npm install
    ```

2.  **Configure o Banco de Dados:**
    Crie um arquivo `.env` na raiz e adicione:
    ```env
    DATABASE_URL="postgresql://usuario:senha@host:porta/banco?schema=public"
    ```

3.  **Sincronize o Banco (Prisma):**
    ```bash
    npx prisma db push
    ```

4.  **Inicie o Servidor:**
    ```bash
    node index.js
    ```

5.  **Acesse:**
    Abra `http://localhost:3000` no seu navegador.

---

## 📝 Logs e Debug

* **Verde:** `[NOME] ✅ CONECTADO` - Bot online e pronto.
* **Amarelo:** Tentativa de pareamento ou reconexão.
* **Vermelho:** Erro crítico (verifique se o banco está online).

---

**Desenvolvido por Calixto Dev**