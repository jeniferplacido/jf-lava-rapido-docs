---
sidebar_position: 6
last_update:
  date: 2026-01-06
  author: Jenifer
---

# UC005 - Fechar Folha Semanal

:::danger Caso de Uso Crítico
Funcionalidade financeira mais importante. Erro aqui afeta pagamentos!
:::

---

## Metadados

| Atributo | Valor |
|----------|-------|
| **ID** | UC005 |
| **Nome** | Fechar Folha de Pagamento Semanal |
| **Ator Principal** | Administrador (Jenifer/Filipe) |
| **Atores Secundários** | Sistema (cálculos complexos) |
| **Prioridade** | 🔴 Crítica |
| **Complexidade** | Alta |
| **Frequência** | 1x/semana (sexta-feira) |
| **Tempo Médio** | 5-10 minutos |

---

## Descrição

**Objetivo:**  
Admin calcula e registra folha de pagamento semanal de todos os funcionários, descontando vales automaticamente.

**Pré-condições:**
- [x] Admin autenticado no painel web
- [x] É final de semana (sábado/domingo) ou posterior
- [x] Presenças da semana foram marcadas
- [x] Vales da semana foram registrados
- [x] Semana ainda não foi fechada

**Pós-condições:**
- [x] Fechamento registrado no banco com valores exatos
- [x] Vales marcados como "descontados"
- [x] Folha de pagamento gerada (visualização/PDF)
- [x] Funcionários podem ver histórico no app
- [x] Semana fica arquivada (read-only)
- [x] Admin sabe exatamente quanto pagar

---

## Fluxo Principal
```mermaid
sequenceDiagram
    participant A as Admin
    participant P as Painel Web
    participant API as Backend
    participant DB as Banco de Dados
    
    A->>P: 1. Acessa "Fechar Semana"
    P->>API: 2. GET /fechamentos/preview-semana-atual
    API->>DB: 3. Busca presenças da semana
    DB-->>API: 4. Presenças
    API->>DB: 5. Busca vales não descontados
    DB-->>API: 6. Vales
    API->>API: 7. Calcula valores para cada funcionário
    API-->>P: 8. Preview do fechamento
    P->>A: 9. Exibe tabela com valores
    
    A->>P: 10. Revisa todos os valores
    A->>P: 11. Corrige se necessário (editar presença)
    A->>P: 12. Clica "Confirmar e Fechar Semana"
    
    P->>A: 13. Modal de confirmação final
    A->>P: 14. Digita senha para confirmar
    A->>P: 15. Confirma fechamento
    
    P->>API: 16. POST /fechamentos/executar
    API->>DB: 17. BEGIN TRANSACTION
    
    API->>DB: 18. INSERT INTO fechamentos_semanais (para cada func)
    API->>DB: 19. UPDATE vales SET descontado=true
    API->>DB: 20. INSERT INTO audit_log
    
    API->>DB: 21. COMMIT TRANSACTION
    DB-->>API: 22. Sucesso
    API-->>P: 23. Fechamento concluído
    
    P->>A: 24. ✅ Sucesso + Opção de gerar PDF
    P->>A: 25. Exibe resumo do fechamento
```

---

