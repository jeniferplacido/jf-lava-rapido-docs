---
sidebar_position: 9
last_update:
  date: 2026-01-06
  author: Jenifer
---

# UC008 - Gerar Relatório Financeiro

:::info Caso de Uso Gerencial
Decisões estratégicas baseadas em dados reais do negócio.
:::

---

## Metadados

| Atributo | Valor |
|----------|-------|
| **ID** | UC008 |
| **Nome** | Gerar Relatório Financeiro |
| **Ator Principal** | Administrador (Jenifer/Filipe) |
| **Atores Secundários** | Sistema (agregações complexas) |
| **Prioridade** | 🟡 Média |
| **Complexidade** | Média |
| **Frequência** | 2-3x/semana |
| **Tempo Médio** | 2-3 minutos |

---

## Descrição

**Objetivo:**  
Admin gera relatórios financeiros customizados para análise de faturamento, identificação de tendências e tomada de decisões estratégicas.

**Pré-condições:**
- [x] Admin autenticado no painel web
- [x] Existem atendimentos concluídos no período desejado

**Pós-condições:**
- [x] Relatório gerado e exibido na tela
- [x] Opção de exportar (Excel/PDF) disponível
- [x] Insights automáticos apresentados
- [x] Admin pode tomar decisões baseadas nos dados

---

## Fluxo Principal
```mermaid
sequenceDiagram
    participant A as Admin
    participant P as Painel Web
    participant API as Backend
    participant DB as Banco de Dados
    
    A->>P: 1. Acessa "Relatórios"
    P->>A: 2. Exibe formulário de filtros
    A->>P: 3. Seleciona período (ex: "Este Mês")
    A->>P: 4. Seleciona filtros opcionais
    A->>P: 5. Clica "Gerar Relatório"
    
    P->>API: 6. POST /relatorios/faturamento
    API->>DB: 7. Queries complexas com agregações
    DB-->>API: 8. Dados agregados
    API->>API: 9. Calcula métricas e insights
    API-->>P: 10. Dados do relatório
    
    P->>P: 11. Renderiza tabelas e gráficos
    P->>A: 12. Exibe relatório completo
    
    opt Admin Quer Exportar
        A->>P: 13. Clica "Exportar Excel"
        P->>API: 14. POST /relatorios/export
        API->>API: 15. Gera arquivo Excel
        API-->>P: 16. Arquivo
        P->>A: 17. Download automático
    end
```

---

## Interface: Tela de Relatórios

### Formulário de Filtros
```
┌────────────────────────────────────────────────────────────────┐
│  JF Lava-Rápido > Relatórios Financeiros                      │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  📊 Gerar Relatório Personalizado                             │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Período                                                  │ │
│  │  ○ Hoje                                                   │ │
│  │  ○ Esta Semana                                            │ │
│  │  ● Este Mês                                               │ │
│  │  ○ Último Trimestre                                       │ │
│  │  ○ Este Ano                                               │ │
│  │  ○ Personalizado: [__/__/__] até [__/__/__]             │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Filtros Adicionais (Opcional)                           │ │
│  │  ───────────────────────────────────────────────────     │ │
│  │  Forma de Pagamento: [Todas ▼]                           │ │
│  │  Categoria de Serviço: [Todas ▼]                         │ │
│  │  Funcionário: [Todos ▼]                                  │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Opções de Visualização                                   │ │
│  │  ☑ Incluir gráficos                                       │ │
│  │  ☑ Comparar com período anterior                          │ │
│  │  ☑ Mostrar top 10 serviços                               │ │
│  │  ☐ Detalhar por dia                                       │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  [Limpar Filtros]                    [📊 Gerar Relatório]    │
└────────────────────────────────────────────────────────────────┘
```

---

