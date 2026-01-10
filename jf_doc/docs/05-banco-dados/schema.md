---
sidebar_position: 2
last_update:
  date: 2025-01-06
  author: Jenifer
---

# Schema SQL Completo

Schema completo do banco de dados PostgreSQL com todas as tabelas, constraints e índices.

---

## Setup Inicial
```sql
-- Extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- Para busca fuzzy (futuro)

-- Schema principal
CREATE SCHEMA IF NOT EXISTS public;

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

---

## 1. Tabela: FUNCIONARIOS
```sql
-- Tipos ENUM
CREATE TYPE funcionario_status AS ENUM ('ativo', 'inativo');

-- Tabela
CREATE TABLE funcionarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    nome VARCHAR(100) NOT NULL,
    telefone VARCHAR(20),
    valor_diaria DECIMAL(10,2) NOT NULL CHECK (valor_diaria > 0),
    status funcionario_status NOT NULL DEFAULT 'ativo',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    -- Foreign key para Supabase Auth (soft constraint)
    CONSTRAINT fk_funcionarios_user FOREIGN KEY (user_id) 
        REFERENCES auth.users(id) 
        ON DELETE RESTRICT
);

-- Índices
CREATE INDEX idx_funcionarios_status ON funcionarios(status);
CREATE INDEX idx_funcionarios_user_id ON funcionarios(user_id);

-- Trigger para updated_at
CREATE TRIGGER trigger_funcionarios_updated_at
    BEFORE UPDATE ON funcionarios
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Comentários
COMMENT ON TABLE funcionarios IS 'Cadastro de funcionários do lava-rápido';
COMMENT ON COLUMN funcionarios.valor_diaria IS 'Valor pago por dia trabalhado';
COMMENT ON COLUMN funcionarios.status IS 'Status do funcionário: ativo ou inativo';
```

---

## 2. Tabela: CLIENTES
```sql
CREATE TABLE clientes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    placa VARCHAR(7) NOT NULL UNIQUE,
    nome VARCHAR(100),
    telefone VARCHAR(20),
    modelo_carro VARCHAR(50),
    cor VARCHAR(30),
    anonimizado BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT chk_placa_formato CHECK (placa ~ '^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$'),
    CONSTRAINT chk_anonimizado_dados CHECK (
        NOT anonimizado OR (
            nome IS NULL AND 
            telefone IS NULL AND 
            modelo_carro IS NULL AND 
            cor IS NULL
        )
    )
);

-- Índices
CREATE UNIQUE INDEX idx_clientes_placa ON clientes(placa);
CREATE INDEX idx_clientes_anonimizado ON clientes(anonimizado) WHERE anonimizado = FALSE;
CREATE INDEX idx_clientes_nome_trgm ON clientes USING gin(nome gin_trgm_ops);

-- Trigger
CREATE TRIGGER trigger_clientes_updated_at
    BEFORE UPDATE ON clientes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Comentários
COMMENT ON TABLE clientes IS 'Cadastro de clientes identificados pela placa do veículo';
COMMENT ON COLUMN clientes.placa IS 'Placa normalizada (7 caracteres uppercase sem traços)';
COMMENT ON COLUMN clientes.anonimizado IS 'Cliente exerceu direito ao esquecimento (LGPD)';
```

---

## 3. Tabela: SERVICOS
```sql
-- Tipo ENUM
CREATE TYPE servico_categoria AS ENUM ('lavagem', 'estetica', 'estacionamento');

-- Tabela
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

-- Índices
CREATE UNIQUE INDEX idx_servicos_nome ON servicos(nome);
CREATE INDEX idx_servicos_categoria_ativo ON servicos(categoria, ativo);
CREATE INDEX idx_servicos_ativo ON servicos(ativo) WHERE ativo = TRUE;