## Interface: Tela de Fechamento
```
┌────────────────────────────────────────────────────────────────────────────┐
│  JF Lava-Rápido > Fechar Semana                                            │
├────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Fechamento Semanal: 06/01/2025 a 12/01/2025                              │
│                                                                             │
│  ⚠️ Esta operação não pode ser desfeita após confirmação                   │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐ │
│  │ Funcionário     Dias  Diária   Bruto    Vales    Líquido   Status   │ │
│  ├──────────────────────────────────────────────────────────────────────┤ │
│  │ João Silva       5    R$ 100  R$ 500  R$ 150   R$ 350,00  [ Pagar ] │ │
│  │                                                                       │ │
│  │ Maria Santos     5    R$ 100  R$ 500  R$  80   R$ 420,00  [ Pagar ] │ │
│  │                                                                       │ │
│  │ Pedro Costa      4    R$  90  R$ 360  R$   0   R$ 360,00  [ Pagar ] │ │
│  │                                                                       │ │
│  │ Ana Lima         5    R$ 100  R$ 500  R$ 200   R$ 300,00  [ Pagar ] │ │
│  └──────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────┐       │
│  │  Resumo do Fechamento                                          │       │
│  │  ─────────────────────────────────────────────────────────     │       │
│  │  Total Bruto:          R$ 1.860,00                             │       │
│  │  Total Vales:          R$   430,00                             │       │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │       │
│  │  💰 Total a Pagar:     R$ 1.430,00                             │       │
│  │                                                                 │       │
│  │  • 4 funcionários                                              │       │
│  │  • 19 dias trabalhados (total)                                 │       │
│  │  • Média: 4.75 dias/funcionário                                │       │
│  └────────────────────────────────────────────────────────────────┘       │
│                                                                             │
│  [◀ Voltar]  [💾 Salvar Preview]  [✓ Confirmar e Fechar Semana]          │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## Fluxo Detalhado

### 1-9. Preview do Fechamento

**Passos:**
1. Admin acessa menu "Fechar Semana"
2. Sistema valida:
   - É domingo ou posterior? ✅
   - Semana já fechada? ❌
3. Sistema busca todas as presenças da semana
4. Sistema busca todos os vales não descontados
5. Sistema calcula para cada funcionário ativo:
```javascript
   const calcularFechamento = async (funcionario, semana) => {
     // 1. Dias trabalhados
     const presencas = await buscarPresencas(funcionario.id, semana);
     const dias_trabalhados = presencas.filter(p => p.presente).length;
     
     // 2. Valor bruto
     const total_bruto = dias_trabalhados * funcionario.valor_diaria;
     
     // 3. Vales da semana
     const vales = await buscarVales(funcionario.id, semana);
     const total_vales = vales
       .filter(v => !v.descontado && !v.cancelado)
       .reduce((sum, v) => sum + v.valor, 0);
     
     // 4. Valor líquido
     const valor_liquido = total_bruto - total_vales;
     
     return {
       funcionario_id: funcionario.id,
       funcionario_nome: funcionario.nome,
       dias_trabalhados,
       valor_diaria: funcionario.valor_diaria,
       total_bruto,
       total_vales,
       valor_liquido,
       detalhes_presencas: presencas,
       detalhes_vales: vales
     };
   };
```
6. Sistema gera preview completo
7. Sistema exibe tabela formatada

**Validações Automáticas:**
- [ ] Todos funcionários têm pelo menos 1 presença marcada
- [ ] Nenhum funcionário com saldo negativo extremo (> R$ 1.000)
- [ ] Não há presenças duplicadas
- [ ] Valores calculados corretamente

---

### 10-12. Revisão e Correção

**Passos:**
10. Admin revisa linha por linha
11. Se detectar erro (ex: falta não marcada):
    - Admin clica em "Editar" na linha do funcionário
    - Sistema abre modal com detalhes da semana
    - Admin corrige presença ou vale
    - Sistema recalcula automaticamente
    - Preview atualiza em tempo real
12. Quando tudo estiver correto, admin clica "Confirmar e Fechar Semana"

**Ações na Linha do Funcionário:**
```
João Silva  [Ver Detalhes]  [Editar Presença]  [Ver Vales]
```

**Modal de Detalhes:**
```
┌─────────────────────────────────────────────────┐
│  Detalhes - João Silva                         │
├─────────────────────────────────────────────────┤
│                                                 │
│  PRESENÇAS DA SEMANA                            │
│  ☑ Seg 06/01                                    │
│  ☑ Ter 07/01                                    │
│  ☑ Qua 08/01                                    │
│  ☑ Qui 09/01                                    │
│  ☑ Sex 10/01                                    │
│  ☐ Sáb 11/01                                    │
│  ☐ Dom 12/01                                    │
│                                                 │
│  VALES DA SEMANA                                │
│  • 08/01 - R$ 50,00 - "Compras"                │
│  • 10/01 - R$ 100,00 - "Emergência"            │
│                                                 │
│  CÁLCULO                                        │
│  5 dias × R$ 100 = R$ 500,00 (bruto)          │
│  - R$ 150,00 (vales)                           │
│  = R$ 350,00 (líquido)                         │
│                                                 │
│  [Fechar]                                       │
└─────────────────────────────────────────────────┘
```

---

### 13-15. Confirmação Final

**Passos:**
13. Sistema exibe modal de confirmação crítica:
```
    ┌─────────────────────────────────────────────────┐
    │  ⚠️ Confirmar Fechamento Semanal               │
    ├─────────────────────────────────────────────────┤
    │                                                 │
    │  Você está prestes a fechar a folha de         │
    │  pagamento da semana de 06/01 a 12/01.         │
    │                                                 │
    │  Esta ação:                                     │
    │  • Registrará R$ 1.430,00 a pagar              │
    │  • Descontará 430,00 em vales                  │
    │  • Será IRREVERSÍVEL após confirmação          │
    │                                                 │
    │  Para confirmar, digite sua senha:             │
    │  [••••••••]                                     │
    │                                                 │
    │  [Cancelar]            [Confirmar Fechamento]  │
    └─────────────────────────────────────────────────┘