### Relatório Gerado
```
┌────────────────────────────────────────────────────────────────┐
│  📊 Relatório Financeiro - Janeiro/2025                       │
│  Período: 01/01/2025 a 31/01/2025                             │
│  Gerado em: 06/01/2025 às 15:30                              │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Resumo Geral                                             │ │
│  │  ──────────────────────────────────────────────────────  │ │
│  │  💰 Faturamento Total:     R$ 8.450,00                   │ │
│  │  🚗 Total de Atendimentos: 87                            │ │
│  │  📊 Ticket Médio:          R$ 97,13                      │ │
│  │  📅 Dias Úteis:            22                            │ │
│  │  💵 Média Diária:          R$ 384,09                     │ │
│  │                                                            │ │
│  │  🔼 vs Dezembro/2024:      +15% (R$ 1.100 a mais)       │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Faturamento por Forma de Pagamento                      │ │
│  │  ──────────────────────────────────────────────────────  │ │
│  │  [Gráfico de Pizza]                                       │ │
│  │                                                            │ │
│  │  PIX:      R$ 3.380  (40%)  ████████████                 │ │
│  │  Dinheiro: R$ 2.535  (30%)  █████████                    │ │
│  │  Débito:   R$ 1.690  (20%)  ██████                       │ │
│  │  Crédito:  R$ 845    (10%)  ███                          │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Top 10 Serviços Mais Vendidos                           │ │
│  │  ──────────────────────────────────────────────────────  │ │
│  │  1. Lavagem Completa      32x  R$ 1.600  (18.9%)        │ │
│  │  2. Polimento             18x  R$ 2.160  (25.6%)        │ │
│  │  3. Enceramento           24x  R$ 1.920  (22.7%)        │ │
│  │  4. Lavagem Simples       28x  R$ 840    (9.9%)         │ │
│  │  5. Higienização Interna  12x  R$ 720    (8.5%)         │ │
│  │  6. Cristalização         8x   R$ 1.200  (14.2%)        │ │
│  │  7. Aspiração             15x  R$ 300    (3.6%)         │ │
│  │  8. Limpeza de Motor      6x   R$ 420    (5.0%)         │ │
│  │  9. Estacionamento Dia    10x  R$ 150    (1.8%)         │ │
│  │  10. Estac. Mensal        2x   R$ 600    (7.1%)         │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Faturamento por Categoria                                │ │
│  │  ──────────────────────────────────────────────────────  │ │
│  │  [Gráfico de Barras]                                      │ │
│  │                                                            │ │
│  │  Estética:        R$ 5.500  (65%)  ███████████████████   │ │
│  │  Lavagem:         R$ 2.200  (26%)  ███████               │ │
│  │  Estacionamento:  R$ 750    (9%)   ██                    │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  💡 Insights Automáticos                                 │ │
│  │  ──────────────────────────────────────────────────────  │ │
│  │  ✓ Crescimento de 15% vs mês anterior (tendência boa!)   │ │
│  │  ✓ Polimento é o serviço mais lucrativo (R$ 120/unid)    │ │
│  │  ⚠️ Estacionamento subutilizado (apenas 12 operações)    │ │
│  │  💡 Sugestão: Promover pacotes de Lavagem + Enceramento  │ │
│  │  📈 PIX cresceu 50% vs mês anterior (excelente!)         │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  [⬇️ Exportar Excel]  [📄 Exportar PDF]  [🖨️ Imprimir]      │
└────────────────────────────────────────────────────────────────┘
```

---

## Fluxo Detalhado

### 1-5. Configuração de Filtros

**Atalhos Rápidos:**
```javascript
const periodosRapidos = {
  'hoje': {
    inicio: startOfDay(new Date()),
    fim: endOfDay(new Date())
  },
  'esta_semana': {
    inicio: startOfWeek(new Date()),
    fim: endOfWeek(new Date())
  },
  'este_mes': {
    inicio: startOfMonth(new Date()),
    fim: endOfMonth(new Date())
  },
  'ultimo_trimestre': {
    inicio: subMonths(startOfMonth(new Date()), 3),
    fim: endOfMonth(new Date())
  },
  'este_ano': {
    inicio: startOfYear(new Date()),
    fim: endOfYear(new Date())
  }
};
```

---

### 6-10. Geração do Relatório

