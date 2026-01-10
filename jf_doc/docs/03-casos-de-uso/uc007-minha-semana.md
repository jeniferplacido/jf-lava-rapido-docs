---
sidebar_position: 8
last_update:
  date: 2026-01-06
  author: Jenifer
---

# UC007 - Ver Minha Semana (Funcionário)

:::info Caso de Uso Mobile
Transparência financeira para funcionários - motivação e confiança.
:::

---

## Metadados

| Atributo | Valor |
|----------|-------|
| **ID** | UC007 |
| **Nome** | Ver Minha Semana (Ganhos e Status) |
| **Ator Principal** | Funcionário |
| **Atores Secundários** | Sistema (cálculos) |
| **Prioridade** | 🟡 Média |
| **Complexidade** | Baixa |
| **Frequência** | 20-30x/dia (todos funcionários) |
| **Tempo Médio** | 10 segundos |

---

## Descrição

**Objetivo:**  
Funcionário visualiza seus ganhos da semana atual, dias trabalhados, vales pegados e saldo a receber, promovendo transparência e eliminando conflitos.

**Pré-condições:**
- [x] Funcionário autenticado no app mobile
- [x] Funcionário tem presenças/vales registrados (ou semana zerada)

**Pós-condições:**
- [x] Funcionário sabe exatamente quanto vai receber
- [x] Funcionário vê histórico de pagamentos
- [x] Nenhuma alteração no banco (apenas leitura)

---

## Fluxo Principal
```mermaid
sequenceDiagram
    participant F as Funcionário
    participant A as App Mobile
    participant API as Backend
    participant DB as Banco de Dados
    
    F->>A: 1. Abre app (tela inicial)
    A->>API: 2. GET /funcionarios/me/semana-atual
    API->>DB: 3. SELECT presenças da semana
    DB-->>API: 4. Presenças
    API->>DB: 5. SELECT vales não descontados
    DB-->>API: 6. Vales
    API->>API: 7. Calcula saldo disponível
    API-->>A: 8. Dados completos da semana
    A->>F: 9. Exibe "Minha Semana"
    
    opt Funcionário Quer Ver Histórico
        F->>A: 10. Rola para baixo
        A->>API: 11. GET /funcionarios/me/historico-pagamentos
        API->>DB: 12. SELECT fechamentos WHERE funcionario_id
        DB-->>API: 13. Últimos 3-4 fechamentos
        API-->>A: 14. Histórico
        A->>F: 15. Exibe histórico de pagamentos
    end
```

---

## Interface Mobile

### Tela Principal: "Minha Semana"
```
┌─────────────────────────────────┐
│  ☰ Minha Semana            👤   │
├─────────────────────────────────┤
│                                 │
│  JOÃO SILVA                     │
│  Semana: 06/01 a 12/01         │
│  Pagamento: Sexta, 17/01       │
│                                 │
│  ┌─────────────────────────┐   │
│  │  💰 A RECEBER           │   │
│  │                          │   │
│  │  R$ 350,00              │   │
│  │                          │   │
│  │  Dias: 5  •  Vales: 150 │   │
│  └─────────────────────────┘   │
│                                 │
│  DIAS TRABALHADOS               │
│  ┌─────────────────────────┐   │
│  │ S  T  Q  Q  S  S  D     │   │
│  │ ✓  ✓  ✓  ○  -  -  -    │   │
│  └─────────────────────────┘   │
│                                 │
│  DETALHES                       │
│  5 dias × R$ 100 = R$ 500      │
│  ─────────────────────          │
│  Bruto: R$ 500,00               │
│  Vales: R$ 150,00               │
│  ═══════════════════            │
│  Líquido: R$ 350,00             │
│                                 │
│  VALES DESTA SEMANA             │
│  📉 Total: R$ 150,00            │
│  • 08/01 - R$ 50,00            │
│    "Compras"                    │
│  • 10/01 - R$ 100,00           │
│    "Emergência familiar"        │
│                                 │
│  [   Solicitar Vale   ]         │
│                                 │
│  ────────────────────           │
│                                 │
│  HISTÓRICO DE PAGAMENTOS        │
│  30/12-05/01 • R$ 400,00  ✓    │
│  23/12-29/12 • R$ 350,00  ✓    │
│  16/12-22/12 • R$ 450,00  ✓    │
│                                 │
│  [Ver Mais...]                  │
└─────────────────────────────────┘
```