```
14. Admin digita senha (segurança extra)
15. Admin clica "Confirmar Fechamento"

**Por que senha?**
- Evita fechamento acidental
- Confirma que é realmente o admin
- Operação crítica financeira

---

### 16-23. Execução do Fechamento

**Transação Atômica:**
```javascript
async function executarFechamento(semana, calculosPreviews, admin_id) {
  // Início da transação
  const { data, error } = await supabase.rpc('fechar_semana_transaction', {
    p_semana_inicio: semana.inicio,
    p_semana_fim: semana.fim,
    p_fechamentos: calculosPreviews,
    p_admin_id: admin_id
  });
  
  if (error) throw error;
  return data;
}

// Stored Procedure no PostgreSQL
CREATE OR REPLACE FUNCTION fechar_semana_transaction(
  p_semana_inicio DATE,
  p_semana_fim DATE,
  p_fechamentos JSONB,
  p_admin_id UUID
) RETURNS JSON AS $$
DECLARE
  v_fechamento JSONB;
  v_vale_ids UUID[];
  v_result JSON;
BEGIN
  -- Verificar se já fechou
  IF EXISTS (
    SELECT 1 FROM fechamentos_semanais 
    WHERE semana_inicio = p_semana_inicio
  ) THEN
    RAISE EXCEPTION 'Semana já foi fechada';
  END IF;
  
  -- Para cada funcionário
  FOR v_fechamento IN SELECT * FROM jsonb_array_elements(p_fechamentos)
  LOOP
    -- Inserir fechamento
    INSERT INTO fechamentos_semanais (
      funcionario_id,
      semana_inicio,
      semana_fim,
      dias_trabalhados,
      total_bruto,
      total_vales,
      valor_liquido,
      data_pagamento,
      pago,
      fechado_por,
      created_at
    ) VALUES (
      (v_fechamento->>'funcionario_id')::UUID,
      p_semana_inicio,
      p_semana_fim,
      (v_fechamento->>'dias_trabalhados')::INTEGER,
      (v_fechamento->>'total_bruto')::DECIMAL,
      (v_fechamento->>'total_vales')::DECIMAL,
      (v_fechamento->>'valor_liquido')::DECIMAL,
      NULL, -- data_pagamento preenchido quando pagar
      false, -- pago = false inicialmente
      p_admin_id,
      NOW()
    );
    
    -- Marcar vales como descontados
    UPDATE vales SET
      descontado = true,
      data_desconto = NOW()
    WHERE funcionario_id = (v_fechamento->>'funcionario_id')::UUID
      AND semana_inicio = p_semana_inicio
      AND descontado = false
      AND cancelado = false;
  END LOOP;
  
  -- Log de auditoria
  INSERT INTO audit_log (
    usuario_id,
    acao,
    tabela,
    dados_novos,
    timestamp
  ) VALUES (
    p_admin_id,
    'fechar_semana',
    'fechamentos_semanais',
    jsonb_build_object(
      'semana_inicio', p_semana_inicio,
      'semana_fim', p_semana_fim,
      'total_funcionarios', jsonb_array_length(p_fechamentos),
      'valor_total', (
        SELECT SUM((f->>'valor_liquido')::DECIMAL)
        FROM jsonb_array_elements(p_fechamentos) f
      )
    ),
    NOW()
  );
  
  -- Retornar resumo
  SELECT jsonb_build_object(
    'sucesso', true,
    'fechamentos_criados', jsonb_array_length(p_fechamentos),
    'vales_descontados', (
      SELECT COUNT(*) FROM vales
      WHERE semana_inicio = p_semana_inicio AND descontado = true
    )
  ) INTO v_result;
  
  RETURN v_result;
