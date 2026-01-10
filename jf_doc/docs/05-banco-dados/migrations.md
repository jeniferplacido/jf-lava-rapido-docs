---
sidebar_position: 4
last_update:
  date: 2026-01-06
  author: Jenifer
---

# Migrations e Versionamento

Sistema de migrations para versionamento e evolução do banco de dados.

---

## Estratégia de Migrations

### Conceitos

**Migration:** Script SQL versionado que altera o schema do banco de dados.

**Benefícios:**
- ✅ Versionamento do schema (igual ao código)
- ✅ Histórico de mudanças auditável
- ✅ Rollback em caso de erro
- ✅ Ambientes sincronizados (dev/staging/prod)

---

## Estrutura de Migrations
```
migrations/
├── 000001_initial_schema.sql
├── 000002_add_audit_log.sql
├── 000003_add_indexes.sql
├── 000004_rls_policies.sql
├── 000005_functions_and_triggers.sql
└── rollback/
    ├── 000001_rollback.sql
    ├── 000002_rollback.sql
    └── ...
```

**Convenção de nomenclatura:**
- Número sequencial (6 dígitos)
- Underscore
- Descrição clara
- Extensão `.sql`

---

## Migration 1: Schema Inicial

### `migrations/000001_initial_schema.sql`
```sql
-- ================================================
-- Migration: 000001 - Schema Inicial
-- Descrição: Criação de todas as tabelas base
-- Autor: Jenifer
-- Data: 2025-01-06
-- ================================================

BEGIN;

-- Extensões
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Tipos ENUM
CREATE TYPE funcionario_status AS ENUM ('ativo', 'inativo');
CREATE TYPE servico_categoria AS ENUM ('lavagem', 'estetica', 'estacionamento');
CREATE TYPE atendimento_status AS ENUM ('aguardando', 'em_andamento', 'concluido', 'cancelado');
CREATE TYPE forma_pagamento AS ENUM ('dinheiro', 'pix', 'debito', 'credito');

-- Função helper: updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Tabela: funcionarios
CREATE TABLE funcionarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    nome VARCHAR(100) NOT NULL,
    telefone VARCHAR(20),
    valor_diaria DECIMAL(10,2) NOT NULL CHECK (valor_diaria > 0),
    status funcionario_status NOT NULL DEFAULT 'ativo',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_funcionarios_status ON funcionarios(status);
CREATE TRIGGER trigger_funcionarios_updated_at
    BEFORE UPDATE ON funcionarios
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Tabela: clientes
CREATE TABLE clientes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    placa VARCHAR(7) NOT NULL UNIQUE CHECK (placa ~ '^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$'),
    nome VARCHAR(100),
    telefone VARCHAR(20),
    modelo_carro VARCHAR(50),
    cor VARCHAR(30),
    anonimizado BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_clientes_placa ON clientes(placa);
CREATE INDEX idx_clientes_anonimizado ON clientes(anonimizado) WHERE anonimizado = FALSE;
CREATE TRIGGER trigger_clientes_updated_at
    BEFORE UPDATE ON clientes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Tabela: servicos
CREATE TABLE servicos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(100) NOT NULL UNIQUE,
    descricao TEXT,
    preco DECIMAL(10,2) NOT NULL CHECK (preco > 0),
    categoria servico_categoria NOT NULL,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_servicos_categoria_ativo ON servicos(categoria, ativo);
CREATE TRIGGER trigger_servicos_updated_at
    BEFORE UPDATE ON servicos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Tabela: atendimentos
CREATE TABLE atendimentos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    funcionario_id UUID NOT NULL REFERENCES funcionarios(id) ON DELETE RESTRICT,
    cliente_id UUID REFERENCES clientes(id) ON DELETE SET NULL,
    placa VARCHAR(7) NOT NULL CHECK (placa ~ '^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$'),
    status atendimento_status NOT NULL DEFAULT 'aguardando',
    valor_total DECIMAL(10,2) NOT NULL CHECK (valor_total > 0),
    forma_pagamento forma_pagamento NOT NULL,
    observacoes TEXT,
    foto_antes_url VARCHAR(500),
    foto_depois_url VARCHAR(500),
    data_hora TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_atendimentos_funcionario_data ON atendimentos(funcionario_id, data_hora DESC);
CREATE INDEX idx_atendimentos_placa_data ON atendimentos(placa, data_hora DESC);
CREATE INDEX idx_atendimentos_status_data ON atendimentos(status, data_hora DESC);
CREATE INDEX idx_atendimentos_data ON atendimentos(data_hora DESC);
CREATE TRIGGER trigger_atendimentos_updated_at
    BEFORE UPDATE ON atendimentos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Tabela: atendimento_servicos
CREATE TABLE atendimento_servicos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    atendimento_id UUID NOT NULL REFERENCES atendimentos(id) ON DELETE CASCADE,
    servico_id UUID NOT NULL REFERENCES servicos(id) ON DELETE RESTRICT,
    preco_praticado DECIMAL(10,2) NOT NULL CHECK (preco_praticado > 0),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE(atendimento_id, servico_id)
);

CREATE INDEX idx_atendimento_servicos_atendimento ON atendimento_servicos(atendimento_id);
CREATE INDEX idx_atendimento_servicos_servico ON atendimento_servicos(servico_id);

-- Tabela: presencas
CREATE TABLE presencas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    funcionario_id UUID NOT NULL REFERENCES funcionarios(id) ON DELETE CASCADE,
    data DATE NOT NULL CHECK (data <= CURRENT_DATE),
    presente BOOLEAN NOT NULL,
    observacao TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE(funcionario_id, data)
);

CREATE INDEX idx_presencas_funcionario_data ON presencas(funcionario_id, data DESC);
CREATE TRIGGER trigger_presencas_updated_at
    BEFORE UPDATE ON presencas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Tabela: vales
CREATE TABLE vales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    funcionario_id UUID NOT NULL REFERENCES funcionarios(id) ON DELETE RESTRICT,
    valor DECIMAL(10,2) NOT NULL CHECK (valor > 0),
    semana_inicio DATE NOT NULL,
    semana_fim DATE NOT NULL CHECK (semana_fim > semana_inicio),
    observacao TEXT,
    descontado BOOLEAN NOT NULL DEFAULT FALSE,
    data_solicitacao TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    data_desconto TIMESTAMP WITH TIME ZONE,
    autorizado_por UUID NOT NULL REFERENCES funcionarios(id) ON DELETE RESTRICT,
    cancelado BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_vales_funcionario_semana ON vales(funcionario_id, semana_inicio DESC);
CREATE TRIGGER trigger_vales_updated_at
    BEFORE UPDATE ON vales
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Tabela: fechamentos_semanais
CREATE TABLE fechamentos_semanais (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    funcionario_id UUID NOT NULL REFERENCES funcionarios(id) ON DELETE RESTRICT,
    semana_inicio DATE NOT NULL,
    semana_fim DATE NOT NULL CHECK (semana_fim = semana_inicio + INTERVAL '6 days'),
    dias_trabalhados INT NOT NULL CHECK (dias_trabalhados BETWEEN 0 AND 7),
    total_bruto DECIMAL(10,2) NOT NULL CHECK (total_bruto >= 0),
    total_vales DECIMAL(10,2) NOT NULL CHECK (total_vales >= 0),
    valor_liquido DECIMAL(10,2) NOT NULL CHECK (valor_liquido = total_bruto - total_vales),
    pago BOOLEAN NOT NULL DEFAULT FALSE,
    data_pagamento TIMESTAMP WITH TIME ZONE,
    fechado_por UUID NOT NULL REFERENCES funcionarios(id) ON DELETE RESTRICT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE(funcionario_id, semana_inicio)
);

CREATE INDEX idx_fechamentos_funcionario_semana ON fechamentos_semanais(funcionario_id, semana_inicio DESC);
CREATE TRIGGER trigger_fechamentos_updated_at
    BEFORE UPDATE ON fechamentos_semanais
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

COMMIT;
```