**Queries Complexas:**
```sql
-- 1. Resumo Geral
WITH atendimentos_periodo AS (
  SELECT *
  FROM atendimentos
  WHERE data_hora BETWEEN :inicio AND :fim
    AND status = 'concluido'
)
SELECT 
  COUNT(*) as total_atendimentos,
  SUM(valor_total) as faturamento_total,
  AVG(valor_total) as ticket_medio,
  COUNT(DISTINCT DATE(data_hora)) as dias_com_atendimento
FROM atendimentos_periodo;

-- 2. Faturamento por Forma de Pagamento
SELECT 
  forma_pagamento,
  COUNT(*) as quantidade,
  SUM(valor_total) as total,
  ROUND((SUM(valor_total) / (SELECT SUM(valor_total) FROM atendimentos_periodo)) * 100, 1) as percentual
FROM atendimentos_periodo
GROUP BY forma_pagamento
ORDER BY total DESC;

-- 3. Top Serviços
SELECT 
  s.nome as servico,
  COUNT(*) as quantidade_vendida,
  SUM(ast.preco_praticado) as faturamento,
  AVG(ast.preco_praticado) as preco_medio
FROM atendimento_servicos ast
JOIN servicos s ON s.id = ast.servico_id
JOIN atendimentos a ON a.id = ast.atendimento_id
WHERE a.data_hora BETWEEN :inicio AND :fim
  AND a.status = 'concluido'
GROUP BY s.id, s.nome
ORDER BY faturamento DESC
LIMIT 10;

-- 4. Faturamento por Categoria
SELECT 
  s.categoria,
  COUNT(DISTINCT ast.atendimento_id) as atendimentos,
  SUM(ast.preco_praticado) as faturamento,
  ROUND((SUM(ast.preco_praticado) / (SELECT SUM(valor_total) FROM atendimentos_periodo)) * 100, 1) as percentual
FROM atendimento_servicos ast
JOIN servicos s ON s.id = ast.servico_id
JOIN atendimentos a ON a.id = ast.atendimento_id
WHERE a.data_hora BETWEEN :inicio AND :fim
  AND a.status = 'concluido'
GROUP BY s.categoria
ORDER BY faturamento DESC;

-- 5. Comparativo (se solicitado)
WITH periodo_atual AS (
  SELECT SUM(valor_total) as total
  FROM atendimentos
  WHERE data_hora BETWEEN :inicio AND :fim
    AND status = 'concluido'
),
periodo_anterior AS (
  SELECT SUM(valor_total) as total
  FROM atendimentos
  WHERE data_hora BETWEEN :inicio_anterior AND :fim_anterior
    AND status = 'concluido'
)
SELECT 
  pa.total as total_atual,
  pp.total as total_anterior,
  ROUND(((pa.total - pp.total) / pp.total) * 100, 1) as variacao_percentual,
  (pa.total - pp.total) as variacao_absoluta
FROM periodo_atual pa, periodo_anterior pp;
```

---

### 11-12. Insights Automáticos