END;
$$ LANGUAGE plpgsql;
```

**Garantias da Transação:**
- ✅ Se qualquer operação falhar, TUDO é revertido (rollback)
- ✅ Dados consistentes sempre
- ✅ Não há "meio fechamento"

---

### 24-25. Sucesso e Próximos Passos

**Feedback:**
```javascript
// Toast de sucesso
showToast({
  message: '✅ Folha semanal fechada com sucesso!',
  duration: 5000,
  type: 'success'
});

// Confetti animation 🎉
triggerConfetti();

// Exibir resumo
exibirResumoFechamento({
  semana: '06/01 - 12/01',
  total_pago: 'R$ 1.430,00',
  funcionarios: 4,
  vales_descontados: 430.00
});
```

**Tela de Sucesso:**
```
┌─────────────────────────────────────────────────┐
│  ✅ Fechamento Concluído!                      │
├─────────────────────────────────────────────────┤
│                                                 │
│  Semana: 06/01 a 12/01/2025                    │
│  Total a Pagar: R$ 1.430,00                    │
│                                                 │
│  ┌───────────────────────────────────────────┐ │
│  │  Próximos Passos:                         │ │
│  │                                            │ │
│  │  1. Gerar PDF da folha                    │ │
│  │     [📄 Gerar PDF]                        │ │
│  │                                            │ │
│  │  2. Pagar funcionários (sexta-feira)      │ │
│  │     [💰 Marcar como Pago]                 │ │
│  │                                            │ │
│  │  3. Ver histórico de fechamentos          │ │
│  │     [📊 Ver Histórico]                    │ │
│  └───────────────────────────────────────────┘ │
│                                                 │
│  [Voltar para Controle Semanal]                │
└─────────────────────────────────────────────────┘
```

---

## Fluxos Alternativos

### FA1 - Marcar Pagamentos Individualmente

**Quando:** Após fechamento, ao longo da semana

**Fluxo:**
1. Admin acessa "Fechamentos" → Semana fechada
2. Sistema exibe lista de funcionários com status:
```
   João Silva    R$ 350,00  [ ] Pago
   Maria Santos  R$ 420,00  [✓] Pago
   Pedro Costa   R$ 360,00  [ ] Pago
   Ana Lima      R$ 300,00  [ ] Pago
