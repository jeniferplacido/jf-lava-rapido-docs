---
sidebar_position: 1
last_update:
  date: 2026-01-06
  author: Jenifer
---

# Modelo Entidade-Relacionamento

Diagrama e descrição completa do modelo de dados.

---

## Diagrama ER Completo
```mermaid
erDiagram
    FUNCIONARIOS ||--o{ ATENDIMENTOS : cria
    FUNCIONARIOS ||--o{ PRESENCAS : tem
    FUNCIONARIOS ||--o{ VALES : solicita
    FUNCIONARIOS ||--o{ FECHAMENTOS_SEMANAIS : recebe
    
    CLIENTES ||--o{ ATENDIMENTOS : possui
    
    ATENDIMENTOS ||--|{ ATENDIMENTO_SERVICOS : contem
    SERVICOS ||--o{ ATENDIMENTO_SERVICOS : usado_em
    
    FUNCIONARIOS {
        uuid id PK
        uuid user_id FK "Supabase Auth"
        varchar nome
        varchar telefone
        decimal valor_diaria
        enum status "ativo, inativo"
        timestamp created_at
        timestamp updated_at
    }
    
    CLIENTES {
        uuid id PK
        varchar placa UK "Normalizada"
        varchar nome
        varchar telefone
        varchar modelo_carro
        varchar cor
        boolean anonimizado
        timestamp created_at
        timestamp updated_at
    }
    
    ATENDIMENTOS {
        uuid id PK
        uuid funcionario_id FK
        uuid cliente_id FK
        varchar placa "Denormalizado"
        enum status "aguardando, em_andamento, concluido, cancelado"
        decimal valor_total
        enum forma_pagamento "dinheiro, pix, debito, credito"
        text observacoes
        varchar foto_antes_url
        varchar foto_depois_url
        timestamp data_hora
        timestamp created_at
        timestamp updated_at
    }
    
    SERVICOS {
        uuid id PK
        varchar nome UK
        text descricao
        decimal preco
        enum categoria "lavagem, estetica, estacionamento"
        boolean ativo
        timestamp created_at
        timestamp updated_at
    }
    
    ATENDIMENTO_SERVICOS {
        uuid id PK
        uuid atendimento_id FK
        uuid servico_id FK
        decimal preco_praticado "Preço no momento"
        timestamp created_at
    }
    
    PRESENCAS {
        uuid id PK
        uuid funcionario_id FK
        date data UK "Com funcionario_id"
        boolean presente
        text observacao
        timestamp created_at
        timestamp updated_at
    }
    
    VALES {
        uuid id PK
        uuid funcionario_id FK
        decimal valor
        date semana_inicio
        date semana_fim
        text observacao
        boolean descontado
        timestamp data_solicitacao
        timestamp data_desconto
        uuid autorizado_por FK "Admin"
        boolean cancelado
        timestamp created_at
        timestamp updated_at
    }
    
    FECHAMENTOS_SEMANAIS {
        uuid id PK
        uuid funcionario_id FK
        date semana_inicio UK "Com funcionario_id"
        date semana_fim
        int dias_trabalhados
        decimal total_bruto
        decimal total_vales
        decimal valor_liquido
        boolean pago
        timestamp data_pagamento
        uuid fechado_por FK "Admin"
        timestamp created_at
        timestamp updated_at
    }
    
    AUDIT_LOG {
        uuid id PK
        uuid usuario_id FK
        varchar acao
        varchar tabela
        jsonb dados_antigos
        jsonb dados_novos
        inet ip_address
        timestamp timestamp
    }
```

---

## Descrição das Entidades

### 1. FUNCIONARIOS

**Descrição:** Cadastro de funcionários do lava-rápido.

**Campos:**

