---
sidebar_position: 1
slug: /
---

# JF Lava-Rápido - Sistema de Gestão

Bem-vindo à documentação técnica completa do **JF Lava-Rápido**, sistema de gestão para lava-rápidos e estética automotiva.

---

## 🚗 Sobre o Projeto

O **JF Lava-Rápido** é um sistema completo de gestão desenvolvido para otimizar operações de lava-rápidos, incluindo:

- ✅ Controle de atendimentos e serviços
- ✅ Gestão de funcionários e folha de pagamento semanal
- ✅ Sistema de vales e controle financeiro
- ✅ Cadastro de clientes e histórico por placa
- ✅ Geração automática de recibos em PDF
- ✅ Gestão de mensalistas (estacionamento)
- ✅ Relatórios financeiros e operacionais
- ✅ App mobile para funcionários

---

## 🏗️ Arquitetura

O sistema é dividido em 3 camadas principais:
```mermaid
graph LR
    A[Frontend Web<br/>React + Vite] --> D[Backend API<br/>Node.js + Express]
    B[Mobile App<br/>React Native] --> D
    D --> E[(Supabase<br/>PostgreSQL)]
```

### Stack Tecnológico

| Camada | Tecnologia | Versão |
|--------|-----------|--------|
| **Backend** | Node.js + Express + TypeScript | 20.x / 4.x / 5.x |
| **Frontend** | React + Vite + TypeScript | 18.x / 5.x |
| **Mobile** | React Native + Expo | 0.73+ / SDK 50+ |
| **Database** | PostgreSQL (Supabase) | 15.x |
| **Deploy** | Vercel (Backend + Frontend) | - |
| **Storage** | Supabase Storage | - |

---

## 📚 Estrutura da Documentação

### 01. Visão Geral
Contexto do projeto, objetivos, stakeholders e glossário.

### 02. Requisitos
Requisitos funcionais, não-funcionais e regras de negócio detalhadas.

### 03. Casos de Uso
9 casos de uso completos com fluxos, diagramas e cenários de teste:
- UC001: Novo Atendimento
- UC002: Finalizar Atendimento
- UC003: Marcar Presença
- UC004: Registrar Vale
- UC005: Fechar Folha Semanal
- UC006: Buscar Histórico Cliente
- UC007: Ver Minha Semana (Funcionário)
- UC008: Gerar Relatório Financeiro
- UC009: Gerar Recibo PDF (novo)

### 04. Arquitetura
Detalhamento completo da arquitetura do sistema:
- Visão geral e stack
- Backend (Clean Architecture)
- Frontend (React)
- Mobile (React Native)
- Infraestrutura e deploy

### 05. Banco de Dados
Modelo de dados completo:
- Diagrama ER
- Schema SQL com todas as tabelas
- RLS Policies (Row Level Security)
- Migrations versionadas

### 06. API (em desenvolvimento)
Documentação da API REST:
- Autenticação
- Endpoints por módulo
- Exemplos de request/response

### 07. Interfaces (planejado)
Design system, wireframes e componentes.

### 08. Segurança (planejado)
JWT, RLS, LGPD compliance e boas práticas.

### 09. Testes (planejado)
Estratégia de testes unitários, integração e E2E.

### 10. Deployment (planejado)
CI/CD, ambientes e procedures de deploy.

---

## 🚀 Quick Start

### Pré-requisitos

- Node.js 20.x ou superior
- PostgreSQL (ou conta Supabase)
- Git

### Backend
```bash
# Clonar repositório
git clone https://github.com/seu-usuario/jf-lavarapido.git
cd jf-lavarapido/backend

# Instalar dependências
npm install

# Configurar environment
cp .env.example .env
# Editar .env com suas credenciais

# Rodar migrations
npm run migrate

# Iniciar servidor
npm run dev
```

Acesse: http://localhost:3000

### Frontend
```bash
cd ../frontend

# Instalar dependências
npm install

# Configurar environment
cp .env.example .env

# Iniciar aplicação
npm run dev
```

Acesse: http://localhost:5173