-- Trigger
CREATE TRIGGER trigger_servicos_updated_at
    BEFORE UPDATE ON servicos
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Comentários
COMMENT ON TABLE servicos IS 'Catálogo de serviços oferecidos pelo lava-rápido';
COMMENT ON COLUMN servicos.preco IS 'Preço atual do serviço (pode mudar ao longo do tempo)';
```

---

## 4. Tabela: ATENDIMENTOS
```sql
-- Tipos ENUM
CREATE TYPE atendimento_status AS ENUM ('aguardando', 'em_andamento', 'concluido', 'cancelado');
CREATE TYPE forma_pagamento AS ENUM ('dinheiro', 'pix', 'debito', 'credito');

-- Tabela
CREATE TABLE atendimentos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    funcionario_id UUID NOT NULL,
    cliente_id UUID,
    placa VARCHAR(7) NOT NULL,
    status atendimento_status NOT NULL DEFAULT 'aguardando',
    valor_total DECIMAL(10,2) NOT NULL CHECK (valor_total > 0),
    forma_pagamento forma_pagamento NOT NULL,
    observacoes TEXT,
    foto_antes_url VARCHAR(500),
    foto_depois_url VARCHAR(500),
    data_hora TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    -- Foreign keys
    CONSTRAINT fk_atendimentos_funcionario FOREIGN KEY (funcionario_id)
        REFERENCES funcionarios(id)
        ON DELETE RESTRICT,
    
    CONSTRAINT fk_atendimentos_cliente FOREIGN KEY (cliente_id)
        REFERENCES clientes(id)
        ON DELETE SET NULL,
    
    -- Constraints
    CONSTRAINT chk_placa_formato CHECK (placa ~ '^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$')
);

-- Índices (MUITO IMPORTANTES para performance)
CREATE INDEX idx_atendimentos_funcionario_data ON atendimentos(funcionario_id, data_hora DESC);
CREATE INDEX idx_atendimentos_placa_data ON atendimentos(placa, data_hora DESC);
CREATE INDEX idx_atendimentos_status_data ON atendimentos(status, data_hora DESC);
CREATE INDEX idx_atendimentos_data ON atendimentos(data_hora DESC);
CREATE INDEX idx_atendimentos_cliente ON atendimentos(cliente_id) WHERE cliente_id IS NOT NULL;

-- Índice parcial para atendimentos pendentes (otimização)
CREATE INDEX idx_atendimentos_pendentes ON atendimentos(status, data_hora DESC)
    WHERE status IN ('aguardando', 'em_andamento');

-- Trigger
CREATE TRIGGER trigger_atendimentos_updated_at
    BEFORE UPDATE ON atendimentos
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Comentários
COMMENT ON TABLE atendimentos IS 'Registro de todos os atendimentos realizados';
COMMENT ON COLUMN atendimentos.placa IS 'Placa denormalizada para manter histórico mesmo se cliente mudar';
COMMENT ON COLUMN atendimentos.status IS 'Apenas status "concluido" conta para faturamento';
```

---

## 5. Tabela: ATENDIMENTO_SERVICOS
```sql
CREATE TABLE atendimento_servicos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    atendimento_id UUID NOT NULL,
    servico_id UUID NOT NULL,
    preco_praticado DECIMAL(10,2) NOT NULL CHECK (preco_praticado > 0),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    -- Foreign keys
    CONSTRAINT fk_atendimento_servicos_atendimento FOREIGN KEY (atendimento_id)
        REFERENCES atendimentos(id)
        ON DELETE CASCADE,
    
    CONSTRAINT fk_atendimento_servicos_servico FOREIGN KEY (servico_id)
        REFERENCES servicos(id)
        ON DELETE RESTRICT,
    
    -- Não permitir serviço duplicado no mesmo atendimento
    CONSTRAINT uq_atendimento_servico UNIQUE (atendimento_id, servico_id)
);

-- Índices
CREATE INDEX idx_atendimento_servicos_atendimento ON atendimento_servicos(atendimento_id);
CREATE INDEX idx_atendimento_servicos_servico ON atendimento_servicos(servico_id);

