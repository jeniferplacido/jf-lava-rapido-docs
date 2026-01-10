---
sidebar_position: 3
last_update:
  date: 2026-01-06
  author: Jenifer
---

# Row Level Security (RLS) Policies

Políticas de segurança a nível de linha para controle de acesso granular.

---

## Conceitos de RLS

**Row Level Security (RLS)** é uma funcionalidade do PostgreSQL que permite restringir quais linhas um usuário pode acessar em uma tabela.

**Benefícios:**
- ✅ Segurança no banco de dados (não apenas na aplicação)
- ✅ Proteção mesmo se a API for bypassada
- ✅ Supabase usa RLS nativamente
- ✅ Políticas declarativas e auditáveis

---

## Configuração Inicial
```sql
-- Habilitar RLS em todas as tabelas
ALTER TABLE funcionarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE atendimentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE servicos ENABLE ROW LEVEL SECURITY;
ALTER TABLE atendimento_servicos ENABLE ROW LEVEL SECURITY;
ALTER TABLE presencas ENABLE ROW LEVEL SECURITY;
ALTER TABLE vales ENABLE ROW LEVEL SECURITY;
ALTER TABLE fechamentos_semanais ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
```

---

## Funções Auxiliares
```sql
-- Verificar se usuário é admin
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

-- Verificar se usuário é funcionário
CREATE OR REPLACE FUNCTION is_funcionario()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM funcionarios
        WHERE user_id = auth.uid()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Pegar ID do funcionário logado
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
```

---

## Políticas por Tabela

### 1. FUNCIONARIOS
```sql
-- Admin: acesso total
CREATE POLICY "Admin tem acesso total a funcionarios"
ON funcionarios
FOR ALL
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- Funcionário: ver apenas próprios dados
CREATE POLICY "Funcionario ve proprios dados"
ON funcionarios
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Funcionário: atualizar apenas próprios dados (exceto valor_diaria e status)
CREATE POLICY "Funcionario atualiza proprios dados"
ON funcionarios
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (
    user_id = auth.uid() AND
    valor_diaria = (SELECT valor_diaria FROM funcionarios WHERE id = funcionarios.id) AND
    status = (SELECT status FROM funcionarios WHERE id = funcionarios.id)
);
```

---

### 2. CLIENTES
```sql
-- Admin: acesso total
CREATE POLICY "Admin tem acesso total a clientes"
ON clientes
FOR ALL
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- Funcionário: ler todos clientes (para buscar histórico)
CREATE POLICY "Funcionario le todos clientes"
ON clientes
FOR SELECT
TO authenticated
USING (is_funcionario());

-- Funcionário: criar/atualizar clientes
CREATE POLICY "Funcionario cria e atualiza clientes"
ON clientes
FOR INSERT
TO authenticated
WITH CHECK (is_funcionario());

CREATE POLICY "Funcionario atualiza clientes"
ON clientes
FOR UPDATE
TO authenticated
USING (is_funcionario())
WITH CHECK (is_funcionario());

-- IMPORTANTE: Apenas admin pode anonimizar (LGPD)
-- Feito via função SECURITY DEFINER
```

---

### 3. SERVICOS
```sql
-- Admin: acesso total
CREATE POLICY "Admin tem acesso total a servicos"
ON servicos
FOR ALL
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- Funcionário: apenas ler serviços ativos
CREATE POLICY "Funcionario le servicos ativos"
ON servicos
FOR SELECT
TO authenticated
USING (is_funcionario() AND ativo = TRUE);
```

---

### 4. ATENDIMENTOS
```sql
-- Admin: acesso total
CREATE POLICY "Admin tem acesso total a atendimentos"
ON atendimentos
FOR ALL
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- Funcionário: criar atendimentos (vinculado a si mesmo)
CREATE POLICY "Funcionario cria atendimentos"
ON atendimentos
FOR INSERT
TO authenticated
WITH CHECK (
    is_funcionario() AND
    funcionario_id = get_funcionario_id()
);

-- Funcionário: ler todos atendimentos (para buscar histórico por placa)
CREATE POLICY "Funcionario le todos atendimentos"
ON atendimentos
FOR SELECT
TO authenticated
USING (is_funcionario());

-- Funcionário: atualizar apenas próprios atendimentos
CREATE POLICY "Funcionario atualiza proprios atendimentos"
ON atendimentos
FOR UPDATE
TO authenticated
USING (
    is_funcionario() AND
    funcionario_id = get_funcionario_id()
)
WITH CHECK (
    funcionario_id = get_funcionario_id()
);

-- Funcionário: NÃO pode deletar atendimentos
-- (apenas admin via aplicação)
```