```
3. Admin marca checkbox conforme paga cada um
4. Sistema registra `data_pagamento` e `pago = true`
5. Quando todos marcados, semana fica 100% paga

**Ou Marcar Todos de Uma Vez:**
```
[✓ Marcar Todos como Pagos]
```

---

### FA2 - Gerar PDF da Folha

**Quando:** Após fechamento

**Fluxo:**
1. Admin clica "Gerar PDF"
2. Sistema gera documento formatado:
```
   ═══════════════════════════════════════════
         JF LAVA-RÁPIDO - FOLHA DE PAGAMENTO
   ═══════════════════════════════════════════
   
   Semana: 06/01/2025 a 12/01/2025
   Gerado em: 13/01/2025 às 10:30
   Responsável: Jenifer
   
   ┌──────────────────────────────────────────┐
   │ Funcionário      Dias  Bruto     Líquido │
   ├──────────────────────────────────────────┤
   │ João Silva        5   R$ 500   R$ 350   │
   │ Maria Santos      5   R$ 500   R$ 420   │
   │ Pedro Costa       4   R$ 360   R$ 360   │
   │ Ana Lima          5   R$ 500   R$ 300   │
   └──────────────────────────────────────────┘
   
   TOTAL A PAGAR: R$ 1.430,00
   
   ___________________    ___________________
   Assinatura Admin        Data
```
3. Sistema permite:
   - 💾 Download do PDF
   - 🖨️ Imprimir direto
   - 📧 Enviar por email

---

### FA3 - Adiar Fechamento (Pré-Preview)

**Quando:** Admin percebe que faltam dados

**Fluxo:**
1. Admin acessa "Fechar Semana"
2. Sistema mostra preview
3. Admin nota: "Esqueci de marcar presença de quinta!"
4. Admin clica "Voltar" ou [X]
5. Admin corrige presença
6. Admin retorna quando estiver tudo certo
7. Preview recalcula automaticamente

---

### FA4 - Funcionário com Saldo Negativo

**Quando:** Funcionário deve para a empresa

**Fluxo:**
1. Preview calcula: João tem saldo de -R$ 50 (mais vales que dias)
2. Sistema exibe alerta na linha:
```
   João Silva  3 dias  R$ 300  R$ 350  -R$ 50,00 ⚠️
```
3. Admin decide:
   - **Opção A:** Funcionário fica devendo, zera o pagamento
   - **Opção B:** Desconta da próxima semana
   - **Opção C:** Negocia e cancela vale excedente
4. Sistema permite fechar mesmo com negativo
5. Registra observação: "Funcionário ficou devendo R$ 50"

**Decisão de Produto (MVP):**
- Sistema permite fechar com negativo
- Admin resolve manualmente com funcionário
- Dívida não rola automaticamente para próxima semana

---

## Fluxos de Exceção

### FE1 - Tentar Fechar Antes do Domingo

**Quando:** Admin tenta fechar na quinta-feira

**Fluxo:**
1. Admin acessa "Fechar Semana"
2. Sistema detecta: `hoje < domingo_da_semana`
3. Sistema exibe alerta:
```
   ⚠️ Semana Incompleta
   
   Hoje é Quinta, 09/01.
   A semana só termina em Domingo, 12/01.
   
   Deseja ver preview antecipado?
   (Não será possível fechar até domingo)
   
   [Cancelar]  [Ver Preview]
```
4. Se admin escolher "Ver Preview":
   - Sistema mostra cálculo parcial
   - Botão "Fechar Semana" fica desabilitado
   - Mensagem: "Disponível a partir de 12/01"

---

### FE2 - Semana Já Fechada

**Quando:** Admin tenta fechar novamente

**Fluxo:**
1. Admin acessa "Fechar Semana"
2. Sistema consulta `fechamentos_semanais`
3. Detecta registro existente para a semana
4. Sistema exibe:
```
   ℹ️ Semana Já Fechada
   
   Esta semana foi fechada em:
   13/01/2025 às 10:30 por Jenifer
   
   Total pago: R$ 1.430,00
   Status: 2/4 funcionários pagos
   
   [Ver Fechamento]  [Voltar]