| Campo | Tipo | Descrição | Constraints |
|-------|------|-----------|-------------|
| `id` | UUID | Identificador único | PK, DEFAULT gen_random_uuid() |
| `user_id` | UUID | Referência ao Supabase Auth | FK, UNIQUE, NOT NULL |
| `nome` | VARCHAR(100) | Nome completo | NOT NULL |
| `telefone` | VARCHAR(20) | Telefone de contato | NULL |
| `valor_diaria` | DECIMAL(10,2) | Valor da diária | NOT NULL, CHECK > 0 |
| `status` | ENUM | Status do funcionário | NOT NULL, DEFAULT 'ativo' |
| `created_at` | TIMESTAMP | Data de criação | NOT NULL, DEFAULT NOW() |
| `updated_at` | TIMESTAMP | Data de atualização | NOT NULL, DEFAULT NOW() |

**Índices:**
- PRIMARY KEY: `id`
- UNIQUE: `user_id`
- INDEX: `status` (para filtros)

**Regras:**
- `status` ∈ {'ativo', 'inativo'}
- `valor_diaria` > 0

---

### 2. CLIENTES

**Descrição:** Cadastro de clientes identificados pela placa do veículo.

**Campos:**

| Campo | Tipo | Descrição | Constraints |
|-------|------|-----------|-------------|
| `id` | UUID | Identificador único | PK |
| `placa` | VARCHAR(7) | Placa normalizada (sem traços) | UNIQUE, NOT NULL |
| `nome` | VARCHAR(100) | Nome do cliente | NULL |
| `telefone` | VARCHAR(20) | Telefone | NULL |
| `modelo_carro` | VARCHAR(50) | Modelo do veículo | NULL |
| `cor` | VARCHAR(30) | Cor do veículo | NULL |
| `anonimizado` | BOOLEAN | Cliente exerceu direito ao esquecimento | NOT NULL, DEFAULT FALSE |
| `created_at` | TIMESTAMP | Data de cadastro | NOT NULL |
| `updated_at` | TIMESTAMP | Data de atualização | NOT NULL |

**Índices:**
- PRIMARY KEY: `id`
- UNIQUE: `placa`
- INDEX: `anonimizado` (para filtros LGPD)

**Regras:**
- `placa` formato: 7 caracteres uppercase, sem traços
- Se `anonimizado = true`: `nome`, `telefone`, `modelo_carro`, `cor` = NULL

---

### 3. ATENDIMENTOS

**Descrição:** Registro de atendimentos realizados.

**Campos:**

| Campo | Tipo | Descrição | Constraints |
|-------|------|-----------|-------------|
| `id` | UUID | Identificador único | PK |
| `funcionario_id` | UUID | Funcionário responsável | FK, NOT NULL |
| `cliente_id` | UUID | Cliente atendido | FK, NULL |
| `placa` | VARCHAR(7) | Placa (denormalizada para histórico) | NOT NULL |
| `status` | ENUM | Status do atendimento | NOT NULL, DEFAULT 'aguardando' |
| `valor_total` | DECIMAL(10,2) | Valor total cobrado | NOT NULL, CHECK > 0 |
| `forma_pagamento` | ENUM | Forma de pagamento | NOT NULL |
| `observacoes` | TEXT | Observações | NULL |
| `foto_antes_url` | VARCHAR(500) | URL da foto antes | NULL |
| `foto_depois_url` | VARCHAR(500) | URL da foto depois | NULL |
| `data_hora` | TIMESTAMP | Data e hora do atendimento | NOT NULL, DEFAULT NOW() |
| `created_at` | TIMESTAMP | Data de criação | NOT NULL |
| `updated_at` | TIMESTAMP | Data de atualização | NOT NULL |

**Índices:**
- PRIMARY KEY: `id`
- INDEX: `funcionario_id, data_hora DESC` (queries por funcionário)
- INDEX: `placa, data_hora DESC` (histórico por placa)
- INDEX: `status, data_hora DESC` (filtros por status)
- INDEX: `data_hora DESC` (ordenação padrão)

**Regras:**
- `status` ∈ {'aguardando', 'em_andamento', 'concluido', 'cancelado'}
- `forma_pagamento` ∈ {'dinheiro', 'pix', 'debito', 'credito'}
- Apenas status 'concluido' conta para faturamento

---

### 4. SERVICOS

**Descrição:** Catálogo de serviços oferecidos.

**Campos:**

