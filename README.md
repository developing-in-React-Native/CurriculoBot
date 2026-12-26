# 🤖 CurriculoBot

<div align="center">
  <img src="assets/logo" alt="CurriculoBot Logo" width="200" height="200" />
  
  **Seu Assistente Inteligente para Criação de Currículos Profissionais**
  
  [![React Native](https://img.shields.io/badge/React%20Native-0.72.6-blue.svg)](https://reactnative.dev/)
  [![Expo](https://img.shields.io/badge/Expo-49.0.0-black.svg)](https://expo.dev/)
  [![Supabase](https://img.shields.io/badge/Supabase-Database-green.svg)](https://supabase.com/)
  [![Google Gemini](https://img.shields.io/badge/Google%20Gemini-AI-orange.svg)](https://ai.google.dev/)
  [![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
</div>

---

## 📋 Índice

- [🎯 Sobre o Projeto](#-sobre-o-projeto)
- [✨ Funcionalidades](#-funcionalidades)
- [🛠️ Tecnologias Utilizadas](#️-tecnologias-utilizadas)
- [📱 Screenshots](#-screenshots)
- [🚀 Como Executar](#-como-executar)
- [📦 Instalação](#-instalação)
- [⚙️ Configuração](#️-configuração)
- [🔧 Scripts Disponíveis](#-scripts-disponíveis)
- [📂 Estrutura do Projeto](#-estrutura-do-projeto)
- [🤖 Integração com IA](#-integração-com-ia)
- [💾 Banco de Dados](#-banco-de-dados)
- [🎨 Interface e Design](#-interface-e-design)
- [📚 Como Usar](#-como-usar)
- [🔐 Configurações de Segurança](#-configurações-de-segurança)
- [🧪 Testes](#-testes)
- [📈 Performance](#-performance)
- [🚀 Deploy](#-deploy)
- [🤝 Contribuindo](#-contribuindo)
- [📄 Licença](#-licença)
- [👥 Equipe](#-equipe)

---

## 🎯 Sobre o Projeto

O **CurriculoBot** é uma aplicação mobile revolucionária desenvolvida em React Native que utiliza inteligência artificial para auxiliar profissionais na criação, otimização e gestão de currículos. Com uma interface intuitiva e recursos avançados, o app transforma o processo tradicionalmente complexo de criação de currículos em uma experiência simples e eficiente.

### 🌟 Diferenciais

- **IA Conversacional**: Chatbot inteligente que guia o usuário na criação do currículo
- **Análise Profissional**: Avaliação detalhada da carreira e sugestões de melhoria
- **Busca de Vagas**: Recomendações personalizadas baseadas no perfil do usuário
- **Simulação de Entrevistas**: Preparação com perguntas específicas da área
- **Dashboard Completo**: Métricas e estatísticas sobre o progresso profissional
- **Multi-template**: Diversos modelos visuais para diferentes perfis profissionais

---

## ✨ Funcionalidades

### 🤖 Criação Inteligente de Currículos
- Chat interativo com IA para coleta de informações
- Validação automática de dados inseridos
- Sugestões contextuais durante a criação
- Preview em tempo real do currículo

### 📊 Análise e Otimização
- **Análise de Carreira**: Avaliação completa da trajetória profissional
- **Análise de Currículo**: Feedback detalhado sobre estrutura e conteúdo
- **Pontuação de Qualidade**: Score baseado em critérios profissionais
- **Sugestões de Melhoria**: Recomendações específicas e acionáveis

### 🔍 Busca de Vagas Inteligente
- Recomendações baseadas no perfil profissional
- Vagas reais de empresas parceiras
- Score de compatibilidade com cada vaga
- Links diretos para aplicação

### 🎯 Preparação para Entrevistas
- Simulação de entrevistas personalizadas
- Perguntas específicas da área de atuação
- Análise de performance com gráficos
- Relatórios detalhados com pontos de melhoria

### 📈 Dashboard e Relatórios
- Estatísticas de uso e progresso
- Histórico de análises realizadas
- Métricas de compatibilidade com vagas
- Gráficos interativos de performance

### ⚙️ Configurações Avançadas
- Personalização da IA (temperatura, tokens, criatividade)
- Múltiplos templates de currículo
- Configurações de notificações
- Backup e sincronização de dados

---

## 🛠️ Tecnologias Utilizadas

### Frontend Mobile
- **React Native** `0.72.6` - Framework para desenvolvimento mobile
- **Expo** `49.0.0` - Plataforma para desenvolvimento e deploy
- **React Navigation** `6.x` - Navegação e roteamento
- **React Native Elements** - Biblioteca de componentes UI
- **React Native Reanimated** - Animações avançadas
- **React Native Vector Icons** - Ícones vetoriais
- **React Native Chart Kit** - Gráficos e visualizações

### Backend e Serviços
- **Supabase** - Backend-as-a-Service (Database, Auth, Storage)
- **Google Gemini AI** - Inteligência artificial conversacional
- **PostgreSQL** - Banco de dados relacional (via Supabase)
- **Row Level Security (RLS)** - Segurança de dados

### Gerenciamento de Estado
- **React Context API** - Gerenciamento de estado global
- **AsyncStorage** - Armazenamento local
- **React Hooks** - Hooks customizados para lógica reutilizável

### Desenvolvimento e Build
- **Metro** - Bundler do React Native
- **Babel** - Transpilador JavaScript
- **EAS Build** - Sistema de build da Expo
- **Flipper** - Debugging (desenvolvimento)

### Ferramentas de Análise
- **React Native Chart Kit** - Gráficos de performance
- **Recharts** - Visualizações de dados
- **D3.js** - Manipulação de dados para gráficos

---

## 📱 Screenshots

### 🔐 Autenticação e Acesso

<div align="center">
  <table>
    <tr>
      <td align="center" width="33%">
        <img src="assets/screenshots/login.png" alt="Tela de Login" width="250" style="border-radius: 15px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); border: 1px solid #e1e5e9;"/>
        <br>
        <strong>🔑 Login</strong>
        <br>
        <em>Acesso seguro com autenticação avançada</em>
      </td>
      <td align="center" width="33%">
        <img src="assets/screenshots/registro.png" alt="Tela de Registro" width="250" style="border-radius: 15px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); border: 1px solid #e1e5e9;"/>
        <br>
        <strong>📝 Registro</strong>
        <br>
        <em>Cadastro rápido e validação em tempo real</em>
      </td>
      <td align="center" width="33%">
        <img src="assets/screenshots/sobre.png" alt="Sobre o App" width="250" style="border-radius: 15px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); border: 1px solid #e1e5e9;"/>
        <br>
        <strong>ℹ️ Sobre</strong>
        <br>
        <em>Informações detalhadas do aplicativo</em>
      </td>
    </tr>
  </table>
</div>

### 🏠 Interface Principal e Dashboard

<div align="center">
  <table>
    <tr>
      <td align="center" width="50%">
        <img src="assets/screenshots/home.png" alt="Tela Inicial" width="250" style="border-radius: 15px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); border: 1px solid #e1e5e9;"/>
        <br>
        <strong>🏠 Tela Inicial</strong>
        <br>
        <em>Dashboard principal com navegação intuitiva</em>
      </td>
      <td align="center" width="50%">
        <img src="assets/screenshots/dashboard.png" alt="Dashboard Analytics" width="250" style="border-radius: 15px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); border: 1px solid #e1e5e9;"/>
        <br>
        <strong>📊 Dashboard</strong>
        <br>
        <em>Métricas e estatísticas avançadas</em>
      </td>
    </tr>
  </table>
</div>

### 🤖 Inteligência Artificial e Análises

<div align="center">
  <table>
    <tr>
      <td align="center" width="25%">
        <img src="assets/screenshots/chatbot-curriculo0.png" alt="Chatbot Inicial" width="200" style="border-radius: 15px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); border: 1px solid #e1e5e9;"/>
        <br>
        <strong>🤖 Chatbot Início</strong>
        <br>
        <em>Interface inicial do assistente IA</em>
      </td>
      <td align="center" width="25%">
        <img src="assets/screenshots/chatbot-curriculo1.png" alt="Chatbot Conversa" width="200" style="border-radius: 15px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); border: 1px solid #e1e5e9;"/>
        <br>
        <strong>💬 Chatbot Ativo</strong>
        <br>
        <em>Conversa inteligente para criação</em>
      </td>
      <td align="center" width="25%">
        <img src="assets/screenshots/analise-curriculo.png" alt="Análise de Currículo" width="200" style="border-radius: 15px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); border: 1px solid #e1e5e9;"/>
        <br>
        <strong>📋 Análise Currículo</strong>
        <br>
        <em>Feedback profissional detalhado</em>
      </td>
      <td align="center" width="25%">
        <img src="assets/screenshots/analise-carreira.png" alt="Análise de Carreira" width="200" style="border-radius: 15px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); border: 1px solid #e1e5e9;"/>
        <br>
        <strong>📈 Análise Carreira</strong>
        <br>
        <em>Insights sobre trajetória profissional</em>
      </td>
    </tr>
  </table>
</div>

### 💼 Gestão de Currículos e Oportunidades

<div align="center">
  <table>
    <tr>
      <td align="center" width="33%">
        <img src="assets/screenshots/meus-curriculos.png" alt="Meus Currículos" width="250" style="border-radius: 15px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); border: 1px solid #e1e5e9;"/>
        <br>
        <strong>📄 Meus Currículos</strong>
        <br>
        <em>Gestão completa dos currículos criados</em>
      </td>
      <td align="center" width="33%">
        <img src="assets/screenshots/buscar-vagas.png" alt="Busca de Vagas" width="250" style="border-radius: 15px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); border: 1px solid #e1e5e9;"/>
        <br>
        <strong>🔍 Buscar Vagas</strong>
        <br>
        <em>Vagas personalizadas com score de compatibilidade</em>
      </td>
      <td align="center" width="33%">
        <img src="assets/screenshots/entrevista.png" alt="Preparação Entrevista" width="250" style="border-radius: 15px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); border: 1px solid #e1e5e9;"/>
        <br>
        <strong>🎯 Preparação</strong>
        <br>
        <em>Simulação de entrevistas com IA</em>
      </td>
    </tr>
  </table>
</div>

### ⚙️ Configurações e Personalização

<div align="center">
  <table>
    <tr>
      <td align="center" width="50%">
        <img src="assets/screenshots/configuracoes.png" alt="Configurações Gerais" width="250" style="border-radius: 15px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); border: 1px solid #e1e5e9;"/>
        <br>
        <strong>⚙️ Configurações</strong>
        <br>
        <em>Personalização completa do aplicativo</em>
      </td>
      <td align="center" width="50%">
        <img src="assets/screenshots/configuracoes-ia.png" alt="Configurações IA" width="250" style="border-radius: 15px; box-shadow: 0 8px 32px rgba(0,0,0,0.12); border: 1px solid #e1e5e9;"/>
        <br>
        <strong>🧠 Configurações IA</strong>
        <br>
        <em>Ajustes avançados da inteligência artificial</em>
      </td>
    </tr>
  </table>
</div>

---

## 🚀 Como Executar

### Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** (versão 16 ou superior)
- **npm** ou **yarn**
- **Expo CLI** (`npm install -g @expo/cli`)
- **Android Studio** (para emulador Android)
- **Xcode** (para emulador iOS - apenas macOS)

### Verificação do Ambiente

```bash
# Verificar versões
node --version
npm --version
expo --version

# Verificar se o ambiente React Native está configurado
npx react-native doctor
```

---

## 📦 Instalação

### 1. Clone o Repositório

```bash
git clone https://github.com/LTD-2025-1-Cyber-Security-Project/CurriculoBot.git
cd CurriculoBot
```

### 2. Instale as Dependências

```bash
# Usando npm
npm install

# Ou usando yarn
yarn install
```

### 3. Instale Dependências iOS (apenas macOS)

```bash
cd ios && pod install && cd ..
```

---

## ⚙️ Configuração

### 1. Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
# Supabase Configuration
SUPABASE_URL=sua_url_do_supabase
SUPABASE_ANON_KEY=sua_chave_anonima_do_supabase

# Google Gemini AI
GEMINI_API_KEY=sua_chave_da_api_gemini

# App Configuration
APP_ENV=development
API_BASE_URL=https://api.curriculobot.com
```

### 2. Configuração do Supabase

1. Crie uma conta no [Supabase](https://supabase.com/)
2. Crie um novo projeto
3. Execute o script SQL em `database/supabase.sql`
4. Configure as políticas RLS conforme necessário
5. Obtenha a URL e chave anônima do projeto

#### ⏰ Configuração de Cron Job (Contas Gratuitas)

Para evitar que o projeto Supabase pause em contas gratuitas, configure um cron job para manter a atividade:

**Opção 1: Usando Cron-job.org (Recomendado)**

1. Acesse [cron-job.org](https://cron-job.org/)
2. Crie uma conta gratuita
3. Adicione um novo cron job:
   - **URL**: `https://[seu-projeto].supabase.co/rest/v1/ping`
   - **Headers**: 
     ```
     apikey: sua_chave_anonima_supabase
     Authorization: Bearer sua_chave_anonima_supabase
     ```
   - **Interval**: A cada 10 minutos (`*/10 * * * *`)
   - **Method**: GET

**Opção 2: Usando GitHub Actions**

Crie o arquivo `.github/workflows/keep-alive.yml`:

```yaml
name: Keep Supabase Alive
on:
  schedule:
    - cron: '*/10 * * * *'  # A cada 10 minutos
  workflow_dispatch:

jobs:
  keep-alive:
    runs-on: ubuntu-latest
    steps:
      - name: Ping Supabase
        run: |
          curl -X GET \
            -H "apikey: ${{ secrets.SUPABASE_ANON_KEY }}" \
            -H "Authorization: Bearer ${{ secrets.SUPABASE_ANON_KEY }}" \
            "${{ secrets.SUPABASE_URL }}/rest/v1/"
```

**Opção 3: Usando Uptime Robot**

1. Acesse [uptimerobot.com](https://uptimerobot.com/)
2. Crie um monitor HTTP(s):
   - **URL**: `https://[seu-projeto].supabase.co/rest/v1/`
   - **Interval**: 5 minutos
   - **HTTP Headers**: `apikey: sua_chave_anonima`

**Opção 4: Script Local (Para Desenvolvimento)**

Crie o arquivo `scripts/keep-alive.js`:

```javascript
const https = require('https');

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY;

function pingSupabase() {
  const options = {
    hostname: SUPABASE_URL.replace('https://', ''),
    port: 443,
    path: '/rest/v1/',
    method: 'GET',
    headers: {
      'apikey': SUPABASE_KEY,
      'Authorization': `Bearer ${SUPABASE_KEY}`
    }
  };

  const req = https.request(options, (res) => {
    console.log(`✅ Supabase ping successful: ${res.statusCode} - ${new Date().toISOString()}`);
  });

  req.on('error', (error) => {
    console.error(`❌ Supabase ping failed: ${error.message} - ${new Date().toISOString()}`);
  });

  req.end();
}

// Executar a cada 10 minutos
setInterval(pingSupabase, 10 * 60 * 1000);
console.log('🚀 Keep-alive script iniciado - ping a cada 10 minutos');

// Ping inicial
pingSupabase();
```

Execute com: `node scripts/keep-alive.js`

### 3. Configuração do Google Gemini

1. Acesse o [Google AI Studio](https://ai.google.dev/)
2. Crie uma nova API Key
3. Configure as permissões necessárias
4. Adicione a chave no arquivo `.env`

### 4. Configuração de Desenvolvimento

```bash
# Configurar Metro para resolver módulos
npx expo install --fix

# Limpar cache se necessário
npx expo start --clear
```

---

## 🔧 Scripts Disponíveis

### Desenvolvimento

```bash
# Iniciar o servidor de desenvolvimento
npm start
# ou
expo start

# Iniciar com cache limpo
npm run start:clear
# ou
expo start --clear

# Executar no Android
npm run android
# ou
expo run:android

# Executar no iOS
npm run ios
# ou
expo run:ios

# Executar na web
npm run web
# ou
expo start --web
```

### Build e Deploy

```bash
# Build para Android (APK)
eas build --platform android --profile preview

# Build para iOS
eas build --platform ios --profile preview

# Build para produção
eas build --platform all --profile production

# Build local (desenvolvimento)
expo export
```

### Utilitários

```bash
# Verificar dependências
npm audit

# Atualizar Expo SDK
expo upgrade

# Instalar nova dependência
expo install nome-da-dependencia

# Limpar node_modules e reinstalar
npm run clean
npm install

# Executar keep-alive do Supabase
npm run keep-alive
```

---

## 📂 Estrutura do Projeto

```
CurriculoBot/
├── 📁 src/
│   ├── 📁 components/          # Componentes reutilizáveis
│   │   ├── ChatMessage.js      # Componente de mensagem do chat
│   │   ├── ChatOptions.js      # Opções do chatbot
│   │   ├── Dashboard.js        # Dashboard principal
│   │   ├── DrawerMenu.js       # Menu lateral
│   │   └── index.js           # Exportações dos componentes
│   │
│   ├── 📁 screens/            # Telas da aplicação
│   │   ├── HomeScreen.js       # Tela inicial
│   │   ├── ChatbotScreen.js    # Tela do chatbot
│   │   ├── LoginScreen.js      # Tela de login
│   │   ├── RegisterScreen.js   # Tela de registro
│   │   ├── MeusCurriculosScreen.js      # Lista de currículos
│   │   ├── CareerAnalysisScreen.js      # Análise de carreira
│   │   ├── CurriculumAnalysisScreen.js  # Análise de currículo
│   │   ├── InterviewPrepScreen.js       # Preparação para entrevista
│   │   ├── JobSearchScreen.js           # Busca de vagas
│   │   ├── DashboardScreen.js           # Dashboard
│   │   ├── SettingsScreen.js            # Configurações
│   │   ├── AISettingsScreen.js          # Configurações da IA
│   │   └── index.js           # Exportações das telas
│   │
│   ├── 📁 navigation/         # Configuração de navegação
│   │   ├── AppNavigator.js     # Navegador principal
│   │   └── RootNavigator.js    # Navegador raiz
│   │
│   ├── 📁 contexts/           # Context API
│   │   ├── AuthContext.js      # Contexto de autenticação
│   │   └── AIContext.js        # Contexto da IA
│   │
│   ├── 📁 services/           # Serviços externos
│   │   ├── supabaseClient.js   # Cliente Supabase
│   │   ├── geminiService.js    # Serviço Google Gemini
│   │   ├── jobService.js       # Serviço de vagas
│   │   └── cronService.js      # Keep-alive Supabase
│   │
│   ├── 📁 utils/              # Utilitários
│   │   ├── database.js         # Operações de banco
│   │   └── index.js           # Funções utilitárias
│   │
│   ├── 📁 styles/             # Estilos globais
│   │   └── globalStyles.js     # Estilos compartilhados
│   │
│   └── 📁 constants/          # Constantes
│       ├── Colors.js           # Paleta de cores
│       ├── CurriculumData.js   # Estrutura de dados do currículo
│       └── index.js           # Exportações das constantes
│
├── 📁 database/               # Scripts de banco de dados
│   ├── supabase.sql           # Schema do banco
│   └── migrations/            # Migrações do banco
│
├── 📁 scripts/                # Scripts de automação
│   ├── keep-alive.js          # Keep-alive Supabase
│   └── deploy.sh              # Script de deploy
│
├── 📁 assets/                 # Assets estáticos
│   ├── icon.png               # Ícone do app
│   ├── splash.png             # Splash screen
│   ├── favicon.png            # Favicon
│   └── 📁 screenshots/        # Screenshots do aplicativo
│       ├── home.png
│       ├── login.png
│       ├── chatbot-curriculo0.png
│       ├── chatbot-curriculo1.png
│       ├── analise-curriculo.png
│       ├── analise-carreira.png
│       ├── buscar-vagas.png
│       ├── meus-curriculos.png
│       ├── entrevista.png
│       ├── dashboard.png
│       ├── configuracoes.png
│       ├── configuracoes-ia.png
│       ├── registro.png
│       └── sobre.png
│
├── 📁 .github/                # GitHub Actions
│   └── 📁 workflows/          # Workflows CI/CD
│       ├── keep-alive.yml     # Keep-alive Supabase
│       └── deploy.yml         # Deploy automático
│
├── 📁 android/                # Configurações Android
├── 📁 ios/                    # Configurações iOS
├── 📁 docs/                   # Documentação
│   └── 📁 guides/             # Guias de uso
│
├── App.js                     # Componente raiz
├── app.json                   # Configuração do Expo
├── package.json               # Dependências e scripts
├── babel.config.js            # Configuração Babel
├── metro.config.js            # Configuração Metro
├── eas.json                   # Configuração EAS Build
├── .env.example               # Exemplo de variáveis de ambiente
└── README.md                  # Este arquivo
```

---

## 🤖 Integração com IA

### Google Gemini AI

O CurriculoBot utiliza o Google Gemini AI para:

#### Funcionalidades Principais
- **Conversação Natural**: Chat fluído para criação de currículos
- **Análise de Conteúdo**: Avaliação da qualidade do currículo
- **Geração de Insights**: Sugestões personalizadas de melhoria
- **Busca de Vagas**: Matching inteligente com oportunidades
- **Simulação de Entrevistas**: Perguntas contextualizadas

#### Configurações Avançadas
```javascript
// Exemplo de configuração da IA
const aiConfig = {
  temperature: 0.7,        // Criatividade (0.1 - 1.0)
  maxTokens: 2048,         // Tamanho máximo da resposta
  topK: 40,                // Diversidade de vocabulário
  topP: 0.95,              // Núcleo de probabilidade
  safetySettings: [        // Configurações de segurança
    {
      category: "HARM_CATEGORY_HARASSMENT",
      threshold: "BLOCK_MEDIUM_AND_ABOVE"
    }
  ]
}
```

#### Prompts Especializados
- **Criação de Currículo**: Prompts estruturados para coleta de dados
- **Análise de Carreira**: Templates para avaliação profissional
- **Busca de Vagas**: Algoritmos de matching por competências
- **Preparação de Entrevistas**: Geração de perguntas por área

---

## 💾 Banco de Dados

### Supabase PostgreSQL

O projeto utiliza Supabase como Backend-as-a-Service, oferecendo:

#### Estrutura Principal
```sql
-- Tabelas Principais
users                    -- Usuários do sistema
curriculos              -- Currículos criados
analises_carreira       -- Análises de carreira
perguntas_entrevista    -- Sessões de entrevista
pesquisas_vagas         -- Buscas por vagas
logs_atividades         -- Logs do sistema
configuracoes_usuario   -- Configurações personalizadas
estado_chatbot          -- Estado das conversas
```

#### Recursos Avançados
- **Row Level Security (RLS)**: Isolamento de dados por usuário
- **Triggers**: Atualizações automáticas de timestamps
- **Views**: Consultas otimizadas para relatórios
- **Functions**: Lógica de negócio no banco de dados
- **Real-time**: Atualizações em tempo real (futuro)

#### Políticas de Segurança
```sql
-- Exemplo de política RLS
CREATE POLICY "Users can view own data" 
ON users FOR SELECT 
USING (auth.uid() = id);

CREATE POLICY "Users can manage own curriculos" 
ON curriculos FOR ALL 
USING (auth.uid() = user_id);
```

#### Manutenção de Contas Gratuitas
```sql
-- Function para health check
CREATE OR REPLACE FUNCTION public.health_check()
RETURNS json AS $$
BEGIN
  RETURN json_build_object(
    'status', 'ok',
    'timestamp', now(),
    'database', 'active'
  );
END;
$$ LANGUAGE plpgsql;

-- Endpoint para o cron job
-- GET /rest/v1/rpc/health_check
```

---

## 🎨 Interface e Design

### Design System

#### Paleta de Cores
```javascript
const Colors = {
  primary: '#00BCD4',      // Azul principal
  secondary: '#3F51B5',    // Azul secundário
  success: '#4CAF50',      // Verde sucesso
  warning: '#FFC107',      // Amarelo aviso
  danger: '#F44336',       // Vermelho erro
  dark: '#263238',         // Texto escuro
  light: '#ECEFF1',        // Fundo claro
  white: '#FFFFFF',        // Branco
  lightText: '#757575'     // Texto claro
}
```

#### Componentes Principais
- **ChatMessage**: Balões de conversa estilizados
- **Dashboard**: Cards informativos com métricas
- **JobCard**: Cards de vagas com informações detalhadas
- **AnalysisCard**: Visualização de análises e relatórios

#### Animações
- **React Native Reanimated**: Transições suaves
- **Gesture Handler**: Interações gestuais
- **Loading States**: Indicadores de carregamento
- **Micro-interactions**: Feedback visual nas ações

---

## 📚 Como Usar

### 1. Primeiro Acesso

1. **Instalação**: Baixe o app na App Store ou Google Play
2. **Cadastro**: Crie sua conta com email e senha
3. **Boas-vindas**: Conheça as funcionalidades principais

### 2. Criando seu Primeiro Currículo

1. **Acesse o Chatbot**: Toque em "Criar Currículo"
2. **Conversa Guiada**: Responda às perguntas da IA
3. **Informações Básicas**: Nome, contato, localização
4. **Experiências**: Histórico profissional detalhado
5. **Formação**: Educação e cursos relevantes
6. **Finalização**: Escolha template e formato

### 3. Analisando sua Carreira

1. **Análise Completa**: Acesse "Análise de Carreira"
2. **Seleção**: Escolha o currículo para análise
3. **Aguarde**: IA processará suas informações
4. **Relatório**: Receba insights detalhados
5. **Ações**: Implemente as sugestões recebidas

### 4. Buscando Vagas

1. **Busca Inteligente**: Acesse "Buscar Vagas"
2. **Perfil Base**: Selecione currículo de referência
3. **Matching**: IA encontrará vagas compatíveis
4. **Avaliação**: Veja score de compatibilidade
5. **Aplicação**: Candidate-se diretamente pelo link

### 5. Preparação para Entrevistas

1. **Simulação**: Acesse "Preparar Entrevista"
2. **Perguntas**: Responda questões da sua área
3. **Autoavaliação**: Pontue suas respostas (1-5)
4. **Análise**: Receba feedback detalhado
5. **Melhoria**: Pratique pontos identificados

---

## 🔐 Configurações de Segurança

### Autenticação e Autorização

#### Supabase Auth
- **JWT Tokens**: Autenticação segura com tokens
- **Row Level Security**: Isolamento de dados por usuário
- **Session Management**: Gerenciamento automático de sessões
- **Password Hashing**: Senhas criptografadas com bcrypt

#### Políticas de Segurança
```javascript
// Exemplo de middleware de autenticação
const requireAuth = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Token required' });
  }
  // Validação do token...
  next();
};
```

### Proteção de Dados

#### LGPD/GDPR Compliance
- **Consentimento**: Coleta transparente de dados
- **Minimização**: Apenas dados necessários
- **Portabilidade**: Exportação de dados do usuário
- **Direito ao Esquecimento**: Exclusão completa de dados

#### Criptografia
- **Dados Sensíveis**: Criptografia AES-256
- **Comunicação**: HTTPS/TLS 1.3
- **Tokens**: JWT com assinatura RSA
- **Backup**: Criptografia at-rest

---

## 🧪 Testes

### Configuração de Testes

```bash
# Instalar dependências de teste
npm install --save-dev jest @testing-library/react-native

# Executar testes
npm test

# Executar com coverage
npm run test:coverage

# Executar em modo watch
npm run test:watch
```

### Tipos de Teste

#### Testes Unitários
```javascript
// Exemplo de teste unitário
import { render, fireEvent } from '@testing-library/react-native';
import ChatMessage from '../src/components/ChatMessage';

describe('ChatMessage', () => {
  it('should render user message correctly', () => {
    const { getByText } = render(
      <ChatMessage message="Hello" isUser={true} />
    );
    expect(getByText('Hello')).toBeTruthy();
  });
});
```

#### Testes de Integração
- **API Services**: Testes das chamadas para Supabase e Gemini
- **Navigation**: Fluxos de navegação entre telas
- **State Management**: Context API e gerenciamento de estado

#### Testes E2E
- **Detox**: Testes end-to-end para React Native
- **Fluxos Críticos**: Criação de currículo, login, análises

### Métricas de Qualidade
- **Cobertura**: Mínimo de 80% de cobertura de código
- **Lint**: ESLint com regras do Airbnb
- **Type Safety**: PropTypes para validação

---

## 📈 Performance

### Otimizações Implementadas

#### React Native
- **FlatList**: Renderização eficiente de listas
- **Image Optimization**: Lazy loading de imagens
- **Bundle Splitting**: Separação de código por funcionalidade
- **Memory Management**: Limpeza de listeners e timers

#### Supabase
- **Connection Pooling**: Pool de conexões otimizado
- **Query Optimization**: Índices e consultas eficientes
- **Caching**: Cache de consultas frequentes
- **Pagination**: Paginação de resultados grandes

#### Gemini AI
- **Request Batching**: Agrupamento de requisições
- **Response Caching**: Cache de respostas similares
- **Timeout Management**: Gerenciamento de timeouts
- **Retry Logic**: Lógica de retry para falhas

### Monitoramento

```javascript
// Exemplo de monitoramento de performance
import { Performance } from 'react-native-performance';

const trackScreenLoad = (screenName) => {
  Performance.mark(`${screenName}-start`);
  // ... código da tela
  Performance.mark(`${screenName}-end`);
  Performance.measure(screenName, `${screenName}-start`, `${screenName}-end`);
};
```

---

## 🚀 Deploy

### Configuração EAS Build

```json
{
  "cli": {
    "version": ">= 0.60.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  }
}
```

### Processo de Deploy

#### Android
```bash
# Build de desenvolvimento
eas build --platform android --profile development

# Build de preview
eas build --platform android --profile preview

# Build de produção
eas build --platform android --profile production

# Submeter para Play Store
eas submit --platform android
```

#### iOS
```bash
# Build de desenvolvimento
eas build --platform ios --profile development

# Build de preview
eas build --platform ios --profile preview

# Build de produção
eas build --platform ios --profile production

# Submeter para App Store
eas submit --platform ios
```

### CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy to Stores
on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm test
      - run: eas build --platform all --non-interactive
```

---

## 🤝 Contribuindo

### Como Contribuir

1. **Fork** o projeto
2. **Clone** seu fork localmente
3. **Crie** uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
4. **Commit** suas mudanças (`git commit -m 'Add some AmazingFeature'`)
5. **Push** para a branch (`git push origin feature/AmazingFeature`)
6. **Abra** um Pull Request

### Padrões de Código

#### Estrutura de Commits
```
tipo(escopo): descrição

[corpo do commit]

[rodapé]
```

Tipos válidos:
- `feat`: Nova funcionalidade
- `fix`: Correção de bug
- `docs`: Documentação
- `style`: Formatação
- `refactor`: Refatoração
- `test`: Testes
- `chore`: Manutenção

#### Code Review
- **Funcionalidade**: A feature funciona conforme esperado?
- **Performance**: Impacto na performance da aplicação?
- **Segurança**: Vulnerabilidades ou exposição de dados?
- **Testes**: Cobertura adequada de testes?
- **Documentação**: Documentação atualizada?

### Ambiente de Desenvolvimento

```bash
# Configurar hooks de pre-commit
npm install --save-dev husky lint-staged

# Configurar linting
npm install --save-dev eslint @react-native-community/eslint-config

# Configurar formatação
npm install --save-dev prettier
```

---

## 📄 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

```
MIT License

Copyright (c) 2024 CurriculoBot

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 👥 Equipe

<div align="center">

### Desenvolvedor Principal
**Estevam Souza**  
*Full Stack Developer & AI Specialist*  
[![GitHub](https://img.shields.io/badge/GitHub-estevam5s-black.svg)](https://github.com/estevam5s)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-estevam--souza-blue.svg)](https://www.linkedin.com/in/estevam-souza/)

</div>

---

## 📞 Suporte e Contato

### Precisa de Ajuda?

- 📧 **Email**: contato@estevamsouza.com.br
- 💬 **Discord**: [Servidor LTD](https://discord.gg/YF7bJQQu)
- 📱 **WhatsApp**: +55 (48) 98833-8777
- 🐛 **Issues**: [GitHub Issues](https://github.com/LTD-2025-1-Cyber-Security-Project/CurriculoBot/issues)

### Links Úteis

- 🌐 **GitHub Profile**: [estevam5s](https://github.com/estevam5s)
- 💼 **LinkedIn**: [Estevam Souza](https://www.linkedin.com/in/estevam-souza/)
- 📚 **Documentação**: Em desenvolvimento
- 🎮 **Discord Community**: [LTD Server](https://discord.gg/YF7bJQQu)

---

<div align="center">

**Transforme sua carreira com inteligência artificial!** 🚀

[⬆ Voltar ao topo](#-curriculobot)

---

*Feito com ❤️ por [Estevam Souza](https://github.com/estevam5s)*

</div>