**Elementos Visuais:**
- **Card de saldo:** Destaque máximo, fonte grande, cor verde
- **Calendário:** Visual simples com símbolos
  - ✓ Verde = Trabalhou
  - ○ Cinza = Hoje (ainda pode marcar)
  - \- Cinza claro = Futuro
  - ✗ Vermelho = Faltou (raro aparecer aqui, admin marca)
- **Breakdown financeiro:** Cálculo transparente
- **Lista de vales:** Histórico claro do que foi adiantado

---

## Fluxo Detalhado

### 1-9. Carregamento da Semana Atual

**API Endpoint:**
```javascript
GET /api/funcionarios/me/semana-atual

// Autenticação: Token JWT no header
// Sistema identifica funcionário automaticamente
```

**Cálculo Backend:**
```javascript
async function getMinhaSemana(funcionario_id) {
  const semana = getSemanAtual(); // seg-dom
  
  // 1. Buscar presenças
  const presencas = await supabase
    .from('presencas')
    .select('data, presente')
    .eq('funcionario_id', funcionario_id)
    .gte('data', semana.inicio)
    .lte('data', semana.fim)
    .order('data');
  
  // 2. Contar dias trabalhados
  const dias_trabalhados = presencas.filter(p => p.presente).length;
  
  // 3. Buscar valor da diária
  const funcionario = await supabase
    .from('funcionarios')
    .select('valor_diaria')
    .eq('id', funcionario_id)
    .single();
  
  // 4. Calcular bruto
  const total_bruto = dias_trabalhados * funcionario.valor_diaria;
  
  // 5. Buscar vales não descontados
  const vales = await supabase
    .from('vales')
    .select('*')
    .eq('funcionario_id', funcionario_id)
    .eq('semana_inicio', semana.inicio)
    .eq('descontado', false)
    .order('data_solicitacao', { ascending: false });
  
  // 6. Somar vales
  const total_vales = vales.reduce((sum, v) => sum + v.valor, 0);
  
  // 7. Calcular líquido
  const saldo_liquido = total_bruto - total_vales;
  
  // 8. Data de pagamento (próxima sexta)
  const data_pagamento = getProximaSexta(semana.fim);
  
  return {
    semana: {
      inicio: semana.inicio,
      fim: semana.fim,
      descricao: formatarSemana(semana) // "06/01 a 12/01"
    },
    dias_trabalhados,
    valor_diaria: funcionario.valor_diaria,
    total_bruto,
    vales: vales.map(v => ({
      data: v.data_solicitacao,
      valor: v.valor,
      observacao: v.observacao
    })),
    total_vales,
    saldo_liquido,
    data_pagamento,
    presencas: presencas.map(p => ({
      data: p.data,
      dia_semana: formatarDiaSemana(p.data), // "Seg", "Ter"...
      presente: p.presente
    }))
  };
}
```

**Response:**
```json
{
  "funcionario": {
    "id": "uuid",
    "nome": "João Silva",
    "valor_diaria": 100.00
  },
  "semana": {
    "inicio": "2025-01-06",
    "fim": "2025-01-12",
    "descricao": "06/01 a 12/01"
  },
  "dias_trabalhados": 5,
  "total_bruto": 500.00,
  "vales": [
    {
      "data": "2025-01-10T10:30:00Z",
      "valor": 100.00,
      "observacao": "Emergência familiar"
    },
    {
      "data": "2025-01-08T14:00:00Z",
      "valor": 50.00,
      "observacao": "Compras"
    }
  ],
  "total_vales": 150.00,
  "saldo_liquido": 350.00,
  "data_pagamento": "2025-01-17",
  "presencas": [
    {"data": "2025-01-06", "dia_semana": "Seg", "presente": true},
    {"data": "2025-01-07", "dia_semana": "Ter", "presente": true},
    {"data": "2025-01-08", "dia_semana": "Qua", "presente": true},
    {"data": "2025-01-09", "dia_semana": "Qui", "presente": false},
    {"data": "2025-01-10", "dia_semana": "Sex", "presente": true},
    {"data": "2025-01-11", "dia_semana": "Sáb", "presente": true}
  ]
}
```

