---
sidebar_position: 1
last_update:
  date: 2026-01-06
  author: Jenifer
---

# Casos de Uso - Visão Geral

Descrição dos fluxos principais de interação dos usuários com o sistema.

---

## O que são Casos de Uso?

Casos de uso descrevem **como os usuários interagem com o sistema** para atingir seus objetivos. Cada caso de uso representa uma funcionalidade completa do ponto de vista do usuário.

---

## Diagrama Geral de Casos de Uso
```mermaid
graph TB
    subgraph "Administradores (Jenifer + Filipe)"
        A1[UC001 - Gerenciar Funcionários]
        A2[UC003 - Marcar Presença]
        A3[UC004 - Registrar Vale]
        A4[UC005 - Fechar Semana]
        A5[UC006 - Buscar Histórico]
        A6[UC008 - Gerar Relatório]
    end
    
    subgraph "Funcionários (App Mobile)"
        F1[UC001 - Novo Atendimento]
        F2[UC002 - Finalizar Atendimento]
        F3[UC007 - Ver Minha Semana]
        F4[UC011 - Solicitar Vale]
    end
    
    subgraph "Sistema (Automático)"
        S1[Calcular Saldo Semanal]
        S2[Backup Automático]
        S3[Alertas e Notificações]
    end
    
    Admin[👨‍💼 Admin]
    Func[👷 Funcionário]
    
    Admin --> A1
    Admin --> A2
    Admin --> A3
    Admin --> A4
    Admin --> A5
    Admin --> A6
    
    Func --> F1
    Func --> F2
    Func --> F3
    Func --> F4
```

---

## Lista de Casos de Uso

### 🔴 Críticos (Essenciais para MVP)

| ID | Nome | Ator | Complexidade | Prioridade |
|----|------|------|--------------|------------|
| [UC001](./uc001-novo-atendimento) | Novo Atendimento | Funcionário | Alta | 🔴 Crítica |
| [UC002](./uc002-finalizar-atendimento) | Finalizar Atendimento | Funcionário | Média | 🔴 Alta |
| [UC003](./uc003-marcar-presenca) | Marcar Presença | Admin | Média | 🔴 Alta |
| [UC004](./uc004-registrar-vale) | Registrar Vale | Admin | Média | 🔴 Alta |
| [UC005](./uc005-fechar-semana) | Fechar Semana | Admin | Alta | 🔴 Crítica |

### 🟡 Importantes (MVP Simplificado)

| ID | Nome | Ator | Complexidade | Prioridade |
|----|------|------|--------------|------------|
| [UC006](./uc006-buscar-historico) | Buscar Histórico | Admin/Func | Média | 🟡 Média |
| [UC007](./uc007-minha-semana) | Ver Minha Semana | Funcionário | Baixa | 🟡 Média |
| [UC008](./uc008-relatorio) | Gerar Relatório | Admin | Média | 🟡 Média |

### 🟢 Opcionais (Pós-MVP)

| ID | Nome | Ator | Complexidade | Prioridade |
|----|------|------|--------------|------------|
| UC009 | Gerenciar Serviços | Admin | Baixa | 🟢 Baixa |
| UC010 | Anonimizar Cliente | Admin | Média | 🟢 Baixa |
| UC011 | Solicitar Vale (App) | Funcionário | Média | 🟢 Baixa |

---

## Atores do Sistema

### 👨‍💼 Administrador (Admin)

**Quem são:** Jenifer e Filipe (proprietários)

**Objetivos:**
- Controlar financeiramente o negócio
- Gerenciar equipe de funcionários
- Tomar decisões baseadas em dados
- Garantir operação eficiente

**Acesso:**
- Painel web (desktop/notebook)
- Todas as funcionalidades do sistema

---

### 👷 Funcionário

**Quem são:** 4-5 funcionários operacionais

**Objetivos:**
- Registrar atendimentos rapidamente
- Ver seus próprios ganhos
- Solicitar vales quando necessário
- Trabalhar com ferramenta simples

**Acesso:**
- App mobile (Android)
- Funcionalidades limitadas ao seu trabalho

---

### 🤖 Sistema (Automático)

**Funções:**
- Cálculos automáticos (saldo semanal)
- Backups programados
- Alertas e notificações
- Validações de integridade

---

## Convenções dos Diagramas

### Símbolos Usados
```mermaid
graph LR
    A[Ação Normal] --> B{Decisão?}
    B -->|Sim| C[Caminho A]
    B -->|Não| D[Caminho B]
    C --> E[Fim]
    D --> E
    
    style A fill:#e1f5ff
    style B fill:#fff3cd
    style C fill:#d1ecf1
    style D fill:#f8d7da
    style E fill:#d4edda
```