**Geração de Insights:**
```javascript
function gerarInsights(dados) {
  const insights = [];
  
  // 1. Tendência de crescimento
  if (dados.comparativo) {
    const { variacao_percentual } = dados.comparativo;
    if (variacao_percentual > 10) {
      insights.push({
        tipo: 'positivo',
        icone: '✓',
        mensagem: `Crescimento de ${variacao_percentual}% vs período anterior (tendência excelente!)`
      });
    } else if (variacao_percentual < -10) {
      insights.push({
        tipo: 'alerta',
        icone: '⚠️',
        mensagem: `Queda de ${Math.abs(variacao_percentual)}% vs período anterior (investigar causas)`
      });
    }
  }
  
  // 2. Serviço mais lucrativo
  const topServico = dados.top_servicos[0];
  if (topServico) {
    const lucratividadeUnitaria = topServico.faturamento / topServico.quantidade;
    insights.push({
      tipo: 'positivo',
      icone: '✓',
      mensagem: `${topServico.servico} é o serviço mais lucrativo (R$ ${lucratividadeUnitaria.toFixed(2)}/unid)`
    });
  }
  
  // 3. Categoria dominante
  const topCategoria = dados.por_categoria[0];
  if (topCategoria.percentual > 50) {
    insights.push({
      tipo: 'info',
      icone: '💡',
      mensagem: `${topCategoria.categoria} representa ${topCategoria.percentual}% do faturamento (foco correto)`
    });
  }
  
  // 4. Forma de pagamento emergente
  const formaPgtoAtual = dados.por_forma_pagamento.find(f => f.forma === 'pix');
  if (formaPgtoAtual && dados.comparativo_formas) {
    const formaPgtoAnterior = dados.comparativo_formas.find(f => f.forma === 'pix');
    const crescimentoPix = ((formaPgtoAtual.total - formaPgtoAnterior.total) / formaPgtoAnterior.total) * 100;
    
    if (crescimentoPix > 30) {
      insights.push({
        tipo: 'positivo',
        icone: '📈',
        mensagem: `PIX cresceu ${crescimentoPix.toFixed(0)}% (excelente adoção digital!)`
      });
    }
  }
  
  // 5. Oportunidades de upsell
  const lavagem = dados.top_servicos.find(s => s.servico.includes('Lavagem'));
  const enceramento = dados.top_servicos.find(s => s.servico.includes('Enceramento'));
  
  if (lavagem && enceramento && lavagem.quantidade > enceramento.quantidade * 2) {
    insights.push({
      tipo: 'sugestao',
      icone: '💡',
      mensagem: `Sugestão: Promover pacote Lavagem + Enceramento (${lavagem.quantidade} lavagens vs ${enceramento.quantidade} enceramentos)`
    });
  }
  
  // 6. Ticket médio
  if (dados.resumo.ticket_medio < 80) {
    insights.push({
      tipo: 'alerta',
      icone: '⚠️',
      mensagem: `Ticket médio baixo (R$ ${dados.resumo.ticket_medio.toFixed(2)}). Oferecer mais serviços premium.`
    });
  }
  
  return insights;
}
```

---

## Fluxos Alternativos

### FA1 - Comparativo Automático

**Quando:** Admin marca "Comparar com período anterior"

**Lógica:**
```javascript
// Se período é "Este Mês" (janeiro)
const periodoAtual = { inicio: '2025-01-01', fim: '2025-01-31' };
const periodoAnterior = { inicio: '2024-12-01', fim: '2024-12-31' }; // Mês anterior

// Se período é "Último Trimestre"
const periodoAtual = { inicio: '2024-10-01', fim: '2024-12-31' };
const periodoAnterior = { inicio: '2024-07-01', fim: '2024-09-30' }; // Trimestre anterior
```

**Exibição:**
```
Comparativo: Janeiro/2025 vs Dezembro/2024

                 Atual      Anterior   Variação
Faturamento:    R$ 8.450   R$ 7.350    +15% ▲
Atendimentos:   87         76          +14% ▲
Ticket Médio:   R$ 97      R$ 97       0%   →
```

---

### FA2 - Detalhamento por Dia

**Quando:** Admin marca "Detalhar por dia"

**Tabela Adicional:**
```
┌─────────────────────────────────────────┐
│  Faturamento Diário                    │
│  ────────────────────────────────────  │
│  [Gráfico de Linhas - Evolução]       │
│                                         │
│  Dia     Fat.      Atend.  Ticket Méd. │
│  01/01   R$ 450    5       R$ 90       │
│  02/01   R$ 320    3       R$ 107      │
│  03/01   R$ 580    6       R$ 97       │
│  ...                                    │
│  31/01   R$ 410    4       R$ 103      │
│  ────────────────────────────────────  │
│  TOTAL   R$ 8.450  87      R$ 97       │
└─────────────────────────────────────────┘
```

---

### FA3 - Exportar para Excel

**Quando:** Passo 13 (Admin clica "Exportar Excel")

**Arquivo Gerado:**
```
📊 relatorio_financeiro_janeiro_2025.xlsx

Abas:
1. Resumo Geral
2. Por Forma de Pagamento
3. Top Serviços
4. Por Categoria
5. Detalhamento Diário (se marcado)
6. Comparativo (se marcado)
```