---

### 5. ATENDIMENTO_SERVICOS
```sql
-- Admin: acesso total
CREATE POLICY "Admin tem acesso total a atendimento_servicos"
ON atendimento_servicos
FOR ALL
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- Funcionário: criar serviços para próprio atendimento
CREATE POLICY "Funcionario cria servicos para atendimento"
ON atendimento_servicos
FOR INSERT
TO authenticated
WITH CHECK (
    is_funcionario() AND
    EXISTS (
        SELECT 1 FROM atendimentos
        WHERE id = atendimento_id
        AND funcionario_id = get_funcionario_id()
    )
);

-- Funcionário: ler todos (para exibir histórico)
CREATE POLICY "Funcionario le atendimento_servicos"
ON atendimento_servicos
FOR SELECT
TO authenticated
USING (is_funcionario());
```

---

### 6. PRESENCAS
```sql
-- Admin: acesso total
CREATE POLICY "Admin tem acesso total a presencas"
ON presencas
FOR ALL
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- Funcionário: ver apenas próprias presenças
CREATE POLICY "Funcionario ve proprias presencas"
ON presencas
FOR SELECT
TO authenticated
USING (
    is_funcionario() AND
    funcionario_id = get_funcionario_id()
);

-- Funcionário: NÃO pode criar/editar próprias presenças
-- (apenas admin marca presença)
```

---

### 7. VALES
```sql
-- Admin: acesso total
CREATE POLICY "Admin tem acesso total a vales"
ON vales
FOR ALL
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- Funcionário: ver apenas próprios vales
CREATE POLICY "Funcionario ve proprios vales"
ON vales
FOR SELECT
TO authenticated
USING (
    is_funcionario() AND
    funcionario_id = get_funcionario_id()
);

-- Funcionário: criar solicitação de vale (MVP futuro)
-- Por enquanto, apenas admin registra vales
```

---

### 8. FECHAMENTOS_SEMANAIS
```sql
-- Admin: acesso total
CREATE POLICY "Admin tem acesso total a fechamentos"
ON fechamentos_semanais
FOR ALL
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

-- Funcionário: ver apenas próprios fechamentos
CREATE POLICY "Funcionario ve proprios fechamentos"
ON fechamentos_semanais
FOR SELECT
TO authenticated
USING (
    is_funcionario() AND
    funcionario_id = get_funcionario_id()
);

-- Funcionário: NÃO pode criar/editar fechamentos
-- (apenas admin fecha semana)
```

---

### 9. AUDIT_LOG
```sql
-- Admin: ler tudo
CREATE POLICY "Admin le audit_log"
ON audit_log
FOR SELECT
TO authenticated
USING (is_admin());

-- Sistema: inserir sempre (SECURITY DEFINER nas funções)
CREATE POLICY "Sistema insere audit_log"
ON audit_log
FOR INSERT
TO authenticated
WITH CHECK (TRUE);

-- NINGUÉM pode atualizar ou deletar audit_log
-- (append-only table)
```

---

## Resumo de Permissões

| Tabela | Admin | Funcionário |
|--------|-------|-------------|
| **funcionarios** | CRUD completo | R (próprio), U (próprio, limitado) |
| **clientes** | CRUD completo | R (todos), CU (todos) |
| **servicos** | CRUD completo | R (apenas ativos) |
| **atendimentos** | CRUD completo | C (próprio), R (todos), U (próprio) |
| **atendimento_servicos** | CRUD completo | C (próprio atend), R (todos) |
| **presencas** | CRUD completo | R (próprio) |
| **vales** | CRUD completo | R (próprio) |
| **fechamentos_semanais** | CRUD completo | R (próprio) |
| **audit_log** | R (tudo) | - |

**Legenda:**
- C = Create (INSERT)
- R = Read (SELECT)
- U = Update (UPDATE)
- D = Delete (DELETE)

---

## Testes de RLS

### Setup de Teste
```sql
-- Criar usuário de teste (admin)
INSERT INTO auth.users (id, email, user_metadata)
VALUES (
    'admin-uuid',
    'admin@jflavarapido.com',
    '{"role": "admin"}'::jsonb
);

-- Criar usuário de teste (funcionário)
INSERT INTO auth.users (id, email)
VALUES (
    'func-uuid',
    'funcionario@jflavarapido.com'
);

INSERT INTO funcionarios (user_id, nome, valor_diaria)
VALUES ('func-uuid', 'João Silva', 100.00);
```

