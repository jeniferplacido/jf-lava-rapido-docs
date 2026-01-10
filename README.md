# JF Lava Rápido - Documentação

📚 Documentação técnica completa do sistema **JF Lava Rápido** - plataforma de gestão de atendimento e controle de pessoal para empresas de lava-rápido.

## 🚀 O Projeto

O **JF Lava Rápido** é um sistema integrado que permite:

- ✨ Gestão de atendimentos e agendamentos
- 👥 Controle de presença e ponto de funcionários
- 💰 Administração de adiantamentos (vales)
- 📊 Relatórios e análises de performance
- 📱 Acesso via web e mobile
- ⚡ Performance otimizada com SLA de resposta < 500ms

## 📖 Documentação

Esta documentação é hospedada com [Docusaurus 3](https://docusaurus.io/) e contém:

### 1. **Visão Geral**
   - [Introdução](jf_doc/docs/01-visao-geral/introducao.md) - Overview do projeto
   - [Objetivos](jf_doc/docs/01-visao-geral/objetivos.md) - Metas e KPIs
   - [Stakeholders](jf_doc/docs/01-visao-geral/stakeholders.md) - Partes interessadas
   - [Glossário](jf_doc/docs/01-visao-geral/glossario.md) - Termos técnicos

### 2. **Requisitos**
   - [Requisitos Funcionais](jf_doc/docs/02-requisitos/funcionais.md) - Funcionalidades do sistema
   - [Requisitos Não-Funcionais](jf_doc/docs/02-requisitos/nao-funcionais.md) - Performance, segurança, etc
   - [Regras de Negócio](jf_doc/docs/02-requisitos/regras-negocio.md) - Lógica de domínio

### 3. **Casos de Uso**
   - [UC001 - Novo Atendimento](jf_doc/docs/03-casos-de-uso/uc001-novo-atendimento.md)
   - [UC002 - Finalizar Atendimento](jf_doc/docs/03-casos-de-uso/uc002-finalizar-atendimento.md)
   - [UC003 - Marcar Presença](jf_doc/docs/03-casos-de-uso/uc003-marcar-presenca.md)
   - [UC004 - Registrar Vale](jf_doc/docs/03-casos-de-uso/uc004-registrar-vale.md)
   - [UC005 - Fechar Semana](jf_doc/docs/03-casos-de-uso/uc005-fechar-semana.md)
   - [UC006 - Buscar Histórico](jf_doc/docs/03-casos-de-uso/uc006-buscar-historico.md)
   - [UC007 - Minha Semana](jf_doc/docs/03-casos-de-uso/uc007-minha-semana.md)
   - [UC008 - Relatório](jf_doc/docs/03-casos-de-uso/uc008-relatorio.md)

### 4. **Arquitetura**
   - [Visão Geral](jf_doc/docs/04-arquitetura/visao-geral.md) - Componentes principais
   - [Backend](jf_doc/docs/04-arquitetura/backend.md) - APIs e lógica de negócio
   - [Frontend](jf_doc/docs/04-arquitetura/frontend.md) - Interface web
   - [Mobile](jf_doc/docs/04-arquitetura/mobile.md) - App mobile
   - [Infraestrutura](jf_doc/docs/04-arquitetura/infraestrutura.md) - Deploy e operações

### 5. **Banco de Dados**
   - [Schema](jf_doc/docs/05-banco-dados/schema.md) - Tabelas e estrutura
   - [Modelo ER](jf_doc/docs/05-banco-dados/modelo-er.md) - Diagrama entidade-relacionamento
   - [Migrations](jf_doc/docs/05-banco-dados/migrations.md) - Histórico de alterações
   - [RLS Policies](jf_doc/docs/05-banco-dados/rls-policies.md) - Segurança em nível de linha

## 🏃 Início Rápido

### Pré-requisitos
- Node.js >= 20.0
- npm ou yarn

### Instalação

```bash
# Clonar repositório
git clone https://github.com/jeniferplacido/jf-lava-rapido-docs.git
cd jf-lava-rapido-docs

# Instalar dependências
npm install
cd jf_doc
npm install
```

### Executar localmente

```bash
cd jf_doc
npm start
```

A documentação estará disponível em: **http://localhost:3000**

### Build para produção

```bash
cd jf_doc
npm run build
```

## 📦 Release Automático

Este repositório utiliza **Semantic Release** para versionamento automático.

### Convenção de Commits

Use a convenção convencional para seus commits:

```bash
# Nova feature (bump minor version)
git commit -m "feat: descrição da nova funcionalidade"

# Bug fix (bump patch version)
git commit -m "fix: descrição da correção"

# Breaking change (bump major version)
git commit -m "feat!: descrição com breaking change"

# BREAKING CHANGE: explicação detalhada
```

### Fluxo de Release

1. Crie uma branch feature: `git checkout -b feature/sua-feature`
2. Faça commits seguindo a convenção semântica
3. Abra um Pull Request para `main`
4. Após merge, GitHub Actions dispara automaticamente:
   - Analisa commits
   - Calcula próxima versão
   - Gera CHANGELOG.md
   - Cria release no GitHub com tag

**Acesse os releases:** https://github.com/jeniferplacido/jf-lava-rapido-docs/releases

## 🔧 Tecnologias Utilizadas

### Documentação
- **Docusaurus 3.9.2** - Framework para documentação
- **React 19** - Componentes interativos
- **MDX** - Markdown com JSX

### CI/CD
- **GitHub Actions** - Automação de releases
- **Semantic Release** - Versionamento semântico
- **Git Workflows** - Automação com commits

## 📋 Estrutura do Projeto

```
jf-lava-rapido-docs/
├── .github/
│   └── workflows/
│       └── release.yml          # Workflow para releases automáticos
├── jf_doc/                      # Projeto Docusaurus
│   ├── docs/                    # Arquivos de documentação (markdown)
│   ├── src/                     # Componentes React customizados
│   ├── static/                  # Arquivos estáticos
│   ├── docusaurus.config.js     # Configuração do Docusaurus
│   ├── package.json
│   └── sidebars.js              # Estrutura da navegação
├── .releaserc                   # Configuração do Semantic Release
├── package.json                 # Dependências do projeto
└── README.md                    # Este arquivo
```

## 🤝 Contribuindo

1. **Fork** o repositório
2. **Clone** seu fork: `git clone https://github.com/SEU_USUARIO/jf-lava-rapido-docs.git`
3. **Crie uma branch**: `git checkout -b feature/sua-feature`
4. **Faça commits** com mensagens semânticas
5. **Push** para sua branch: `git push origin feature/sua-feature`
6. **Abra um Pull Request**

### Diretrizes

- Use convenção de commits semântica
- Atualize documentação relacionada
- Inclua exemplos quando apropriado
- Verifique se o build local funciona: `npm run build`

## 📝 Padrões de Documentação

### Estrutura de arquivo markdown

```markdown
---
sidebar_position: 1
last_update:
  date: 2026-01-10
  author: Seu Nome
---

# Título da Seção

## Descrição
Descrição clara e objetiva.

## Conteúdo
...
```

### Convenções

- Use **headings hierárquicos** (h2 para seções principais, h3 para subsections)
- Inclua **exemplos** práticos quando possível
- Use **tabelas** para comparações
- Mantenha **linhas com no máximo 80 caracteres**
- Use **listas numeradas** para processos, **bullet points** para itens

## 🐛 Problemas Conhecidos

- **MDX com `<` antes de números**: Use `menor que`, `menos de` em textos (não em código)
- **CSS import**: Use `styles.module.css` não `index.module.css`
- **TypeScript em arquivos .js**: Remova anotações de tipo

## 📞 Suporte

- **Issues**: https://github.com/jeniferplacido/jf-lava-rapido-docs/issues
- **Discussões**: https://github.com/jeniferplacido/jf-lava-rapido-docs/discussions

## 📄 Licença

Este projeto está sob licença [especificar licença].

## ✨ Autores

- **Jenifer Placido** - Autora principal
- Contribuidores: [Liste aqui]

---

**Última atualização**: 10 de janeiro de 2026

**Versão**: [Ver releases](https://github.com/jeniferplacido/jf-lava-rapido-docs/releases)