**Legenda:**
- 🟦 Azul claro: Ação do usuário
- 🟨 Amarelo: Ponto de decisão
- 🟩 Verde claro: Sucesso / Fim
- 🟥 Vermelho claro: Erro / Caminho alternativo

---

## Padrão de Documentação

Cada caso de uso segue esta estrutura:

### Metadados
- **ID:** Identificador único (UC001, UC002...)
- **Nome:** Nome descritivo
- **Ator Principal:** Quem executa
- **Prioridade:** Crítica/Alta/Média/Baixa
- **Complexidade:** Alta/Média/Baixa

### Descrição
- **Objetivo:** O que o ator quer alcançar
- **Pré-condições:** Estado necessário antes de começar
- **Pós-condições:** Estado após execução bem-sucedida

### Fluxos
- **Fluxo Principal:** Caminho feliz (happy path)
- **Fluxos Alternativos:** Caminhos secundários válidos
- **Fluxos de Exceção:** Tratamento de erros

### Complementos
- **Regras de Negócio:** RNs aplicáveis
- **Requisitos Relacionados:** RFs/RNFs
- **Interfaces:** Telas envolvidas
- **Testes:** Cenários de teste

---

## Matriz de Rastreabilidade

Relação entre Casos de Uso e Requisitos Funcionais:

| Caso de Uso | Requisitos Funcionais |
|-------------|----------------------|
| UC001 - Novo Atendimento | RF005, RF006 |
| UC002 - Finalizar Atendimento | RF005 |
| UC003 - Marcar Presença | RF002 |
| UC004 - Registrar Vale | RF003 |
| UC005 - Fechar Semana | RF004, RF003, RF002 |
| UC006 - Buscar Histórico | RF006 |
| UC007 - Minha Semana | RF010 |
| UC008 - Gerar Relatório | RF008 |

---

## Fluxo de Trabalho Típico

### Dia a Dia do Lava-Rápido
```mermaid
sequenceDiagram
    participant F as Funcionário
    participant A as Admin
    participant S as Sistema
    
    Note over F,A: Início do Dia
    A->>S: UC003 - Marca Presença
    S-->>A: Presença registrada
    
    Note over F,A: Durante o Dia
    F->>S: UC001 - Novo Atendimento
    S-->>F: Atendimento criado
    F->>S: UC002 - Finaliza Atendimento
    S-->>F: Atendimento concluído
    
    Note over F: Meio da Semana
    F->>S: UC011 - Solicita Vale
    S-->>A: Notifica Admin
    A->>S: UC004 - Aprova Vale
    S-->>F: Vale aprovado
    
    Note over A: Fim de Semana
    A->>S: UC005 - Fecha Semana
    S->>S: Calcula valores
    S-->>A: Folha gerada
    A->>F: Paga funcionários
    
    Note over F: Qualquer Momento
    F->>S: UC007 - Ve Minha Semana
    S-->>F: Exibe ganhos
```

---

## Estatísticas de Uso Esperadas

### Frequência de Uso (Estimativa)

| Caso de Uso | Frequência | Por Quem |
|-------------|-----------|----------|
| UC001 - Novo Atendimento | 100x/dia | Funcionários |
| UC002 - Finalizar Atendimento | 100x/dia | Funcionários |
| UC003 - Marcar Presença | 1x/dia | Admin |
| UC004 - Registrar Vale | 5x/semana | Admin |
| UC005 - Fechar Semana | 1x/semana | Admin |
| UC006 - Buscar Histórico | 10x/dia | Admin/Func |
| UC007 - Minha Semana | 20x/dia | Funcionários |
| UC008 - Gerar Relatório | 2x/semana | Admin |

---

## Próximos Passos

Explore os casos de uso detalhados:

1. 🔴 **[UC001 - Novo Atendimento](./uc001-novo-atendimento)** (Mais importante!)
2. 🔴 **[UC002 - Finalizar Atendimento](./uc002-finalizar-atendimento)**
3. 🔴 **[UC003 - Marcar Presença](./uc003-marcar-presenca)**
4. 🔴 **[UC004 - Registrar Vale](./uc004-registrar-vale)**
5. 🔴 **[UC005 - Fechar Semana](./uc005-fechar-semana)**
6. 🟡 **[UC006 - Buscar Histórico](./uc006-buscar-historico)**
7. 🟡 **[UC007 - Ver Minha Semana](./uc007-minha-semana)**
8. 🟡 **[UC008 - Gerar Relatório](./uc008-relatorio)**

---