-- Comentários
COMMENT ON TABLE atendimento_servicos IS 'Tabela associativa entre atendimentos e serviços (N:M)';
COMMENT ON COLUMN atendimento_servicos.preco_praticado IS 'Preço histórico (imutável) cobrado no momento da venda';
```

---

## 6. Tabela: PRESENCAS
```sql
CREATE TABLE presencas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    funcionario_id UUID NOT NULL,
    data DATE NOT NULL,
    presente BOOLEAN NOT NULL,
    observacao TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    -- Foreign key
    CONSTRAINT fk_presencas_funcionario FOREIGN KEY (funcionario_id)
        REFERENCES funcionarios(id)
        ON DELETE CASCADE,
    
    -- Não permitir presença duplicada
    CONSTRAINT uq_funcionario_data UNIQUE (funcionario_id, data),
    
    -- Não permitir data futura
    CONSTRAINT chk_data_nao_futura CHECK (data <= CURRENT_DATE)
);

-- Índices
CREATE INDEX idx_presencas_funcionario_data ON presencas(funcionario_id, data DESC);
CREATE INDEX idx_presencas_data ON presencas(data DESC);

-- Trigger
CREATE TRIGGER trigger_presencas_updated_at
    BEFORE UPDATE ON presencas
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Comentários
COMMENT ON TABLE presencas IS 'Controle de presença diária dos funcionários';
COMMENT ON COLUMN presencas.presente IS 'TRUE = presente, FALSE = ausente';
```

---

## 7. Tabela: VALES
```sql
CREATE TABLE vales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    funcionario_id UUID NOT NULL,
    valor DECIMAL(10,2) NOT NULL CHECK (valor > 0),
    semana_inicio DATE NOT NULL,
    semana_fim DATE NOT NULL,
    observacao TEXT,
    descontado BOOLEAN NOT NULL DEFAULT FALSE,
    data_solicitacao TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    data_desconto TIMESTAMP WITH TIME ZONE,
    autorizado_por UUID NOT NULL,
    cancelado BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    -- Foreign keys
    CONSTRAINT fk_vales_funcionario FOREIGN KEY (funcionario_id)
        REFERENCES funcionarios(id)
        ON DELETE RESTRICT,
    
    CONSTRAINT fk_vales_autorizado_por FOREIGN KEY (autorizado_por)
        REFERENCES funcionarios(id)
        ON DELETE RESTRICT,
    
    -- Constraints
    CONSTRAINT chk_semana_valida CHECK (semana_fim > semana_inicio),
    CONSTRAINT chk_data_desconto CHECK (
        (descontado = FALSE AND data_desconto IS NULL) OR
        (descontado = TRUE AND data_desconto IS NOT NULL)
    )
);

-- Índices
CREATE INDEX idx_vales_funcionario_semana ON vales(funcionario_id, semana_inicio DESC);
CREATE INDEX idx_vales_pendentes ON vales(funcionario_id, descontado, cancelado)
    WHERE descontado = FALSE AND cancelado = FALSE;
CREATE INDEX idx_vales_data_solicitacao ON vales(data_solicitacao DESC);

-- Trigger
CREATE TRIGGER trigger_vales_updated_at
    BEFORE UPDATE ON vales
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Comentários
COMMENT ON TABLE vales IS 'Registro de vales (adiantamentos) solicitados pelos funcionários';
COMMENT ON COLUMN vales.descontado IS 'Vale foi descontado no fechamento semanal';
COMMENT ON COLUMN vales.cancelado IS 'Vale foi cancelado (ex: funcionário devolveu dinheiro)';
```

---

## 8. Tabela: FECHAMENTOS_SEMANAIS
```sql
CREATE TABLE fechamentos_semanais (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    funcionario_id UUID NOT NULL,
    semana_inicio DATE NOT NULL,
    semana_fim DATE NOT NULL,
    dias_trabalhados INT NOT NULL CHECK (dias_trabalhados >= 0 AND dias_trabalhados <= 7),
    total_bruto DECIMAL(10,2) NOT NULL CHECK (total_bruto >= 0),
    total_vales DECIMAL(10,2) NOT NULL CHECK (total_vales >= 0),
    valor_liquido DECIMAL(10,2) NOT NULL,
    pago BOOLEAN NOT NULL DEFAULT FALSE,
    data_pagamento TIMESTAMP WITH TIME ZONE,
    fechado_por UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    -- Foreign keys
    CONSTRAINT fk_fechamentos_funcionario FOREIGN KEY (funcionario_id)
        REFERENCES funcionarios(id)
        ON DELETE RESTRICT,
    
    CONSTRAINT fk_fechamentos_fechado_por FOREIGN KEY (fechado_por)
        REFERENCES funcionarios(id)
        ON DELETE RESTRICT,
    
    -- Não permitir fechar mesma semana 2x
    CONSTRAINT uq_funcionario_semana UNIQUE (funcionario_id, semana_inicio),
    
    -- Constraints
    CONSTRAINT chk_semana_valida CHECK (semana_fim = semana_inicio + INTERVAL '6 days'),
    CONSTRAINT chk_valor_liquido CHECK (valor_liquido = total_bruto - total_vales),
    CONSTRAINT chk_data_pagamento CHECK (
        (pago = FALSE AND data_pagamento IS NULL) OR
        (pago = TRUE AND data_pagamento IS NOT NULL)
    )
);