### Mobile
```bash
cd ../mobile

# Instalar dependências
npm install

# Iniciar Expo
npx expo start
```

Escaneie o QR Code com Expo Go (iOS/Android)

---

## 📊 Modelo de Dados Simplificado
```mermaid
erDiagram
    FUNCIONARIOS ||--o{ ATENDIMENTOS : cria
    FUNCIONARIOS ||--o{ PRESENCAS : tem
    FUNCIONARIOS ||--o{ VALES : solicita
    CLIENTES ||--o{ ATENDIMENTOS : possui
    ATENDIMENTOS ||--|{ ATENDIMENTO_SERVICOS : contem
    SERVICOS ||--o{ ATENDIMENTO_SERVICOS : usado
    
    FUNCIONARIOS {
        uuid id PK
        varchar nome
        decimal valor_diaria
        enum status
    }
    
    ATENDIMENTOS {
        uuid id PK
        uuid funcionario_id FK
        varchar placa
        enum status
        decimal valor_total
    }
```

---

## 💡 Características Principais

### 1. **Controle Semanal Completo**
Sistema de folha de pagamento semanal (segunda a domingo) com:
- Marcação de presença diária
- Registro de vales (adiantamentos)
- Cálculo automático: dias × diária - vales = líquido
- Fechamento semanal com transação atômica

### 2. **Gestão de Atendimentos**
- Registro com foto antes/depois
- Múltiplos serviços por atendimento
- Histórico completo por placa do veículo
- Geração automática de recibo em PDF

### 3. **Segurança (RLS)**
Row Level Security no PostgreSQL:
- Admin: acesso total
- Funcionário: acesso apenas aos próprios dados
- Proteção mesmo se API for bypassada

### 4. **LGPD Compliance**
- Direito ao esquecimento (anonimização)
- Audit log de todas operações
- Dados financeiros preservados (5 anos)

### 5. **Mensalistas**
Sistema completo para clientes de estacionamento mensal:
- Cadastro de planos mensais
- Registro de pagamentos
- Geração automática de recibos
- Controle de vencimentos

---

## 🎯 Roadmap

### ✅ Fase 1 - MVP (Janeiro 2025)
- [x] Documentação completa
- [x] Backend API (Clean Architecture)
- [ ] Frontend Web (painel admin)
- [ ] App Mobile (funcionários)
- [ ] Deploy em produção

### 📋 Fase 2 - Otimizações (Q2 2025)
- [ ] Testes automatizados (>70% cobertura)
- [ ] CI/CD completo
- [ ] Monitoramento avançado
- [ ] Performance tuning

### 🚀 Fase 3 - SaaS (Q3-Q4 2025)
- [ ] Multi-tenancy
- [ ] Billing integrado (Stripe)
- [ ] White-label
- [ ] Dashboard avançado

---

## 👥 Equipe

**Proprietários:**
- Jenifer Carvalho - Fullstack Developer & Product Owner
- Filipe - Operações & Business

**Tecnologias:**
- Backend: Jenifer
- Frontend: Jenifer
- Mobile: Jenifer
- Documentação: Jenifer + Claude AI

---

## 📞 Contato e Suporte

**Empresa:** JF Lava-Rápido e Estética Automotiva  
**CNPJ:** 62.055.146/0001-91  
**Endereço:** Rua João Antonio Prado, 448 - Jardim das Flores  
**Cidade:** Osasco, SP - CEP 06112-000  

**Repositório:** [GitHub](https://github.com/seu-usuario/jf-lavarapido)  
**Documentação:** [Docusaurus](https://docs.jflavarapido.com)

---

## 📄 Licença

Este projeto é proprietário e de uso exclusivo da JF Lava-Rápido.

---

## 🙏 Agradecimentos

Agradecimento especial a todos que contribuíram para o desenvolvimento deste sistema, incluindo:
- Clientes que forneceram feedback valioso
- Funcionários que testaram o sistema
- Comunidade open-source pelas ferramentas incríveis

---

**Última atualização:** 06 de janeiro de 2025  
**Versão da documentação:** 1.0.0