**Implementação:**
```javascript
import ExcelJS from 'exceljs';

async function gerarExcel(dadosRelatorio) {
  const workbook = new ExcelJS.Workbook();
  
  // Aba 1: Resumo
  const resumo = workbook.addWorksheet('Resumo Geral');
  resumo.addRow(['Métrica', 'Valor']);
  resumo.addRow(['Faturamento Total', dadosRelatorio.resumo.faturamento_total]);
  resumo.addRow(['Total de Atendimentos', dadosRelatorio.resumo.total_atendimentos]);
  resumo.addRow(['Ticket Médio', dadosRelatorio.resumo.ticket_medio]);
  
  // Aba 2: Por Forma de Pagamento
  const formas = workbook.addWorksheet('Forma de Pagamento');
  formas.addRow(['Forma', 'Quantidade', 'Total', 'Percentual']);
  dadosRelatorio.por_forma_pagamento.forEach(f => {
    formas.addRow([f.forma, f.quantidade, f.total, f.percentual + '%']);
  });
  
  // ... mais abas
  
  // Gerar buffer
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
}
```

---

## Fluxos de Exceção

### FE1 - Período Sem Dados

**Quando:** Nenhum atendimento no período selecionado

**Fluxo:**
1. API retorna dados vazios
2. Frontend exibe:
```
   ℹ️ Sem Dados no Período
   
   Não há atendimentos registrados entre
   01/01/2025 e 31/01/2025.
   
   Tente selecionar outro período.
   
   [Alterar Período]
```

---

### FE2 - Relatório Muito Lento (>5s)

**Quando:** Período muito longo (anos) ou muitos dados

**Fluxo:**
1. Backend processa por >5 segundos
2. Frontend exibe loading:
```
   ⏳ Gerando Relatório...
   
   Aguarde, estamos processando
   muitos dados...
   
   [Spinner animado]
```
3. Se >10 segundos, adiciona:
```
   💡 Dica: Para relatórios mais rápidos,
   use períodos menores (ex: 1 mês)
```

**Otimização Backend:**
```javascript
// Cache de relatórios gerados
const cacheKey = `relatorio_${hash(filtros)}`;
const cached = await redis.get(cacheKey);
if (cached) return JSON.parse(cached);

// Gera relatório
const dados = await gerarRelatorio(filtros);

// Cacheia por 1 hora
await redis.setex(cacheKey, 3600, JSON.stringify(dados));
return dados;
```

---

## Regras de Negócio Aplicadas

- **[RN004.1](../02-requisitos/regras-negocio#rn004)** - Apenas "concluído" fatura
- **[RN013](../02-requisitos/regras-negocio#rn013)** - Breakdown por forma pagamento

---

## Requisitos Relacionados

### Funcionais
- **[RF008](../02-requisitos/funcionais#rf008)** - Relatórios Financeiros

### Não-Funcionais
- **[RNF001](../02-requisitos/nao-funcionais#rnf001)** - Gera em menos de 5s
- **[RNF003](../02-requisitos/nao-funcionais#rnf003)** - Gráficos claros

---

## Cenários de Teste

### CT001 - Relatório mensal completo

**Passos:**
1. Selecionar "Este Mês"
2. Marcar "Incluir gráficos"
3. Gerar

**Resultado:**
- ✅ Resumo correto
- ✅ Gráficos renderizados
- ✅ Insights presentes
- ✅ Gera em menos de 5s

---

### CT002 - Exportar Excel

**Passos:**
1. Gerar relatório
2. Clicar "Exportar Excel"
3. Abrir arquivo

**Resultado:**
- ✅ Download automático
- ✅ Múltiplas abas
- ✅ Dados corretos
- ✅ Formatação adequada

---

## Métricas de Sucesso

| Métrica | Meta |
|---------|------|
| Frequência de uso | >2x/semana |
| Tempo de geração | menos de 5s (p95) |
| Exportações | >30%/relatórios |
| Decisões baseadas em dados | >50%/mês |
| Satisfação admin | >9/10 |

---