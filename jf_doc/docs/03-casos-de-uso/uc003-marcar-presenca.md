---
sidebar_position: 4
last_update:
  date: 2026-01-06
  author: Jenifer
---

# UC003 - Marcar Presença Diária

:::info Caso de Uso Administrativo
Usado diariamente pelo admin para controle de folha de pagamento.
:::

---

## Metadados

| Atributo | Valor |
|----------|-------|
| **ID** | UC003 |
| **Nome** | Marcar Presença Diária |
| **Ator Principal** | Administrador (Jenifer/Filipe) |
| **Atores Secundários** | Sistema (recalcula saldo) |
| **Prioridade** | 🔴 Alta |
| **Complexidade** | Média |
| **Frequência** | 1x/dia |
| **Tempo Médio** | &lt;2 minutos |

---

## Descrição

**Objetivo:**  
Admin marca presença diária de todos os funcionários ativos para controle de pagamento semanal.

**Pré-condições:**
- [x] Admin autenticado no painel web
- [x] Existem funcionários ativos cadastrados
- [x] É início do dia/expediente

**Pós-condições:**
- [x] Presenças registradas para o dia
- [x] Saldo semanal atualizado automaticamente
- [x] Calendário visual atualizado
- [x] Dashboard reflete mudanças

---

## Fluxo Principal
```mermaid
sequenceDiagram
    participant A as Admin
    participant P as Painel Web
    participant API as Backend
    participant DB as Banco de Dados
    
    A->>P: 1. Acessa "Controle Semanal"
    P->>API: 2. GET /presencas/semana-atual
    API->>DB: 3. SELECT presencas WHERE data BETWEEN seg-dom
    DB-->>API: 4. Retorna presenças da semana
    API-->>P: 5. Dados da semana
    P->>A: 6. Exibe calendário semanal
    
    A->>P: 7. Clica "Marcar Presença de Hoje"
    P->>API: 8. GET /funcionarios?status=ativo
    API->>DB: 9. SELECT * FROM funcionarios WHERE ativo
    DB-->>API: 10. Lista de funcionários ativos
    API-->>P: 11. Funcionários
    P->>A: 12. Modal com lista de funcionários
    
    A->>P: 13. Marca/desmarca checkboxes
    A->>P: 14. Adiciona observação (opcional)
    A->>P: 15. Clica "Salvar Presenças"
    
    P->>API: 16. POST /presencas/batch
    API->>DB: 17. INSERT INTO presencas (múltiplos)
    DB-->>API: 18. Confirmação
    API->>DB: 19. Recalcula saldos da semana
    DB-->>API: 20. Saldos atualizados
    API-->>P: 21. Status 201 Created
    
    P->>A: 22. ✅ "Presenças salvas com sucesso"
    P->>A: 23. Atualiza calendário visual
```

---

## Interface Principal

### Tela: Controle Semanal
```
┌────────────────────────────────────────────────────────────────┐
│  JF Lava-Rápido > Controle Semanal                             │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Semana: 06/01 a 12/01/2025          [◀ Anterior] [Próxima ▶] │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Funcionário      Seg  Ter  Qua  Qui  Sex  Sáb  Dom      │ │
│  ├──────────────────────────────────────────────────────────┤ │
│  │  João Silva        ✓    ✓    ✓    ○    -    -    -       │ │
│  │  R$ 100/dia       R$ 300  |  Vales: R$ 150  |  Saldo: 150│ │
│  ├──────────────────────────────────────────────────────────┤ │
│  │  Maria Santos      ✓    ✓    ✓    ○    -    -    -       │ │
│  │  R$ 100/dia       R$ 300  |  Vales: R$ 80   |  Saldo: 220│ │
│  ├──────────────────────────────────────────────────────────┤ │
│  │  Pedro Costa       ✓    ✓    -    ○    -    -    -       │ │
│  │  R$ 90/dia        R$ 180  |  Vales: R$ 0    |  Saldo: 180│ │
│  ├──────────────────────────────────────────────────────────┤ │
│  │  Ana Lima          ✓    ✓    ✓    ○    -    -    -       │ │
│  │  R$ 100/dia       R$ 300  |  Vales: R$ 200  |  Saldo: 100│ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  Legenda: ✓ Presente  ○ Hoje  - Futuro  ✗ Ausente            │
│                                                                 │
│  [📋 Marcar Presença de Hoje]  [💰 Registrar Vale]            │
│                                                                 │
│  ┌────────────────────────────────────────────────────────┐   │
│  │  Resumo da Semana                                      │   │
│  │  • Total a pagar: R$ 650,00                            │   │
│  │  • Funcionários ativos: 4                              │   │
│  │  • Dias trabalhados (média): 2.75                      │   │
│  └────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────┘
```