-- Índices
CREATE INDEX idx_fechamentos_funcionario_semana ON fechamentos_semanais(funcionario_id, semana_inicio DESC);
CREATE INDEX idx_fechamentos_semana ON fechamentos_semanais(semana_inicio DESC);
CREATE INDEX idx_fechamentos_pendentes ON fechamentos_semanais(pago, semana_inicio DESC)
    WHERE pago = FALSE;

-- Trigger
CREATE TRIGGER trigger_fechamentos_updated_at
    BEFORE UPDATE ON fechamentos_semanais
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Comentários
COMMENT ON TABLE fechamentos_semanais IS 'Registro de folhas de pagamento semanais';
COMMENT ON COLUMN fechamentos_semanais.valor_liquido IS 'total_bruto - total_vales (calculado automaticamente)';
```

---

## 9. Tabela: AUDIT_LOG
```sql
CREATE TABLE audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID,
    acao VARCHAR(50) NOT NULL,
    tabela VARCHAR(50),
    dados_antigos JSONB,
    dados_novos JSONB,
    ip_address INET,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    
    -- Foreign key (soft - não requer user existente)
    CONSTRAINT fk_audit_usuario FOREIGN KEY (usuario_id)
        REFERENCES auth.users(id)
        ON DELETE SET NULL
);

-- Índices
CREATE INDEX idx_audit_usuario_timestamp ON audit_log(usuario_id, timestamp DESC);
CREATE INDEX idx_audit_tabela_timestamp ON audit_log(tabela, timestamp DESC);
CREATE INDEX idx_audit_acao_timestamp ON audit_log(acao, timestamp DESC);
CREATE INDEX idx_audit_timestamp ON audit_log(timestamp DESC);

-- Índice GIN para busca em JSONB
CREATE INDEX idx_audit_dados_novos ON audit_log USING gin(dados_novos);

-- Comentários
COMMENT ON TABLE audit_log IS 'Log de auditoria para rastreabilidade (LGPD compliance)';
COMMENT ON COLUMN audit_log.dados_antigos IS 'Estado anterior do registro (antes da mudança)';
COMMENT ON COLUMN audit_log.dados_novos IS 'Estado novo do registro (após a mudança)';

-- IMPORTANTE: Tabela é APPEND-ONLY (nunca UPDATE ou DELETE)
```

---

## Funções Úteis

### 1. Função: Normalizar Placa
```sql
CREATE OR REPLACE FUNCTION normalizar_placa(placa_input TEXT)
RETURNS VARCHAR(7) AS $$
BEGIN
    -- Remove espaços, traços e converte para uppercase
    RETURN UPPER(REGEXP_REPLACE(placa_input, '[^A-Z0-9]', '', 'g'));
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Exemplo de uso:
-- SELECT normalizar_placa('abc-1234'); -- Retorna: ABC1234
```

---

### 2. Função: Calcular Saldo Disponível
```sql
CREATE OR REPLACE FUNCTION calcular_saldo_disponivel(
    p_funcionario_id UUID,
    p_semana_inicio DATE
)
RETURNS DECIMAL(10,2) AS $$
DECLARE
    v_dias_trabalhados INT;
    v_valor_diaria DECIMAL(10,2);
    v_total_bruto DECIMAL(10,2);
    v_total_vales DECIMAL(10,2);
    v_saldo DECIMAL(10,2);