---

## Migration 2: Audit Log

### `migrations/000002_add_audit_log.sql`
```sql
-- ================================================
-- Migration: 000002 - Audit Log
-- Descrição: Tabela de auditoria para LGPD
-- Autor: Jenifer
-- Data: 2025-01-06
-- ================================================

BEGIN;

CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID,
    acao VARCHAR(50) NOT NULL,
    tabela VARCHAR(50),
    dados_antigos JSONB,
    dados_novos JSONB,
    ip_address INET,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_usuario_timestamp ON audit_log(usuario_id, timestamp DESC);
CREATE INDEX idx_audit_tabela_timestamp ON audit_log(tabela, timestamp DESC);
CREATE INDEX idx_audit_acao_timestamp ON audit_log(acao, timestamp DESC);
CREATE INDEX idx_audit_timestamp ON audit_log(timestamp DESC);
CREATE INDEX idx_audit_dados_novos ON audit_log USING gin(dados_novos);

COMMENT ON TABLE audit_log IS 'Log de auditoria para rastreabilidade (LGPD)';

COMMIT;
```

---

## Migration 3: RLS Policies

### `migrations/000003_rls_policies.sql`
```sql
-- ================================================
-- Migration: 000003 - RLS Policies
-- Descrição: Row Level Security em todas tabelas
-- Autor: Jenifer
-- Data: 2025-01-06
-- ================================================

BEGIN;

-- Funções auxiliares
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN (
        SELECT user_metadata->>'role' = 'admin'
        FROM auth.users
        WHERE id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_funcionario_id()
RETURNS UUID AS $$
BEGIN
    RETURN (
        SELECT id
        FROM funcionarios
        WHERE user_id = auth.uid()
        LIMIT 1
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Habilitar RLS
ALTER TABLE funcionarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE servicos ENABLE ROW LEVEL SECURITY;
ALTER TABLE atendimentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE atendimento_servicos ENABLE ROW LEVEL SECURITY;
ALTER TABLE presencas ENABLE ROW LEVEL SECURITY;
ALTER TABLE vales ENABLE ROW LEVEL SECURITY;
ALTER TABLE fechamentos_semanais ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Políticas: FUNCIONARIOS
CREATE POLICY "Admin acesso total funcionarios" ON funcionarios
FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Funcionario ve proprios dados" ON funcionarios
FOR SELECT TO authenticated USING (user_id = auth.uid());

-- Políticas: ATENDIMENTOS
CREATE POLICY "Admin acesso total atendimentos" ON atendimentos
FOR ALL TO authenticated USING (is_admin()) WITH CHECK (is_admin());

CREATE POLICY "Funcionario cria atendimentos" ON atendimentos
FOR INSERT TO authenticated
WITH CHECK (funcionario_id = get_funcionario_id());

CREATE POLICY "Funcionario le todos atendimentos" ON atendimentos
FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "Funcionario atualiza proprios" ON atendimentos
FOR UPDATE TO authenticated
USING (funcionario_id = get_funcionario_id())
WITH CHECK (funcionario_id = get_funcionario_id());

-- ... (outras políticas conforme doc anterior)

COMMIT;
```