```
5. Admin pode visualizar mas não pode alterar

---

### FE3 - Falta Marcar Presenças

**Quando:** Admin não marcou todos os dias

**Fluxo:**
1. Admin acessa "Fechar Semana"
2. Sistema valida presenças
3. Detecta: "Faltam 2 dias sem marcação"
4. Sistema exibe alerta:
```
   ⚠️ Presenças Incompletas
   
   Dias sem marcação de presença:
   • Quinta, 09/01
   • Sexta, 10/01
   
   Marque as presenças antes de fechar.
   
   [Ir para Controle Semanal]  [Fechar Mesmo Assim]
```
5. Admin decide:
   - **Recomendado:** Corrigir presenças primeiro
   - **Permitido:** Fechar considerando dias como ausentes

---

### FE4 - Erro na Transação

**Quando:** Falha no banco durante fechamento

**Fluxo:**
1. Admin confirma fechamento
2. Backend inicia transação
3. Ocorre erro (ex: banco fora do ar)
4. Transação faz ROLLBACK automático
5. Backend retorna erro 500:
```json
   {
     "error": "Erro ao fechar semana",
     "message": "Falha na transação do banco de dados",
     "code": "DB_TRANSACTION_FAILED"
   }
```
6. Frontend exibe:
```
   ❌ Erro ao Fechar Semana
   
   Não foi possível completar o fechamento.
   Nenhum dado foi alterado.
   
   Tente novamente em alguns minutos.
   Se o problema persistir, contate suporte.
   
   [Tentar Novamente]  [Voltar]
```
7. Admin tenta novamente

**Garantia:** Transação atômica impede fechamento parcial

---

### FE5 - Senha Incorreta na Confirmação

**Quando:** Admin erra senha no modal final

**Fluxo:**
1. Admin digita senha errada
2. Sistema valida
3. Detecta senha incorreta
4. Sistema exibe erro:
```
   ❌ Senha Incorreta
   
   A senha digitada está incorreta.
   Tentativas restantes: 2
   
   [Tentar Novamente]
```
5. Após 3 tentativas erradas:
```
   🔒 Bloqueado Temporariamente
   
   Muitas tentativas incorretas.
   Aguarde 5 minutos antes de tentar novamente.
   
   [OK]