| Campo | Tipo | Descrição | Constraints |
|-------|------|-----------|-------------|
| `id` | UUID | Identificador único | PK |
| `nome` | VARCHAR(100) | Nome do serviço | UNIQUE, NOT NULL |
| `descricao` | TEXT | Descrição detalhada | NULL |
| `preco` | DECIMAL(10,2) | Preço atual | NOT NULL, CHECK > 0 |
| `categoria` | ENUM | Categoria do serviço | NOT NULL |
| `ativo` | BOOLEAN | Serviço disponível | NOT NULL, DEFAULT TRUE |
| `created_at` | TIMESTAMP | Data de criação | NOT NULL |
| `updated_at` | TIMESTAMP | Data de atualização | NOT NULL |

**Índices:**
- PRIMARY KEY: `id`
- UNIQUE: `nome`
- INDEX: `categoria, ativo` (filtros)

**Regras:**
- `categoria` ∈ {'lavagem', 'estetica', 'estacionamento'}
- Apenas serviços com `ativo = true` aparecem no sistema

---

### 5. ATENDIMENTO_SERVICOS

**Descrição:** Tabela associativa entre atendimentos e serviços (N:M).

**Campos:**

| Campo | Tipo | Descrição | Constraints |
|-------|------|-----------|-------------|
| `id` | UUID | Identificador único | PK |
| `atendimento_id` | UUID | Referência ao atendimento | FK, NOT NULL |
| `servico_id` | UUID | Referência ao serviço | FK, NOT NULL |
| `preco_praticado` | DECIMAL(10,2) | Preço no momento da venda | NOT NULL, CHECK > 0 |
| `created_at` | TIMESTAMP | Data de criação | NOT NULL |

**Índices:**
- PRIMARY KEY: `id`
- UNIQUE: `atendimento_id, servico_id` (não duplicar serviço)
- INDEX: `atendimento_id` (joins)
- INDEX: `servico_id` (relatórios por serviço)

**Regras:**
- `preco_praticado` armazena preço histórico (imutável)
- Não pode ser deletado após atendimento concluído

---

### 6. PRESENCAS

**Descrição:** Controle de presença diária dos funcionários.

**Campos:**

| Campo | Tipo | Descrição | Constraints |
|-------|------|-----------|-------------|
| `id` | UUID | Identificador único | PK |
| `funcionario_id` | UUID | Referência ao funcionário | FK, NOT NULL |
| `data` | DATE | Data da presença | NOT NULL |
| `presente` | BOOLEAN | Funcionário presente | NOT NULL |
| `observacao` | TEXT | Observação (ex: "Atestado médico") | NULL |
| `created_at` | TIMESTAMP | Data de criação | NOT NULL |
| `updated_at` | TIMESTAMP | Data de atualização | NOT NULL |

**Índices:**
- PRIMARY KEY: `id`
- UNIQUE: `funcionario_id, data` (não duplicar dia)
- INDEX: `data DESC` (queries por período)

**Regras:**
- Não permitir presença em data futura
- Não permitir presença duplicada (UNIQUE constraint)

---

### 7. VALES

**Descrição:** Registro de vales (adiantamentos) solicitados.

**Campos:**

| Campo | Tipo | Descrição | Constraints |
|-------|------|-----------|-------------|
| `id` | UUID | Identificador único | PK |
| `funcionario_id` | UUID | Funcionário solicitante | FK, NOT NULL |
| `valor` | DECIMAL(10,2) | Valor do vale | NOT NULL, CHECK > 0 |
| `semana_inicio` | DATE | Início da semana | NOT NULL |
| `semana_fim` | DATE | Fim da semana | NOT NULL |
| `observacao` | TEXT | Motivo do vale | NULL |
| `descontado` | BOOLEAN | Vale já descontado | NOT NULL, DEFAULT FALSE |
| `data_solicitacao` | TIMESTAMP | Data da solicitação | NOT NULL, DEFAULT NOW() |
| `data_desconto` | TIMESTAMP | Data do desconto | NULL |
| `autorizado_por` | UUID | Admin que autorizou | FK, NOT NULL |
| `cancelado` | BOOLEAN | Vale cancelado | NOT NULL, DEFAULT FALSE |
| `created_at` | TIMESTAMP | Data de criação | NOT NULL |
| `updated_at` | TIMESTAMP | Data de atualização | NOT NULL |