---

## Migration 4: Funções Utilitárias

### `migrations/000004_utility_functions.sql`
```sql
-- ================================================
-- Migration: 000004 - Funções Utilitárias
-- Descrição: Funções helper para aplicação
-- Autor: Jenifer
-- Data: 2025-01-06
-- ================================================

BEGIN;

-- Normalizar placa
CREATE OR REPLACE FUNCTION normalizar_placa(placa_input TEXT)
RETURNS VARCHAR(7) AS $$
BEGIN
    RETURN UPPER(REGEXP_REPLACE(placa_input, '[^A-Z0-9]', '', 'g'));
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Calcular saldo disponível
CREATE OR REPLACE FUNCTION calcular_saldo_disponivel(
    p_funcionario_id UUID,
    p_semana_inicio DATE
)
RETURNS DECIMAL(10,2) AS $$
DECLARE
    v_dias INT;
    v_diaria DECIMAL(10,2);
    v_bruto DECIMAL(10,2);
    v_vales DECIMAL(10,2);
BEGIN
    SELECT valor_diaria INTO v_diaria
    FROM funcionarios WHERE id = p_funcionario_id;
    
    SELECT COUNT(*) INTO v_dias
    FROM presencas
    WHERE funcionario_id = p_funcionario_id
      AND data BETWEEN p_semana_inicio AND p_semana_inicio + 6
      AND data <= CURRENT_DATE
      AND presente = TRUE;
    
    v_bruto := v_dias * v_diaria;
    
    SELECT COALESCE(SUM(valor), 0) INTO v_vales
    FROM vales
    WHERE funcionario_id = p_funcionario_id
      AND semana_inicio = p_semana_inicio
      AND NOT descontado AND NOT cancelado;
    
    RETURN v_bruto - v_vales;
END;
$$ LANGUAGE plpgsql;

-- Anonimizar cliente (LGPD)
CREATE OR REPLACE FUNCTION anonimizar_cliente(p_cliente_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE clientes
    SET nome = NULL,
        telefone = NULL,
        modelo_carro = NULL,
        cor = NULL,
        anonimizado = TRUE
    WHERE id = p_cliente_id;
    
    INSERT INTO audit_log (usuario_id, acao, tabela, dados_novos)
    VALUES (auth.uid(), 'anonimizar_cliente', 'clientes',
            jsonb_build_object('cliente_id', p_cliente_id));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMIT;
```

---

## Migration 5: Seeds (Dados Iniciais)

