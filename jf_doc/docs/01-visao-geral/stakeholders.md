---
sidebar_position: 3
last_update:
  date: 2026-01-06
  author: Jenifer
---

# Stakeholders

## Mapa de Stakeholders
```mermaid
graph TD
    A[JF Lava-Rápido] --> B[Product Owner<br/>Jenifer]
    A --> C[Desenvolvedora<br/>Jenifer]
    A --> D[Proprietários]
    D --> E[Jenifer<br/>Tech/Admin]
    D --> F[Filipe<br/>Operacional/Admin]
    A --> G[Funcionários<br/>4-5 pessoas]
    A --> H[Clientes<br/>Usuários finais]
```

---

## Perfis Detalhados

### 👩‍💼 Product Owner - Jenifer

**Papel:** Decisões de produto, priorização de features

**Responsabilidades:**
- Definir escopo e prioridades
- Validar funcionalidades
- Decidir sobre mudanças
- Aprovar releases

**Poder de Decisão:** ⭐⭐⭐⭐⭐ (Total)

**Envolvimento:** Alto (diário durante desenvolvimento)

---

### 👩‍💻 Desenvolvedora - Jenifer

**Papel:** Desenvolvimento full-stack

**Responsabilidades:**
- Arquitetura do sistema
- Desenvolvimento (backend, frontend, mobile)
- Testes e deploy
- Manutenção e suporte

**Stack:**
- Frontend: React + Vite
- Mobile: React Native + Expo
- Backend: Node.js + Express
- Banco: Supabase PostgreSQL

**Disponibilidade:** Part-time (noites e finais de semana)

---

### 👨‍💼 Proprietários / Administradores

#### Jenifer (Tech-Savvy)

**Perfil:**
- Desenvolvedora com experiência em sistemas bancários
- Confortável com tecnologia
- Foco em dados e análises

**Necessidades:**
- Relatórios detalhados
- Controle granular
- Insights estratégicos

**Uso Principal:**
- Painel web (desktop)
- Análise de dados
- Configurações do sistema

---

#### Filipe (Operacional)

**Perfil:**
- Gestor do dia a dia do lava-rápido
- Menos técnico, mais prático
- Foco em operação

**Necessidades:**
- Interface simples e direta
- Acesso rápido às informações essenciais
- Dashboard visual

**Uso Principal:**
- Painel web (interface simplificada)
- Visualização de faturamento
- Acompanhamento de funcionários

**Expectativas:**
- Sistema que "não dá trabalho"
- Informações claras e objetivas
- Acesso mobile (visualização)

---

### 👷 Funcionários Operacionais

**Papel:** Usuários do app mobile

**Perfil:**
- 4-5 funcionários
- Idade: 25-45 anos
- Escolaridade: variada
- Familiaridade com tech: baixa a média
- Todos têm smartphone (Android)

**Necessidades:**
- App muito simples
- Poucos cliques
- Visual claro
- Câmera integrada

**Dores Atuais:**
- Não sabem quanto vão receber
- Confusão com vales
- Sem registro do trabalho feito

**Expectativas:**
- Transparência nos ganhos
- App rápido
- Não "dar trabalho"

**Restrições:**
- Alguns podem ter dificuldade inicial
- Internet pode ser instável às vezes
- Precisam de treinamento básico

---

### 🚗 Clientes Finais

**Papel:** Recebem os serviços (Fase 2 - app cliente)

**Perfil:**
- Moradores de Osasco/região
- Classes B e C
- Proprietários de veículos
- Buscam conveniência

**Necessidades (futuras):**
- Ver histórico de serviços
- Agendar online
- Receber notificações
- Programa de fidelidade

**Fase 1 (MVP):**
❌ Não terão app próprio
✅ Serão registrados no sistema (placa, nome, telefone)
✅ Histórico mantido para análise

---

## Matriz de Poder x Interesse
```
Alto Interesse
│
│  ┌─────────────┐     ┌──────────────┐
│  │  Jenifer    │     │ Jenifer +    │
│  │   (PO/Dev)  │     │   Filipe     │
│  └─────────────┘     │(Proprietários)│
│  Gerenciar de Perto  └──────────────┘
│                      Manter Satisfeito
│
│  ┌─────────────┐     ┌──────────────┐
│  │  (ninguém)  │     │ Funcionários │
│  │             │     │              │
│  └─────────────┘     └──────────────┘
│  Monitorar             Manter Informado
│
└──────────────────────────────────────── Alto Poder
```

---

## Comunicação

### Com Filipe (Diária)
- **Canal:** Conversas pessoais + WhatsApp
- **Frequência:** Diária durante desenvolvimento
- **Conteúdo:** Progresso, validações, ajustes de UX

### Com Funcionários (Semanal)
- **Canal:** Pessoalmente no lava-rápido
- **Frequência:** Semanal (acompanhamento)
- **Conteúdo:** Treinamento, feedback, suporte

### Com Clientes (Pós-Fase 2)
- **Canal:** WhatsApp, Email
- **Frequência:** Conforme necessário
- **Conteúdo:** Notificações, promoções

---

## Aprovações Necessárias

| Decisão | Aprovador | Prazo |
|---------|-----------|-------|
| Escopo do MVP | Jenifer (PO) | Definido ✅ |
| Mudanças de features | Jenifer + Filipe | 1-2 dias |
| Deploy em produção | Jenifer (PO) | Imediato |
| Investimentos >R$ 100 | Jenifer + Filipe | 1 semana |
| Alterações operacionais | Filipe + Jenifer | 2-3 dias |

---

:::info Contato
Para dúvidas sobre stakeholders, falar com Jenifer (PO).
:::

---