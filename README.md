<!-- Voltar para o topo -->

<a id="readme-top"></a>

<!-- Shields do Projeto -->

<div align="center">

![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black) &nbsp;&nbsp;
![TypeScript](https://img.shields.io/badge/TypeScript-5.8%2B-blue?style=for-the-badge&logo=typescript) &nbsp;&nbsp;
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white) &nbsp;&nbsp;
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white) &nbsp;&nbsp;
![MUI](https://img.shields.io/badge/MUI-007FFF?style=for-the-badge&logo=mui&logoColor=white)
&nbsp;&nbsp;
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white) &nbsp;&nbsp;
![WhatsApp](https://img.shields.io/badge/WhatsApp-Web.js-25D366?style=for-the-badge&logo=whatsapp) &nbsp;&nbsp;
![Status](https://img.shields.io/badge/Status-Em%20Desenvolvimento-orange?style=for-the-badge)
&nbsp;&nbsp;

</div>

<!-- Logo e título -->

<br />
<div align="center">
  <a href="https://github.com/Fabrica-de-Tecnologias-Turing/chatbot-frontend.git">
    <img src="documents\images\iconUni.ico" alt="Logo" width="300" height="300">
  </a>

  <h3 align="center">Chatbot UniEvangélica</h3>

  <p align="center">
    Sistema de atendimento automatizado com FAQ interativo e gestão de tickets para estudantes da Universidade Evangélica de Goiás.
    <br />
    <a href="#sobre-o-projeto"><strong>Explorar a documentação »</strong></a>
    <br />
    <br />
    <a href="#uso">Exemplos de uso</a>

</div>

<!-- Sumário -->
<details>
  <summary>Sumário</summary>
  <ol>
    <li>
      <a href="#sobre-o-projeto">Sobre o Projeto</a>
      <ul>
        <li><a href="#tecnologias-usadas">Tecnologias usadas</a></li>
        <li><a href="#funcionalidades">Funcionalidades</a></li>
      </ul>
    </li>
    <li>
      <a href="#começando">Começando</a>
      <ul>
        <li><a href="#pré-requisitos">Pré-requisitos</a></li>
        <li><a href="#instalação">Instalação</a></li>
      </ul>
    </li>
    <li><a href="#uso">Uso</a></li>
    <li><a href="#arquitetura">Arquitetura</a></li>
    <li><a href="#dashboard">Dashboard</a></li>
    <li><a href="#roteiro">Roteiro</a></li>
    <li><a href="#contribuição">Contribuição</a></li>
    <li><a href="#licença">Licença</a></li>
    <li><a href="#contato">Contato</a></li>
    <li><a href="#agradecimentos">Agradecimentos</a></li>
  </ol>
</details>

<!-- Conteúdo geral -->

## Sobre o Projeto

<br/>
<p align="center">
  <img src="documents/images/home.jpg" alt="Screenshot do Chatbot" width="600">
</p>
<br/>

O **Chatbot UniEvangélica** é um sistema inteligente desenvolvido para otimizar o atendimento aos estudantes da Universidade Evangélica de Goiás. O projeto combina um chatbot interativo para FAQs com um sistema completo de gestão de tickets via WhatsApp e dashboard administrativo.

- **Atendimento 24/7**: Respostas automáticas para dúvidas frequentes dos estudantes
- **Sistema de Tickets**: Integração com WhatsApp para casos complexos que necessitam atenção humana
- **Gestão Centralizada**: Dashboard completo para professores e administradores
- **Experiência Simplificada**: Interface numerada intuitiva para fácil navegação

### Tecnologias usadas

**Frontend**

- **React** (19+) — Biblioteca principal da interface
- **React Router DOM** (7.9+) — Roteamento de páginas
- **TypeScript** (5.8+) — Linguagem principal
- **Vite (Rolldown)** (7.1+) — Bundler e ambiente de desenvolvimento
- **Zustand** (5.0+) — Gerenciamento de estado
- **Axios** (1.12+) — Requisições HTTP
- **Socket.io Client** (4.8+) — Comunicação em tempo real
- **SweetAlert2** (11.23+) — Modais e alertas
- **React-to-Print** (3.2+) — Impressão de componentes
- **Cleave.js / React-IMask / React-Input-Mask** — Máscaras de input

### UI & Estilização

- **MUI (Material UI)** (7.3+) — Componentes visuais
- **Emotion** — CSS-in-JS para o MUI
- **TailwindCSS** (4.1+) — Estilização utilitária
- **Autoprefixer** — Compatibilidade de CSS
- **PostCSS** — Processamento CSS

### Ferramentas de Desenvolvimento

- **ESLint** — Padronização de código
- **Prettier** (VS Code) — Formatação automática
- **Prettier** (VS Code) — Formatação automática
- **Jest** — Testes unitários
- **typescript-eslint** — Integração TS + ESLint
- **@vitejs/plugin-react** — Suporte otimizado para React
- **Prisma** — (usado no backend)
- **JSDOM** — Ambiente de testes para React
- **Globals** — Tipos globais para ambiente

### Funcionalidades

#### Dashboard Interativo

- Cards dinâmicos de perguntas dos alunos em tempo real
- Painel detalhado do aluno selecionado, exibindo informações completas
- Envio e recebimento de mensagens diretamente pelo card
- Histórico para armazenar os atendimentos finalizados
- Impressão de conversas utilizando React-to-Print
- Integração com socket.io para atualização instantânea

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

## Começando

Este guia explica como configurar e executar o projeto localmente.

### Pré-requisitos

- **Node.js** 22.12+ — Necessário para rodar o ambiente React/Vite
- **npm** 9+ ou **yarn** — Para instalar as dependências do package.json
- **Backend em execução** — O front depende da API e do Socket.io

### Instalação

**1. Clone o repositório:**

```bash
git clone https://github.com/Fabrica-de-Tecnologias-Turing/chatbot-frontend.git
cd chatbot-frontend
```

**2. Instale as dependências:**

```bash
npm install
```

**3. Copie o arquivo de exemplo para criar seu próprio .env**

```bash
cp .env.example .env
```

**4. Inicie os servidores:**

- **Desenvolvimento:**

```bash
# Dashboard: backend & frontend (API)
npm run dev
```

- **Produção:**

```bash
# Build primeiro
npm run build
```

**5. Execute os testes:**

```bash
# Executar todos os testes
npm test
```

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

## Uso

### Fluxo do Chatbot

💻 Fluxo das mensagens no dashboard da coordenadora
(para perguntas que não foram resolvidas automaticamente pelo ChatBot)

1️⃣ Pergunta do aluno chega em pendentes

2️⃣ Quando a coordenadora responde pela primeira vez, é iniciado um atendimento e o card é movido para Perguntas em Atendimento.

3️⃣ Em Perguntas em Atendimento, acontece a troca de mensagens entre a coordenadora e o aluno.

4️⃣ Quando o assunto é encerrado, a coordenadora pode finalizar o atendimento.

5️⃣ Após a finalização, o atendimento é enviado para a seção de Histórico.

6️⃣ No Histórico, ficam armazenados o último atendimento e todos os atendimentos anteriores daquele mesmo aluno, tudo isso em único card, exclusivo do aluno.

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

### Componentes Principais

- **Interface do Dashboard** (`src/pages/`): Telas principais do sistema (Pendentes, Em Atendimento e Histórico)

- **Componentes de UI** (`src/components/`): Cards, modais, inputs, listas e elementos reutilizáveis

- **Serviços de API** (`src/services/api.ts`): Comunicação com o backend via Axios

- **Real-time Service** (`src/services/socket.ts`): Conexão com Socket.io para atualizações instantâneas

- **Sistema de Impressão** (`src/utils/print/`): Lógica de impressão usando React-to-Print

- **Rotas do Sistema** (`src/router/`): Navegação entre telas com React Router DOM

- **Estilos e Layouts** (`src/styles/`): TailwindCSS + MUI para interface responsiva e moderna

- **Máscaras de Input** (`src/utils/masks/`): Máscaras de telefone, CPF e outros formatos

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

## Dashboard

<p align="center">
  <img src="documents/images/cadastro.jpg" alt="Dashboard Principal" width="600">
  <br/>
  <em>Visão geral do dashboard administrativo</em>
</p>

### Funcionalidades por Perfil

#### Usuários do Dashboard

- Visualizam os tickets que foram atribuídos a eles
- Respondem diretamente aos estudantes pelo dashboard
- Marcam tickets como resolvidos quando o atendimento é concluído
- Acessam todo o histórico de atendimentos anteriores

#### Métricas Disponíveis (voltado para o backend)

- Tickets por status (aberto, em andamento, resolvido)
- Taxa de resolução por professor
- Categorias de dúvidas mais frequentes
- Picos de atendimento por horário/dia

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

## Contribuição

Este projeto é de uso exclusivo da UniEVANGÉLICA e mantido em repositório privado.
As contribuições são restritas à equipe de desenvolvimento autorizada. Siga o documento de **Contributing** para seguir os padrões de contribuição.

### Como Contribuir

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feat/nova-feature`)
3. Commit suas mudanças (`git commit -m 'feat: adiciona nova feature incrível'`)
4. Push para a branch (`git push origin feat/nova-feature`)
5. Abra um Pull Request

Utilizamos [Conventional Commits](https://www.conventionalcommits.org/):

### Diretrizes de Commit

- `feat:` nova funcionalidade
- `fix:` correção de bug
- `docs:` mudanças na documentação
- `style:` formatação, ponto e vírgula, etc
- `refactor:` refatoração de código
- `test:` adição de testes
- `chore:` tarefas de build, configurações, etc

<p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

### Equipe de Desenvolvimento (Frontend)

- **[Arthur Gabriel Peruchi Trindade]** - Desenvolvedor Frontend e Product Designer (PD)

  - Email: arthurgptrindade@gmail.com
  - LinkedIn: [seu-linkedin](https://www.linkedin.com/in/arthurperuchi/)

- **[Thiago Gabriel Marques Rodrigues]** - Desenvolvedor Frontend e Product Designer (PD)

  - Email: thiagogab.20@gmail.com
  - LinkedIn: [seu-linkedin](https://www.linkedin.com/in/thiagogabriel10/)

  <p align="right">(<a href="#readme-top">voltar ao topo</a>)</p>

## Agradecimentos

Agradecimentos especiais às seguintes pessoas e recursos que tornaram este projeto possível:

- **Universidade Evangélica de Goiás** - Por fornecer a oportunidade e recursos
- **Professores do Curso de Engenharia de Software** - Pela orientação e suporte
- **Comunidade de estudantes** - Por feedback e testes do sistema

---

<div align="center">
  <br/>
  <strong>Desenvolvido para a comunidade acadêmica da UniEvangélica</strong>
  <br/>
  <em>Universidade Evangélica de Goiás - 2025</em>
</div>