BEGIN
    -- Buscar valor da diária
    SELECT valor_diaria INTO v_valor_diaria
    FROM funcionarios
    WHERE id = p_funcionario_id;
    
    -- Contar dias trabalhados até agora
    SELECT COUNT(*) INTO v_dias_trabalhados
    FROM presencas
    WHERE funcionario_id = p_funcionario_id
      AND data BETWEEN p_semana_inicio AND p_semana_inicio + INTERVAL '6 days'
      AND data <= CURRENT_DATE
      AND presente = TRUE;
    
    -- Calcular bruto
    v_total_bruto := v_dias_trabalhados * v_valor_diaria;
    
    -- Somar vales não descontados
    SELECT COALESCE(SUM(valor), 0) INTO v_total_vales
    FROM vales
    WHERE funcionario_id = p_funcionario_id
      AND semana_inicio = p_semana_inicio
      AND descontado = FALSE
      AND cancelado = FALSE;
    
    -- Calcular saldo disponível
    v_saldo := v_total_bruto - v_total_vales;
    
    RETURN v_saldo;
END;
$$ LANGUAGE plpgsql;

-- Exemplo de uso:
-- SELECT calcular_saldo_disponivel('uuid-funcionario', '2025-01-06');
```

---

### 3. Função: Anonimizar Cliente (LGPD)
```sql
CREATE OR REPLACE FUNCTION anonimizar_cliente(p_cliente_id UUID)
RETURNS VOID AS $$
BEGIN
    -- Marcar como anonimizado e limpar dados pessoais
    UPDATE clientes
    SET 
        nome = NULL,
        telefone = NULL,
        modelo_carro = NULL,
        cor = NULL,
        anonimizado = TRUE,
        updated_at = NOW()
    WHERE id = p_cliente_id;
    
    -- Registrar auditoria
    INSERT INTO audit_log (
        usuario_id,
        acao,
        tabela,
        dados_novos,
        timestamp
    ) VALUES (
        auth.uid(), -- Função do Supabase
        'anonimizar_cliente',
        'clientes',
        jsonb_build_object('cliente_id', p_cliente_id),
        NOW()
    );
    
    -- Nota: Histórico financeiro (atendimentos) é PRESERVADO
    -- conforme obrigação fiscal (5 anos)
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Exemplo de uso:
-- SELECT anonimizar_cliente('uuid-cliente');
```

---

### 4. Trigger Function: Audit Log Automático
```sql
CREATE OR REPLACE FUNCTION log_audit_changes()
RETURNS TRIGGER AS $$
BEGIN
    -- Registrar UPDATE
    IF (TG_OP = 'UPDATE') THEN
        INSERT INTO audit_log (
            usuario_id,
            acao,
            tabela,
            dados_antigos,
            dados_novos,
            timestamp
        ) VALUES (
            auth.uid(),
            'update_' || TG_TABLE_NAME,
            TG_TABLE_NAME,
            to_jsonb(OLD),
            to_jsonb(NEW),
            NOW()
        );
        RETURN NEW;
    
    -- Registrar DELETE
    ELSIF (TG_OP = 'DELETE') THEN
        INSERT INTO audit_log (
            usuario_id,
            acao,
            tabela,
            dados_antigos,
            timestamp
        ) VALUES (
            auth.uid(),
            'delete_' || TG_TABLE_NAME,
            TG_TABLE_NAME,
            to_jsonb(OLD),
            NOW()
        );
        RETURN OLD;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Aplicar trigger em tabelas críticas
CREATE TRIGGER trigger_audit_fechamentos
    AFTER UPDATE OR DELETE ON fechamentos_semanais
    FOR EACH ROW
    EXECUTE FUNCTION log_audit_changes();