**Índices:**
- PRIMARY KEY: `id`
- INDEX: `funcionario_id, semana_inicio DESC` (vales por semana)
- INDEX: `descontado, cancelado` (vales pendentes)

**Regras:**
- Não pode ser deletado (histórico imutável)
- Apenas marcado como `descontado` ou `cancelado`

---

### 8. FECHAMENTOS_SEMANAIS

**Descrição:** Registro de folhas de pagamento semanais.

**Campos:**

| Campo | Tipo | Descrição | Constraints |
|-------|------|-----------|-------------|
| `id` | UUID | Identificador único | PK |
| `funcionario_id` | UUID | Funcionário | FK, NOT NULL |
| `semana_inicio` | DATE | Início da semana (segunda) | NOT NULL |
| `semana_fim` | DATE | Fim da semana (domingo) | NOT NULL |
| `dias_trabalhados` | INT | Total de dias trabalhados | NOT NULL, CHECK >= 0 |
| `total_bruto` | DECIMAL(10,2) | Valor bruto (dias × diária) | NOT NULL, CHECK >= 0 |
| `total_vales` | DECIMAL(10,2) | Total de vales da semana | NOT NULL, CHECK >= 0 |
| `valor_liquido` | DECIMAL(10,2) | Valor a pagar (bruto - vales) | NOT NULL |
| `pago` | BOOLEAN | Pagamento realizado | NOT NULL, DEFAULT FALSE |
| `data_pagamento` | TIMESTAMP | Data do pagamento | NULL |
| `fechado_por` | UUID | Admin que fechou | FK, NOT NULL |
| `created_at` | TIMESTAMP | Data de criação | NOT NULL |
| `updated_at` | TIMESTAMP | Data de atualização | NOT NULL |

**Índices:**
- PRIMARY KEY: `id`
- UNIQUE: `funcionario_id, semana_inicio` (não fechar 2x)
- INDEX: `semana_inicio DESC` (histórico)
- INDEX: `pago, data_pagamento` (pendências)

**Regras:**
- `valor_liquido` = `total_bruto` - `total_vales`
- Não pode ser deletado (registro imutável)
- Pode ser atualizado apenas `pago` e `data_pagamento`

---

### 9. AUDIT_LOG

**Descrição:** Log de auditoria para rastreabilidade (LGPD).

**Campos:**

| Campo | Tipo | Descrição | Constraints |
|-------|------|-----------|-------------|
| `id` | UUID | Identificador único | PK |
| `usuario_id` | UUID | Usuário que executou ação | FK, NULL |
| `acao` | VARCHAR(50) | Nome da ação | NOT NULL |
| `tabela` | VARCHAR(50) | Tabela afetada | NULL |
| `dados_antigos` | JSONB | Estado anterior | NULL |
| `dados_novos` | JSONB | Estado novo | NULL |
| `ip_address` | INET | IP do usuário | NULL |
| `timestamp` | TIMESTAMP | Data e hora | NOT NULL, DEFAULT NOW() |

**Índices:**
- PRIMARY KEY: `id`
- INDEX: `usuario_id, timestamp DESC` (auditoria por usuário)
- INDEX: `tabela, timestamp DESC` (auditoria por tabela)
- INDEX: `acao, timestamp DESC` (auditoria por ação)

**Regras:**
- Imutável (INSERT only, nunca UPDATE/DELETE)
- Retenção: 5 anos (obrigação fiscal)

---

## Relacionamentos

### 1:N (One-to-Many)
```
FUNCIONARIOS (1) ──→ (N) ATENDIMENTOS
FUNCIONARIOS (1) ──→ (N) PRESENCAS
FUNCIONARIOS (1) ──→ (N) VALES
FUNCIONARIOS (1) ──→ (N) FECHAMENTOS_SEMANAIS

CLIENTES (1) ──→ (N) ATENDIMENTOS
```