---

### Teste 1: Funcionário NÃO pode ver outros funcionários
```sql
-- Conectar como funcionário
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub = 'func-uuid';

-- Deve retornar apenas 1 linha (próprio registro)
SELECT COUNT(*) FROM funcionarios;
-- Esperado: 1

-- Tentar ver dados de outro funcionário
SELECT * FROM funcionarios WHERE user_id != 'func-uuid';
-- Esperado: 0 linhas
```

---

### Teste 2: Funcionário NÃO pode criar atendimento para outro
```sql
-- Conectar como funcionário
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub = 'func-uuid';

-- Tentar criar atendimento para outro funcionário
INSERT INTO atendimentos (
    funcionario_id,
    placa,
    valor_total,
    forma_pagamento
) VALUES (
    'outro-funcionario-uuid', -- OUTRO funcionário
    'ABC1234',
    100.00,
    'pix'
);
-- Esperado: ERROR (violação de política RLS)
```

---

### Teste 3: Admin pode ver tudo
```sql
-- Conectar como admin
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub = 'admin-uuid';

-- Deve retornar TODAS as linhas
SELECT COUNT(*) FROM funcionarios;
-- Esperado: N (todos)

SELECT COUNT(*) FROM atendimentos;
-- Esperado: N (todos)
```

---

### Teste 4: Funcionário pode ver histórico de cliente (qualquer)
```sql
-- Conectar como funcionário
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub = 'func-uuid';

-- Buscar atendimentos de uma placa (mesmo de outro funcionário)
SELECT COUNT(*)
FROM atendimentos
WHERE placa = 'XYZ9999'
  AND funcionario_id != get_funcionario_id();
-- Esperado: N (pode ver histórico de qualquer cliente)
```

---

## Debugging de RLS

### Ver políticas ativas
```sql
SELECT
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

---

### Desabilitar RLS temporariamente (desenvolvimento)
```sql
-- ⚠️ APENAS EM DESENVOLVIMENTO!
ALTER TABLE funcionarios DISABLE ROW LEVEL SECURITY;

-- Re-habilitar
ALTER TABLE funcionarios ENABLE ROW LEVEL SECURITY;
```

---

### Testar política específica
```sql
-- Executar query como usuário específico
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub = 'user-uuid';

-- Sua query aqui
SELECT * FROM atendimentos;

-- Reset
RESET ROLE;
```

---

## Boas Práticas

### 1. Service Role Key

**⚠️ CUIDADO:** Service Role Key bypassa RLS!
```typescript
// ❌ NUNCA fazer isso no frontend
const supabase = createClient(url, SERVICE_KEY); // Expõe tudo!

// ✅ Usar Service Key apenas no backend quando necessário
const supabaseAdmin = createClient(url, SERVICE_KEY);
// Usar apenas em operações administrativas controladas
```

---

### 2. Testar Políticas
```sql
-- Sempre testar políticas após criação
-- Simular diferentes usuários e verificar acesso

-- Teste como admin
SET LOCAL request.jwt.claim.sub = 'admin-uuid';
-- ... queries ...

-- Teste como funcionário
SET LOCAL request.jwt.claim.sub = 'func-uuid';
-- ... queries ...

-- Teste como anônimo (não autenticado)
SET LOCAL ROLE anon;
-- ... queries ...
```

---

### 3. Logs de Violação
```sql
-- Criar função para logar tentativas de violação
CREATE OR REPLACE FUNCTION log_rls_violation()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO audit_log (
        usuario_id,
        acao,
        tabela,
        dados_novos,
        timestamp
    ) VALUES (
        auth.uid(),
        'rls_violation_attempt',
        TG_TABLE_NAME,
        jsonb_build_object(
            'operation', TG_OP,
            'attempted_data', to_jsonb(NEW)
        ),
        NOW()
    );
    
    RETURN NULL; -- Bloqueia operação
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

## Performance de RLS

### Impacto em Queries

RLS adiciona `WHERE` clause automático:
```sql
-- Query original
SELECT * FROM atendimentos;

-- Com RLS (funcionário)
SELECT * FROM atendimentos
WHERE funcionario_id = get_funcionario_id();
-- Usar índice: idx_atendimentos_funcionario_data
```

### Otimizações
```sql
-- Criar índices para suportar políticas RLS
CREATE INDEX idx_atendimentos_funcionario 
ON atendimentos(funcionario_id)
WHERE funcionario_id IS NOT NULL;

CREATE INDEX idx_presencas_funcionario
ON presencas(funcionario_id);
```

---