**Elementos:**
- **Calendário semanal:** Grade visual (seg-dom)
- **Símbolos:**
  - ✓ Verde = Presente
  - ✗ Vermelho = Ausente
  - ○ Cinza = Dia atual (ainda não marcado)
  - \- Cinza claro = Futuro (não pode marcar)
- **Cálculos em tempo real:** Saldo atualiza conforme presenças
- **Navegação:** Pode ver semanas anteriores/futuras

---

### Modal: Marcar Presença
```
┌─────────────────────────────────────────────┐
│  Marcar Presença - Quinta, 09/01/2025     │
├─────────────────────────────────────────────┤
│                                             │
│  Selecione quem está presente hoje:        │
│                                             │
│  ☑ João Silva (R$ 100/dia)                │
│     Saldo atual: R$ 300                    │
│                                             │
│  ☑ Maria Santos (R$ 100/dia)              │
│     Saldo atual: R$ 220                    │
│                                             │
│  ☐ Pedro Costa (R$ 90/dia)                │
│     Saldo atual: R$ 180                    │
│     Observação: [Atestado médico________]  │
│                                             │
│  ☑ Ana Lima (R$ 100/dia)                  │
│     Saldo atual: R$ 100                    │
│                                             │
│  ────────────────────────────────────────  │
│                                             │
│  Total de Diárias Hoje: R$ 300,00          │
│  (3 funcionários presentes)                │
│                                             │
│  [Cancelar]           [Salvar Presenças]   │
└─────────────────────────────────────────────┘
```

**Comportamento:**
- Checkboxes pré-marcados (assume todos presentes)
- Admin desmarca quem faltou
- Observação opcional para justificar ausência
- Cálculo em tempo real do total de diárias

---

## Fluxo Detalhado

### 1-6. Visualizar Semana Atual

**Passos:**
1. Admin acessa menu "Controle Semanal"
2. Sistema busca presenças da semana atual (seg-dom)
3. Sistema busca vales da semana
4. Sistema calcula saldos para cada funcionário
5. Sistema renderiza calendário visual
6. Admin vê situação completa da semana

**Cálculo de Saldo:**
```javascript
function calcularSaldo(funcionario, semana) {
  // Dias trabalhados
  const dias = presencas
    .filter(p => p.funcionario_id === funcionario.id)
    .filter(p => p.presente === true)
    .length;
  
  // Bruto
  const bruto = dias * funcionario.valor_diaria;
  
  // Vales
  const vales = vales
    .filter(v => v.funcionario_id === funcionario.id)
    .filter(v => v.descontado === false)
    .reduce((sum, v) => sum + v.valor, 0);
  
  // Líquido
  const liquido = bruto - vales;
  
  return { dias, bruto, vales, liquido };
}
```

---

### 7-12. Abrir Modal de Presença

**Passos:**
7. Admin clica "Marcar Presença de Hoje"
8. Sistema verifica se já marcou hoje:
   - **Se sim:** Exibe alerta "Presença de hoje já marcada. Deseja editar?"
   - **Se não:** Abre modal normalmente
9. Sistema busca funcionários ativos
10. Sistema pré-seleciona todos (assume todos presentes)
11. Sistema calcula total de diárias
12. Modal é exibido

**Validação:**
```javascript
// Verificar se já marcou hoje
const hoje = new Date().toISOString().split('T')[0];
const presencasHoje = await supabase
  .from('presencas')
  .select('*')
  .eq('data', hoje);

if (presencasHoje.length > 0) {
  // Já marcou - modo edição
  return {
    modo: 'editar',
    presencasExistentes: presencasHoje
  };
}
```

---

### 13-15. Marcar Presenças

**Passos:**
13. Admin revisa lista
14. Admin **desmarca** quem faltou (checkbox)
15. Para ausências, admin pode adicionar observação:
    - "Atestado médico"
    - "Falta injustificada"
    - "Folga autorizada"
    - "Férias"
16. Admin revisa total de diárias
17. Admin clica "Salvar Presenças"