### N:M (Many-to-Many)
```
ATENDIMENTOS (N) ←──→ (M) SERVICOS
Via: ATENDIMENTO_SERVICOS
```

---

## Cardinalidades

| Relação | Cardinalidade | Descrição |
|---------|---------------|-----------|
| Funcionário → Atendimento | 1:N | Um funcionário cria muitos atendimentos |
| Cliente → Atendimento | 1:N | Um cliente (placa) tem muitos atendimentos |
| Atendimento → Serviços | N:M | Um atendimento tem vários serviços, um serviço está em vários atendimentos |
| Funcionário → Presença | 1:N | Um funcionário tem muitas presenças |
| Funcionário → Vale | 1:N | Um funcionário solicita muitos vales |
| Funcionário → Fechamento | 1:N | Um funcionário tem muitos fechamentos semanais |

---

## Regras de Integridade Referencial

### ON DELETE Policies
```sql
-- FUNCIONARIOS → ATENDIMENTOS
ON DELETE RESTRICT  -- Não pode deletar funcionário com atendimentos

-- FUNCIONARIOS → PRESENCAS
ON DELETE CASCADE  -- Deleta presenças ao deletar funcionário

-- FUNCIONARIOS → VALES
ON DELETE RESTRICT  -- Não pode deletar funcionário com vales

-- CLIENTES → ATENDIMENTOS
ON DELETE SET NULL  -- Permite deletar cliente (placa permanece)

-- ATENDIMENTOS → ATENDIMENTO_SERVICOS
ON DELETE CASCADE  -- Deleta serviços ao deletar atendimento

-- SERVICOS → ATENDIMENTO_SERVICOS
ON DELETE RESTRICT  -- Não pode deletar serviço usado
```

---

## Normalização

**Forma Normal Aplicada:** 3NF (Terceira Forma Normal)

### Justificativas de Denormalização

**1. Campo `placa` em ATENDIMENTOS:**
- **Razão:** Histórico imutável mesmo se cliente mudar placa (raro)
- **Trade-off:** Pequena redundância vs consistência histórica

**2. Campo `preco_praticado` em ATENDIMENTO_SERVICOS:**
- **Razão:** Preço no momento da venda (histórico imutável)
- **Trade-off:** Redundância vs auditoria de valores

---

## Considerações de Performance

### Índices Estratégicos
```sql
-- Queries mais frequentes
CREATE INDEX idx_atendimentos_data ON atendimentos(data_hora DESC);
CREATE INDEX idx_atendimentos_placa ON atendimentos(placa);
CREATE INDEX idx_presencas_funcionario_data ON presencas(funcionario_id, data DESC);

-- Joins comuns
CREATE INDEX idx_atendimento_servicos_atendimento ON atendimento_servicos(atendimento_id);

-- Filtros comuns
CREATE INDEX idx_atendimentos_status ON atendimentos(status) WHERE status != 'concluido';
CREATE INDEX idx_funcionarios_ativo ON funcionarios(status) WHERE status = 'ativo';
```

### Particionamento (Futuro)
```sql
-- Se tabela ATENDIMENTOS crescer muito (>1M registros)
-- Particionar por data (mensal ou anual)
CREATE TABLE atendimentos_2025_01 PARTITION OF atendimentos
FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
```

---

## Estimativa de Crescimento

### MVP (100 atendimentos/dia)

| Tabela | Registros/Mês | Tamanho Estimado |
|--------|---------------|------------------|
| atendimentos | ~3.000 | ~5 MB |
| atendimento_servicos | ~6.000 | ~2 MB |
| presencas | ~150 | menos de 1 MB |
| vales | ~20 | menos de 1 MB |
| fechamentos_semanais | ~20 | menos de 1 MB |
| **TOTAL** | | **~10 MB/mês** |

### Produção (500 atendimentos/dia)

| Tabela | Registros/Mês | Tamanho Estimado |
|--------|---------------|------------------|
| atendimentos | ~15.000 | ~25 MB |
| atendimento_servicos | ~30.000 | ~10 MB |
| audit_log | ~50.000 | ~15 MB |
| **TOTAL** | | **~50 MB/mês** |

---