CREATE TRIGGER trigger_audit_vales
    AFTER UPDATE OR DELETE ON vales
    FOR EACH ROW
    EXECUTE FUNCTION log_audit_changes();
```

---

## Views Úteis

### 1. View: Atendimentos com Detalhes
```sql
CREATE OR REPLACE VIEW v_atendimentos_detalhados AS
SELECT 
    a.id,
    a.data_hora,
    a.placa,
    a.status,
    a.valor_total,
    a.forma_pagamento,
    a.observacoes,
    a.foto_antes_url,
    a.foto_depois_url,
    
    -- Funcionário
    f.nome AS funcionario_nome,
    f.id AS funcionario_id,
    
    -- Cliente
    c.nome AS cliente_nome,
    c.telefone AS cliente_telefone,
    c.modelo_carro,
    c.cor,
    
    -- Serviços (array agregado)
    ARRAY_AGG(
        jsonb_build_object(
            'servico_id', s.id,
            'servico_nome', s.nome,
            'preco_praticado', ast.preco_praticado
        )
    ) AS servicos
    
FROM atendimentos a
JOIN funcionarios f ON f.id = a.funcionario_id
LEFT JOIN clientes c ON c.id = a.cliente_id
LEFT JOIN atendimento_servicos ast ON ast.atendimento_id = a.id
LEFT JOIN servicos s ON s.id = ast.servico_id
GROUP BY a.id, f.id, f.nome, c.nome, c.telefone, c.modelo_carro, c.cor;

-- Uso:
-- SELECT * FROM v_atendimentos_detalhados WHERE status = 'concluido';
```

---

### 2. View: Resumo Semanal por Funcionário
```sql
CREATE OR REPLACE VIEW v_resumo_semanal AS
SELECT 
    f.id AS funcionario_id,
    f.nome AS funcionario_nome,
    f.valor_diaria,
    DATE_TRUNC('week', p.data)::DATE AS semana_inicio,
    COUNT(*) FILTER (WHERE p.presente = TRUE) AS dias_trabalhados,
    COUNT(*) FILTER (WHERE p.presente = TRUE) * f.valor_diaria AS total_bruto,
    COALESCE(SUM(v.valor) FILTER (WHERE v.descontado = FALSE AND v.cancelado = FALSE), 0) AS total_vales,
    (COUNT(*) FILTER (WHERE p.presente = TRUE) * f.valor_diaria) - 
        COALESCE(SUM(v.valor) FILTER (WHERE v.descontado = FALSE AND v.cancelado = FALSE), 0) AS saldo_liquido
FROM funcionarios f
LEFT JOIN presencas p ON p.funcionario_id = f.id
LEFT JOIN vales v ON v.funcionario_id = f.id 
    AND v.semana_inicio = DATE_TRUNC('week', p.data)::DATE
WHERE f.status = 'ativo'
    AND p.data >= DATE_TRUNC('week', CURRENT_DATE)
GROUP BY f.id, f.nome, f.valor_diaria, DATE_TRUNC('week', p.data);

-- Uso:
-- SELECT * FROM v_resumo_semanal WHERE semana_inicio = '2025-01-06';
```

---

## Dados de Exemplo (Seeds)
```sql
-- Inserir serviços padrão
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
('Estacionamento Mensal', 'Mensalidade de estacionamento', 300.00, 'estacionamento');

-- Inserir funcionário exemplo (requer user_id do Supabase Auth)
-- INSERT INTO funcionarios (user_id, nome, telefone, valor_diaria, status)
-- VALUES ('uuid-from-auth', 'João Silva', '(11) 98765-4321', 100.00, 'ativo');
```

---

## Manutenção e Otimização

### Vacuum e Analyze (Periódico)
```sql
-- Executar semanalmente
VACUUM ANALYZE atendimentos;
VACUUM ANALYZE presencas;
VACUUM ANALYZE vales;

-- Vacuum full (mensal, em horário de baixo tráfego)
VACUUM FULL atendimentos;
```

### Reindexação (Mensal)
```sql
REINDEX TABLE atendimentos;
REINDEX TABLE presencas;
```

### Verificar Tamanho das Tabelas
```sql
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

---