### `migrations/000005_seed_data.sql`
```sql
-- ================================================
-- Migration: 000005 - Dados Iniciais
-- Descrição: Serviços padrão e configurações
-- Autor: Jenifer
-- Data: 2025-01-06
-- ================================================

BEGIN;

-- Serviços padrão
INSERT INTO servicos (nome, descricao, preco, categoria) VALUES
('Lavagem Simples', 'Lavagem externa do veículo', 30.00, 'lavagem'),
('Lavagem Completa', 'Lavagem externa + aspiração interna', 50.00, 'lavagem'),
('Polimento', 'Polimento da pintura', 120.00, 'estetica'),
('Enceramento', 'Aplicação de cera protetora', 80.00, 'estetica'),
('Cristalização', 'Cristalização de vidros', 150.00, 'estetica'),
('Higienização Interna', 'Higienização completa do interior', 60.00, 'estetica'),
('Limpeza de Motor', 'Limpeza e desengrase do motor', 70.00, 'estetica'),
('Aspiração', 'Aspiração do interior', 20.00, 'lavagem'),
('Estacionamento Diário', 'Diária de estacionamento', 15.00, 'estacionamento'),
('Estacionamento Mensal', 'Mensalidade de estacionamento', 300.00, 'estacionamento')
ON CONFLICT (nome) DO NOTHING;

COMMIT;
```

---

## Rollbacks

### `migrations/rollback/000001_rollback.sql`
```sql
-- ================================================
-- Rollback: 000001 - Schema Inicial
-- ================================================

BEGIN;

DROP TABLE IF EXISTS fechamentos_semanais CASCADE;
DROP TABLE IF EXISTS vales CASCADE;
DROP TABLE IF EXISTS presencas CASCADE;
DROP TABLE IF EXISTS atendimento_servicos CASCADE;
DROP TABLE IF EXISTS atendimentos CASCADE;
DROP TABLE IF EXISTS servicos CASCADE;
DROP TABLE IF EXISTS clientes CASCADE;
DROP TABLE IF EXISTS funcionarios CASCADE;

DROP TYPE IF EXISTS forma_pagamento;
DROP TYPE IF EXISTS atendimento_status;
DROP TYPE IF EXISTS servico_categoria;
DROP TYPE IF EXISTS funcionario_status;

DROP FUNCTION IF EXISTS update_updated_at_column();

COMMIT;
```

---

## Executar Migrations

### Script Bash
```bash
#!/bin/bash
# scripts/run-migrations.sh

set -e

DATABASE_URL=${DATABASE_URL:-"postgresql://postgres:password@localhost:54322/postgres"}
MIGRATIONS_DIR="./migrations"

echo "🚀 Executando migrations..."

# Criar tabela de controle
psql $DATABASE_URL <<EOF
CREATE TABLE IF NOT EXISTS schema_migrations (
    version VARCHAR(20) PRIMARY KEY,
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
EOF

# Executar cada migration em ordem
for migration in $(ls $MIGRATIONS_DIR/*.sql | sort); do
    version=$(basename $migration .sql)
    
    # Verificar se já foi aplicada
    applied=$(psql $DATABASE_URL -tAc "SELECT version FROM schema_migrations WHERE version='$version'")
    
    if [ -z "$applied" ]; then
        echo "⏳ Aplicando migration: $version"
        psql $DATABASE_URL -f $migration
        psql $DATABASE_URL -c "INSERT INTO schema_migrations (version) VALUES ('$version')"
        echo "✅ Migration $version aplicada com sucesso"
    else
        echo "⏭️  Migration $version já aplicada, pulando..."
    fi
done

echo "🎉 Todas migrations aplicadas com sucesso!"
```

### Executar
```bash
# Tornar executável
chmod +x scripts/run-migrations.sh

# Executar
./scripts/run-migrations.sh
```

---

## Migrations no Supabase

### Via Dashboard

1. Acessar Supabase Dashboard
2. Ir em "SQL Editor"
3. Colar conteúdo da migration
4. Executar

### Via CLI
```bash
# Instalar Supabase CLI
npm install -g supabase

# Criar nova migration
supabase migration new add_new_table

# Aplicar migrations
supabase db push
```

---

## Boas Práticas

### 1. Nunca editar migration aplicada
```bash
# ❌ ERRADO
# Editar migrations/000001_initial_schema.sql depois de aplicar

# ✅ CERTO
# Criar nova migration: migrations/000006_alter_table.sql
```

### 2. Sempre testar em staging primeiro
```bash
# 1. Aplicar em desenvolvimento
./scripts/run-migrations.sh

# 2. Aplicar em staging
DATABASE_URL=$STAGING_URL ./scripts/run-migrations.sh

# 3. Testar aplicação em staging

# 4. Aplicar em produção
DATABASE_URL=$PRODUCTION_URL ./scripts/run-migrations.sh
```

### 3. Sempre criar rollback

Toda migration deve ter rollback correspondente.

### 4. Migrations devem ser idempotentes
```sql
-- ✅ Usar IF NOT EXISTS
CREATE TABLE IF NOT EXISTS nova_tabela (...);

-- ✅ Usar DROP CASCADE com cuidado
DROP TABLE IF EXISTS tabela_antiga CASCADE;
```

---