**Atalhos de Teclado:**
- `Space`: Toggle checkbox selecionado
- `Enter`: Salvar
- `Esc`: Cancelar

---

### 16-21. Salvamento em Batch

**Request:**
```json
POST /api/presencas/batch

{
  "data": "2025-01-09",
  "presencas": [
    {
      "funcionario_id": "uuid1",
      "presente": true,
      "observacao": null
    },
    {
      "funcionario_id": "uuid2",
      "presente": true,
      "observacao": null
    },
    {
      "funcionario_id": "uuid3",
      "presente": false,
      "observacao": "Atestado médico"
    },
    {
      "funcionario_id": "uuid4",
      "presente": true,
      "observacao": null
    }
  ]
}
```

**Backend Processing:**
```javascript
async function salvarPresencasBatch(req, res) {
  const { data, presencas } = req.body;
  const usuario_id = req.user.id;
  
  // Validação
  if (!data || !presencas || presencas.length === 0) {
    return res.status(400).json({ error: 'Dados inválidos' });
  }
  
  // Verificar duplicatas
  const existentes = await supabase
    .from('presencas')
    .select('funcionario_id')
    .eq('data', data);
  
  if (existentes.length > 0) {
    return res.status(409).json({ 
      error: 'Presença já marcada para esta data',
      modo: 'editar'
    });
  }
  
  // Insert em batch
  const registros = presencas.map(p => ({
    funcionario_id: p.funcionario_id,
    data,
    presente: p.presente,
    observacao: p.observacao,
    marcado_por: usuario_id,
    created_at: new Date()
  }));
  
  const { data: inserted, error } = await supabase
    .from('presencas')
    .insert(registros);
  
  if (error) throw error;
  
  // Log de auditoria
  await logAudit({
    acao: 'marcar_presencas_batch',
    usuario_id,
    data,
    total_marcados: presencas.length,
    presentes: presencas.filter(p => p.presente).length
  });
  
  return res.status(201).json({
    message: 'Presenças salvas com sucesso',
    total: presencas.length,
    presentes: presencas.filter(p => p.presente).length
  });
}
```

---

### 22-23. Feedback e Atualização

**Feedback:**
```javascript
// Toast
showToast({
  message: '✅ Presenças salvas! 3 funcionários presentes hoje.',
  duration: 3000,
  type: 'success'
});

// Atualização do calendário
// Simbolo ○ (hoje) vira ✓ (presente) ou ✗ (ausente)
atualizarCalendario(data, presencas);

// Recalcular saldos
recalcularSaldosSemanais();
```

---

## Fluxos Alternativos

### FA1 - Editar Presença Já Marcada

**Quando:** Passo 8 (Já marcou hoje)

**Fluxo:**
1. Sistema detecta presenças existentes para hoje
2. Sistema exibe alerta:
```
   ℹ️ Presença Já Marcada
   
   Você já marcou presença hoje às 08:30.
   Deseja editar as presenças?
   
   [Cancelar]  [Editar]
```
3. Admin clica "Editar"
4. Modal abre com checkboxes refletindo estado atual
5. Admin altera conforme necessário
6. Sistema faz UPDATE em vez de INSERT
7. Sistema registra edição no audit_log:
```
   "editar_presenca": {
     "data": "2025-01-09",
     "alteracoes": [
       {
         "funcionario": "João Silva",
         "de": true,
         "para": false,
         "motivo": "Admin corrigiu - faltou hoje"
       }
     ]
   }
```

---

### FA2 - Marcar Presença de Dia Anterior

**Quando:** Passo 7 (Admin esqueceu de marcar ontem)

**Fluxo:**
1. Admin clica em dia anterior no calendário (ícone ○)
2. Sistema verifica se dia é passado (até 7 dias atrás)
3. Sistema exibe confirmação:
```
   ⚠️ Marcar Presença Retroativa
   
   Você está marcando presença para:
   Quarta, 08/01/2025 (ontem)
   
   Esta ação será registrada no log de
   auditoria.
   
   [Cancelar]  [Continuar]
```
4. Admin confirma
5. Modal abre normalmente
6. Sistema registra com flag `retroativo: true`
7. Audit log registra com destaque

**Limite:** Máximo 7 dias no passado (depois disso, precisa de admin sênior)

---

### FA3 - Marcar Todos como Presentes (Atalho)

**Quando:** Modal aberto