```

---

## Regras de Negócio Aplicadas

- **[RN001](../02-requisitos/regras-negocio#rn001)** - Fórmula de cálculo completa
- **[RN002](../02-requisitos/regras-negocio#rn002)** - Semana seg-dom, paga sexta
- **[RN003.6](../02-requisitos/regras-negocio#rn003)** - Vales descontados automaticamente
- **[RN009](../02-requisitos/regras-negocio#rn009)** - Validações de integridade
- **[RN010](../02-requisitos/regras-negocio#rn010)** - Backup antes de fechar
- **[RN012](../02-requisitos/regras-negocio#rn012)** - Auditoria completa

---

## Requisitos Relacionados

### Funcionais
- **[RF004](../02-requisitos/funcionais#rf004)** - Fechamento Semanal
- **[RF002](../02-requisitos/funcionais#rf002)** - Presença (input)
- **[RF003](../02-requisitos/funcionais#rf003)** - Vales (input)

### Não-Funcionais
- **[RNF001](../02-requisitos/nao-funcionais#rnf001)** - Transação completa em menos de 5s
- **[RNF002](../02-requisitos/nao-funcionais#rnf002)** - Transação atômica (segurança)
- **[RNF004](../02-requisitos/nao-funcionais#rnf004)** - Backup automático

---

## Cenários de Teste

### CT001 - Fechamento completo padrão

**Pré-condição:** 4 funcionários, todos trabalharam, têm vales

**Passos:**
1. Acessar "Fechar Semana"
2. Revisar preview
3. Confirmar com senha
4. Aguardar conclusão

**Resultado:**
- ✅ 4 fechamentos criados
- ✅ Vales marcados como descontados
- ✅ Audit log registrado
- ✅ PDF disponível

---

### CT002 - Fechamento com saldo negativo

**Pré-condição:** João pegou R$ 400 em vales mas trabalhou só 3 dias (R$ 300)

**Passos:**
1. Preview mostra: João -R$ 100
2. Admin confirma fechamento
3. Sistema permite

**Resultado:**
- ✅ Fechamento registrado com líquido negativo
- ✅ Observação: "Funcionário ficou devendo"
- ✅ Admin resolve manualmente

---

### CT003 - Tentar fechar antes do domingo

**Passos:**
1. Quinta-feira, acessar "Fechar Semana"
2. Sistema bloqueia

**Resultado:**
- ✅ Alerta de semana incompleta
- ✅ Preview disponível mas não fecha
- ✅ Botão desabilitado até domingo

---

### CT004 - Semana já fechada

**Passos:**
1. Tentar fechar semana já fechada
2. Sistema detecta

**Resultado:**
- ✅ Mensagem informativa
- ✅ Redireciona para visualização
- ✅ Não permite alterar

---

### CT005 - Erro na transação

**Pré-condição:** Banco indisponível (mock)

**Passos:**
1. Confirmar fechamento
2. Transação falha
3. Rollback automático

**Resultado:**
- ✅ Nenhum dado alterado
- ✅ Mensagem de erro clara
- ✅ Pode tentar novamente

---

## Histórico de Fechamentos

### Interface: Histórico
```
┌────────────────────────────────────────────────────────────────┐
│  Histórico de Fechamentos                                     │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ Semana          Total      Status         Ações          │ │
│  ├──────────────────────────────────────────────────────────┤ │
│  │ 06/01-12/01  R$ 1.430  ✓ 4/4 pagos  [Ver] [PDF]        │ │
│  │ 30/12-05/01  R$ 1.520  ✓ 4/4 pagos  [Ver] [PDF]        │ │
│  │ 23/12-29/12  R$ 1.400  ⏳ 2/4 pagos  [Ver] [Marcar]    │ │
│  │ 16/12-22/12  R$ 1.350  ✓ 4/4 pagos  [Ver] [PDF]        │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  Filtros: [Todas] [Pendentes] [Pagas Completamente]           │
│                                                                 │
│  Estatísticas (Último Trimestre)                               │
│  • Total pago: R$ 18.560,00                                    │
│  • Média semanal: R$ 1.426,15                                  │
│  • Maior folha: R$ 1.680,00 (23/11-29/11)                     │
│  • Menor folha: R$ 1.200,00 (28/09-04/10)                     │
└────────────────────────────────────────────────────────────────┘
```

---

## Métricas de Sucesso

| Métrica | Meta |
|---------|------|
| Tempo de fechamento | menos de 5 min |
| Erros de cálculo | 0% |
| Fechamentos duplicados | 0% |
| Reclamações de funcionários | menos de 1%/mês |
| Tempo de geração PDF | menos de 10s |
| Satisfação admin | 10/10 |

---

## Checklist Pré-Fechamento

Antes de fechar, verificar:

- [ ] ✅ Todas as presenças da semana marcadas
- [ ] ✅ Todos os vales registrados
- [ ] ✅ Nenhum atendimento pendente de finalização
- [ ] ✅ Valores conferidos manualmente (spot check)
- [ ] ✅ É domingo ou posterior
- [ ] ✅ Backup do banco atualizado (automático)

---

## Notas de Implementação

### Prioridade Máxima

Esta é a funcionalidade **MAIS CRÍTICA** do ponto de vista financeiro.

**Requisitos Especiais:**
- ✅ Transações atômicas obrigatórias
- ✅ Testes unitários >95% cobertura
- ✅ Testes de integração completos
- ✅ Logs detalhados de cada operação
- ✅ Backup automático antes de fechar
- ✅ Alertas para admin se algo parecer estranho

### Otimizações Futuras

- [ ] Previsão de folha (baseado em histórico)
- [ ] Comparativo automático (esta semana vs média)
- [ ] Alerta se folha muito acima/abaixo do normal
- [ ] Integração com sistema de pagamento (PIX automático)
- [ ] Assinatura digital da folha (certificado)

---