---

### 10-15. Histórico de Pagamentos

**Query:**
```sql
SELECT 
  semana_inicio,
  semana_fim,
  dias_trabalhados,
  valor_liquido,
  pago,
  data_pagamento
FROM fechamentos_semanais
WHERE funcionario_id = :funcionario_id
ORDER BY semana_inicio DESC
LIMIT 10;
```

**Exibição:**
```
HISTÓRICO DE PAGAMENTOS

✓ 30/12-05/01 • R$ 400,00
  5 dias • Pago em 10/01

✓ 23/12-29/12 • R$ 350,00
  4 dias • Pago em 03/01

✓ 16/12-22/12 • R$ 450,00
  5 dias • Pago em 27/12

✓ 09/12-15/12 • R$ 500,00
  5 dias • Pago em 20/12

[Ver Mais...]
```

---

## Fluxos Alternativos

### FA1 - Nenhum Dia Trabalhado Ainda

**Quando:** Início da semana, nenhuma presença marcada

**Interface:**
```
┌─────────────────────────────────┐
│  JOÃO SILVA                     │
│  Semana: 06/01 a 12/01         │
│                                 │
│  ┌─────────────────────────┐   │
│  │  💰 A RECEBER           │   │
│  │                          │   │
│  │  R$ 0,00                │   │
│  │                          │   │
│  │  Ainda não trabalhou     │   │
│  │  esta semana            │   │
│  └─────────────────────────┘   │
│                                 │
│  ℹ️ Seu saldo aumentará        │
│  conforme você trabalhar       │
└─────────────────────────────────┘
```

---

### FA2 - Saldo Negativo (Deve para Empresa)

**Quando:** Funcionário pegou mais vales que dias trabalhados

**Interface:**
```
┌─────────────────────────────────┐
│  ┌─────────────────────────┐   │
│  │  ⚠️ SALDO NEGATIVO      │   │
│  │                          │   │
│  │  -R$ 50,00              │   │
│  │                          │   │
│  │  Vales > Dias trabalhados│   │
│  └─────────────────────────┘   │
│                                 │
│  DETALHES                       │
│  3 dias × R$ 100 = R$ 300      │
│  Vales: R$ 350,00               │
│  ═══════════════════            │
│  Diferença: -R$ 50,00           │
│                                 │
│  ℹ️ Converse com admin sobre   │
│  como resolver                  │
└─────────────────────────────────┘
```

**Cor:** Card vermelho em vez de verde

---

### FA3 - Semana Já Foi Fechada

**Quando:** Admin já fechou a semana

**Interface:**
```
┌─────────────────────────────────┐
│  ✓ SEMANA FECHADA               │
│  Semana: 06/01 a 12/01         │
│                                 │
│  ┌─────────────────────────┐   │
│  │  💰 A RECEBER           │   │
│  │                          │   │
│  │  R$ 350,00              │   │
│  │                          │   │
│  │  ✓ Folha fechada        │   │
│  │  Paga sexta, 17/01      │   │
│  └─────────────────────────┘   │
│                                 │
│  Status: Aguardando Pagamento   │
│                                 │
│  Após receber, marque:          │
│  [ ] Recebi meu pagamento       │
└─────────────────────────────────┘
```

---

### FA4 - Ver Detalhes de Pagamento Anterior

**Quando:** Funcionário clica em item do histórico

**Modal:**
```
┌─────────────────────────────────┐
│  Pagamento - 30/12 a 05/01     │
├─────────────────────────────────┤
│                                 │
│  Dias Trabalhados               │
│  S  T  Q  Q  S  S  D           │
│  ✓  ✓  ✓  ✓  ✓  -  -          │
│                                 │
│  Vales da Semana                │
│  • 02/01 - R$ 80,00            │
│  • 04/01 - R$ 20,00            │
│                                 │
│  Cálculo                        │
│  5 dias × R$ 100 = R$ 500      │
│  - R$ 100 (vales)              │
│  = R$ 400,00 líquido           │
│                                 │
│  ✓ Pago em 10/01/2025          │
│                                 │
│  [Fechar]                       │
└─────────────────────────────────┘
```