**Fluxo:**
1. Admin nota que todos estão presentes
2. Admin clica botão "Todos Presentes" (ao lado do título)
3. Sistema marca todos os checkboxes automaticamente
4. Admin apenas confirma
5. Economiza tempo quando ninguém faltou

---

### FA4 - Marcar Meio Período

**Quando:** Funcionário trabalhou meio dia

**Fluxo:**
1. Admin marca como "Presente"
2. Admin adiciona observação: "Meio período (saiu 13h)"
3. Sistema registra presença normalmente
4. **Decisão:** Conta como dia completo (simplificação MVP)
5. **Futuro:** Implementar campo `periodo: 'completo' | 'meio'`
   - Meio período = 0.5 diária

---

## Fluxos de Exceção

### FE1 - Data Futura

**Quando:** Admin tenta marcar data futura

**Fluxo:**
1. Admin clica em dia futuro (por engano)
2. Sistema detecta: `data > hoje`
3. Sistema bloqueia e exibe:
```
   ❌ Não Permitido
   
   Não é possível marcar presença para
   datas futuras.
   
   [OK]
```

---

### FE2 - Nenhum Funcionário Ativo

**Quando:** Não há funcionários ativos

**Fluxo:**
1. Admin clica "Marcar Presença"
2. Sistema busca funcionários ativos
3. Retorna lista vazia
4. Sistema exibe:
```
   ℹ️ Nenhum Funcionário Ativo
   
   Cadastre funcionários antes de
   marcar presenças.
   
   [Ir para Cadastro]  [OK]
```

---

### FE3 - Conflito de Concorrência

**Quando:** Dois admins marcam ao mesmo tempo

**Fluxo:**
1. Admin A e Admin B abrem modal simultaneamente
2. Admin A salva primeiro → Sucesso
3. Admin B tenta salvar → Erro 409 Conflict
4. Sistema exibe para Admin B:
```
   ⚠️ Presença Já Marcada
   
   Jenifer marcou as presenças de hoje às
   08:32, enquanto você estava editando.
   
   [Atualizar Página]
```
5. Admin B atualiza e vê presenças já marcadas

---

## Regras de Negócio Aplicadas

- **[RN001](../02-requisitos/regras-negocio#rn001)** - Cada presença = 1 diária
- **[RN002.1](../02-requisitos/regras-negocio#rn002)** - Semana começa segunda
- **[RN009](../02-requisitos/regras-negocio#rn009)** - Não pode marcar duplicado
- **[RN012](../02-requisitos/regras-negocio#rn012)** - Edições auditadas

---

## Requisitos Relacionados

### Funcionais
- **[RF002](../02-requisitos/funcionais#rf002)** - Registro de Presença

### Não-Funcionais
- **[RNF001](../02-requisitos/nao-funcionais#rnf001)** - Salvar em menos de 2s
- **[RNF003](../02-requisitos/nao-funcionais#rnf003)** - Interface clara

---

## Cenários de Teste

### CT001 - Marcar presença completa

**Passos:**
1. Abrir "Controle Semanal"
2. Clicar "Marcar Presença"
3. Desmarcar Pedro (faltou)
4. Adicionar obs: "Atestado médico"
5. Salvar

**Resultado:**
- ✅ 3 presenças salvas (João, Maria, Ana)
- ✅ 1 ausência (Pedro)
- ✅ Observação registrada
- ✅ Saldos recalculados
- ✅ Calendário atualizado

---

### CT002 - Editar presença do dia

**Passos:**
1. Marcar presença hoje (todos presentes)
2. João avisa que vai faltar
3. Tentar marcar novamente
4. Clicar "Editar"
5. Desmarcar João
6. Salvar

**Resultado:**
- ✅ UPDATE em vez de INSERT
- ✅ Audit log registra edição
- ✅ Saldo de João atualizado

---

### CT003 - Presença retroativa

**Passos:**
1. Clicar em ontem no calendário
2. Confirmar alerta retroativo
3. Marcar presenças
4. Salvar

**Resultado:**
- ✅ Presenças salvas para ontem
- ✅ Flag `retroativo: true`
- ✅ Audit log com destaque

---

## Métricas de Sucesso

| Métrica | Meta |
|---------|------|
| Tempo de marcação | menos de 2 min/dia |
| Esquecimentos (retroativas) | menos de 10%/semana |
| Erros de duplicata | menos de 1%/mês |
| Satisfação admin | >9/10 |

---