---

## Fluxos de Exceção

### FE1 - Erro ao Carregar Dados

**Quando:** API indisponível, sem internet

**Fluxo:**
1. App tenta carregar dados
2. Timeout ou erro de rede
3. App exibe:
```
   ❌ Erro ao Carregar
   
   Não foi possível carregar seus dados.
   Verifique sua conexão com a internet.
   
   [Tentar Novamente]
```
4. Funcionário clica "Tentar Novamente"
5. Se persistir, exibe dados em cache (se tiver)

**Cache Local:**
```javascript
// Salvar dados quando carregar com sucesso
await AsyncStorage.setItem(
  'minha_semana_cache',
  JSON.stringify(dadosSemana)
);

// Se erro, tentar cache
if (error && !data) {
  const cached = await AsyncStorage.getItem('minha_semana_cache');
  if (cached) {
    showToast('Exibindo dados em cache (podem estar desatualizados)');
    setData(JSON.parse(cached));
  }
}
```

---

### FE2 - Usuário Não Autorizado

**Quando:** Token expirado ou inválido

**Fluxo:**
1. App envia request
2. API valida token
3. Token inválido → Retorna 401 Unauthorized
4. App detecta 401
5. App limpa dados locais
6. App redireciona para tela de login:
```
   🔒 Sessão Expirada
   
   Por favor, faça login novamente.
   
   [Fazer Login]
```

---

## Regras de Negócio Aplicadas

- **[RN001](../02-requisitos/regras-negocio#rn001)** - Cálculo de saldo
- **[RN002.5](../02-requisitos/regras-negocio#rn002)** - Exibe dia de pagamento
- **[RN008.3](../02-requisitos/regras-negocio#rn008)** - Funcionário vê apenas próprios dados

---

## Requisitos Relacionados

### Funcionais
- **[RF010](../02-requisitos/funcionais#rf010)** - Minha Semana

### Não-Funcionais
- **[RNF001](../02-requisitos/nao-funcionais#rnf001)** - Carrega em menos de 2s
- **[RNF002](../02-requisitos/nao-funcionais#rnf002)** - RLS garante privacidade
- **[RNF003](../02-requisitos/nao-funcionais#rnf003)** - Interface simples

---

## Cenários de Teste

### CT001 - Semana normal

**Pré-condição:** João trabalhou 5 dias, pegou R$ 150 em vales

**Resultado:**
- ✅ Saldo: R$ 350
- ✅ Calendário correto
- ✅ Lista de vales

---

### CT002 - Semana zerada

**Pré-condição:** Segunda-feira, nenhuma presença

**Resultado:**
- ✅ Saldo: R$ 0
- ✅ Mensagem: "Ainda não trabalhou"

---

### CT003 - Saldo negativo

**Pré-condição:** 3 dias, R$ 350 em vales

**Resultado:**
- ✅ Saldo: -R$ 50 (vermelho)
- ✅ Alerta para conversar com admin

---

## Métricas de Sucesso

| Métrica | Meta |
|---------|------|
| Frequência de acesso | >2x/dia por funcionário |
| Tempo de carregamento | menos de 2s |
| Reclamações sobre valores | 0/mês |
| Satisfação funcionários | >9/10 |
| Uso do histórico | >30% usuários/semana |

---

## Benefícios Esperados

### Para Funcionários
- ✅ **Transparência total** - Sabe exatamente quanto vai receber
- ✅ **Sem surpresas** - Vê vales sendo descontados
- ✅ **Motivação** - Vê saldo crescer conforme trabalha
- ✅ **Confiança** - Sistema justo e claro

### Para Empresa
- ✅ **Menos conflitos** - Ninguém discute valores
- ✅ **Menos perguntas** - Funcionários não precisam perguntar saldo
- ✅ **Profissionalismo** - Imagem moderna e organizada

---