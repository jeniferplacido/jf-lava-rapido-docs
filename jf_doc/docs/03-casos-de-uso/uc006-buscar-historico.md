---
sidebar_position: 7
last_update:
  date: 2026-01-06
  author: Jenifer
---

# UC006 - Buscar Histórico de Cliente

:::info Caso de Uso Operacional
Essencial para upsell e manutenção da qualidade do serviço.
:::

---

## Metadados

| Atributo | Valor |
|----------|-------|
| **ID** | UC006 |
| **Nome** | Buscar Histórico de Cliente por Placa |
| **Ator Principal** | Admin / Funcionário |
| **Atores Secundários** | Sistema |
| **Prioridade** | 🟡 Média |
| **Complexidade** | Média |
| **Frequência** | 10-20x/dia |
| **Tempo Médio** | 30 segundos |

---

## Descrição

**Objetivo:**  
Usuário busca histórico completo de atendimentos de um veículo pela placa para oferecer serviços personalizados, verificar preferências ou resolver reclamações.

**Pré-condições:**
- [x] Usuário autenticado (admin no painel ou funcionário no app)
- [x] Placa do veículo conhecida

**Pós-condições:**
- [x] Histórico completo exibido
- [x] Fotos antes/depois acessíveis
- [x] Estatísticas do cliente visíveis
- [x] Nenhuma alteração no banco (apenas leitura)

---

## Fluxo Principal
```mermaid
sequenceDiagram
    participant U as Usuário
    participant I as Interface
    participant API as Backend
    participant DB as Banco de Dados
    participant S3 as Storage
    
    U->>I: 1. Digita placa na busca
    I->>I: 2. Normaliza placa (uppercase, remove traços)
    I->>API: 3. GET /clientes/buscar?placa=ABC1234
    API->>DB: 4. SELECT * FROM clientes WHERE placa
    DB-->>API: 5. Dados do cliente (ou null)
    
    alt Cliente Existe
        API->>DB: 6. SELECT atendimentos WHERE placa
        DB-->>API: 7. Lista de atendimentos (últimos 10)
        API->>DB: 8. SELECT servicos para cada atendimento
        DB-->>API: 9. Detalhes completos
        API-->>I: 10. Histórico completo
        I->>U: 11. Exibe perfil + histórico
        
        opt Usuário Clica em Foto
            U->>I: 12. Clica em miniatura
            I->>API: 13. GET foto assinada URL
            API->>S3: 14. Gera URL assinada (1h)
            S3-->>API: 15. URL temporária
            API-->>I: 16. URL
            I->>U: 17. Abre foto em full-screen
        end
    else Cliente Novo
        API-->>I: 18. Cliente não encontrado
        I->>U: 19. "Primeira visita deste cliente"
    end
```

---

## Interface: Painel Web

### Barra de Busca (Global)
```
┌────────────────────────────────────────────────────┐
│  JF Lava-Rápido                                    │
│  ┌──────────────────────────────────────────────┐ │
│  │ 🔍 Buscar por placa...            [Buscar]  │ │
│  └──────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────┘
```

**Comportamento:**
- Busca instantânea (debounce 300ms)
- Auto-complete com sugestões
- Aceita formato com ou sem traços

### Resultado da Busca
```
┌────────────────────────────────────────────────────────────────┐
│  Cliente: ABC-1234                                            │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Informações do Cliente                                   │ │
│  │  ──────────────────────────────────────────────────────  │ │
│  │  Nome: João Silva                                         │ │
│  │  Telefone: (11) 98765-4321                               │ │
│  │  Veículo: Fiat Uno - Branco                              │ │
│  │  Placa: ABC-1234                                          │ │
│  │                                                            │ │
│  │  📊 Estatísticas:                                         │ │
│  │  • Cliente desde: 15/03/2024                             │ │
│  │  • Total de visitas: 12                                   │ │
│  │  • Última visita: 05/01/2025 (há 2 dias)                │ │
│  │  • Ticket médio: R$ 125,50                               │ │
│  │  • Total gasto: R$ 1.506,00                              │ │
│  │  • Serviço favorito: Lavagem Completa                    │ │
│  │  • Status: ⭐ Cliente Frequente (5+ visitas/6 meses)    │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Histórico de Atendimentos                                │ │
│  │  ──────────────────────────────────────────────────────  │ │
│  │                                                            │ │
│  │  📅 05/01/2025 - 14:30 - R$ 130,00 (PIX)                │ │
│  │  • Lavagem Completa                                       │ │
│  │  • Enceramento                                            │ │
│  │  👷 Atendido por: Maria Santos                           │ │
│  │  📷 [Ver Fotos]                                           │ │
│  │  ───────────────────────────────────────────────────     │ │
│  │                                                            │ │
│  │  📅 28/12/2024 - 10:15 - R$ 120,00 (Débito)             │ │
│  │  • Polimento                                              │ │
│  │  👷 Atendido por: João Silva                             │ │
│  │  💬 Obs: "Cliente elogiou o serviço"                     │ │
│  │  📷 [Ver Fotos]                                           │ │
│  │  ───────────────────────────────────────────────────     │ │
│  │                                                            │ │
│  │  📅 15/12/2024 - 16:00 - R$ 50,00 (Dinheiro)            │ │
│  │  • Lavagem Simples                                        │ │
│  │  👷 Atendido por: Pedro Costa                            │ │
│  │  ───────────────────────────────────────────────────     │ │
│  │                                                            │ │
│  │  [Carregar Mais Atendimentos...]                          │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  [Novo Atendimento]  [Exportar Histórico]                     │
└────────────────────────────────────────────────────────────────┘
```

---

## Interface: App Mobile

### Busca Simplificada
```
┌─────────────────────────────────┐
│  🔍 Buscar Cliente               │
├─────────────────────────────────┤
│                                 │
│  Digite a placa:                │
│  [ABC-1234___________]          │
│                                 │
│  Sugestões:                     │
│  • ABC-1234 - João Silva        │
│  • ABC-5678 - Maria Costa       │
│                                 │
└─────────────────────────────────┘
```

### Resultado Mobile
```
┌─────────────────────────────────┐
│  ← ABC-1234                     │
├─────────────────────────────────┤
│                                 │
│  🚗 João Silva                  │
│  Fiat Uno - Branco              │
│  (11) 98765-4321                │
│                                 │
│  ⭐ Cliente Frequente           │
│  12 visitas • Ticket: R$ 125    │
│                                 │
│  ────────────────────           │
│                                 │
│  ÚLTIMOS ATENDIMENTOS           │
│                                 │
│  05/01 - R$ 130,00              │
│  Lavagem + Enceramento          │
│  [📷 Fotos]                     │
│                                 │
│  28/12 - R$ 120,00              │
│  Polimento                      │
│  [📷 Fotos]                     │
│                                 │
│  15/12 - R$ 50,00               │
│  Lavagem Simples                │
│                                 │
│  [Ver Mais...]                  │
│                                 │
│  [Novo Atendimento]             │
└─────────────────────────────────┘
```

---

## Fluxo Detalhado

### 1-3. Busca e Normalização

**Passos:**
1. Usuário digita placa no campo de busca
2. Sistema normaliza em tempo real:
```javascript
   function normalizarPlaca(input) {
     return input
       .toUpperCase()
       .replace(/[^A-Z0-9]/g, '') // Remove tudo exceto letras/números
       .trim();
   }
   
   // Exemplos:
   "abc-1234" → "ABC1234"
   "ABC 1234" → "ABC1234"
   "abc1d34"  → "ABC1D34"
   " abc-1234 " → "ABC1234"
```
3. Sistema envia para API assim que digitados 6+ caracteres

---

### 4-9. Busca no Banco (Cliente Existe)

**Query:**
```sql
-- 1. Buscar cliente
SELECT 
  c.id,
  c.nome,
  c.telefone,
  c.placa,
  c.modelo_carro,
  c.cor,
  c.created_at,
  COUNT(a.id) as total_visitas,
  MAX(a.data_hora) as ultima_visita,
  AVG(a.valor_total) as ticket_medio,
  SUM(a.valor_total) as total_gasto
FROM clientes c
LEFT JOIN atendimentos a ON a.cliente_id = c.id 
  AND a.status = 'concluido'
WHERE c.placa = 'ABC1234'
  AND c.anonimizado = false
GROUP BY c.id;

-- 2. Buscar atendimentos (últimos 10)
SELECT 
  a.id,
  a.data_hora,
  a.valor_total,
  a.forma_pagamento,
  a.observacoes,
  a.foto_antes_url,
  a.foto_depois_url,
  f.nome as funcionario_nome,
  json_agg(
    json_build_object(
      'servico', s.nome,
      'preco', ast.preco_praticado
    )
  ) as servicos
FROM atendimentos a
LEFT JOIN funcionarios f ON f.id = a.funcionario_id
LEFT JOIN atendimento_servicos ast ON ast.atendimento_id = a.id
LEFT JOIN servicos s ON s.id = ast.servico_id
WHERE a.placa = 'ABC1234'
  AND a.status = 'concluido'
GROUP BY a.id, f.nome
ORDER BY a.data_hora DESC
LIMIT 10;

-- 3. Identificar serviço favorito
SELECT 
  s.nome,
  COUNT(*) as quantidade
FROM atendimento_servicos ast
JOIN servicos s ON s.id = ast.servico_id
JOIN atendimentos a ON a.id = ast.atendimento_id
WHERE a.placa = 'ABC1234'
  AND a.status = 'concluido'
GROUP BY s.nome
ORDER BY quantidade DESC
LIMIT 1;
```

**Response:**
```json
{
  "cliente": {
    "id": "uuid",
    "nome": "João Silva",
    "telefone": "(11) 98765-4321",
    "placa": "ABC1234",
    "modelo_carro": "Fiat Uno",
    "cor": "Branco",
    "created_at": "2024-03-15T10:00:00Z"
  },
  "estatisticas": {
    "total_visitas": 12,
    "ultima_visita": "2025-01-05T14:30:00Z",
    "ticket_medio": 125.50,
    "total_gasto": 1506.00,
    "servico_favorito": "Lavagem Completa",
    "frequencia": "alta" // baixa, media, alta
  },
  "atendimentos": [
    {
      "id": "uuid1",
      "data_hora": "2025-01-05T14:30:00Z",
      "valor_total": 130.00,
      "forma_pagamento": "pix",
      "funcionario_nome": "Maria Santos",
      "servicos": [
        {"servico": "Lavagem Completa", "preco": 50.00},
        {"servico": "Enceramento", "preco": 80.00}
      ],
      "foto_antes_url": "https://...",
      "foto_depois_url": "https://...",
      "observacoes": null
    },
    // ... mais 9 atendimentos
  ]
}
```

---

### 10-11. Exibição do Histórico

**Classificação de Clientes:**
```javascript
function classificarCliente(estatisticas) {
  const { total_visitas, ultima_visita } = estatisticas;
  const diasDesdeUltimaVisita = daysBetween(ultima_visita, now());
  
  if (total_visitas >= 10) {
    return {
      badge: '⭐ VIP',
      cor: 'gold',
      mensagem: 'Cliente muito frequente'
    };
  }
  
  if (total_visitas >= 5 && diasDesdeUltimaVisita <= 180) {
    return {
      badge: '⭐ Frequente',
      cor: 'blue',
      mensagem: 'Cliente regular'
    };
  }
  
  if (total_visitas >= 2 && diasDesdeUltimaVisita <= 90) {
    return {
      badge: '👍 Recorrente',
      cor: 'green',
      mensagem: 'Cliente retornou'
    };
  }
  
  return {
    badge: '🆕 Novo',
    cor: 'gray',
    mensagem: 'Primeira ou segunda visita'
  };
}
```

**Insights Automáticos:**
```javascript
// Exibir insights úteis
const insights = [];

// 1. Frequência de visitas
const diasEntreMédio = calcularIntervaloMedio(atendimentos);
if (diasEntreMédio < 15) {
  insights.push({
    tipo: 'frequencia',
    mensagem: `Cliente visita a cada ${diasEntreMédio} dias em média`,
    acao: 'Oferecer plano mensal'
  });
}

// 2. Padrão de serviços
const servicosRecorrentes = identificarPadrao(atendimentos);
if (servicosRecorrentes.length > 0) {
  insights.push({
    tipo: 'preferencia',
    mensagem: `Sempre pede ${servicosRecorrentes[0]}`,
    acao: 'Sugerir pacote personalizado'
  });
}

// 3. Ticket crescente
const tendenciaTicket = analisarTendencia(atendimentos);
if (tendenciaTicket === 'crescente') {
  insights.push({
    tipo: 'upsell',
    mensagem: 'Cliente tem aumentado gastos',
    acao: 'Oferecer serviços premium'
  });
}

// 4. Cliente inativo
if (diasDesdeUltimaVisita > 90) {
  insights.push({
    tipo: 'retencao',
    mensagem: `Sem visitas há ${diasDesdeUltimaVisita} dias`,
    acao: 'Entrar em contato para reativar'
  });
}
```

---

### 12-17. Visualização de Fotos

**Passos:**
12. Usuário clica em miniatura de foto
13. Sistema solicita URL assinada à API
14. API gera URL temporária com expiração:
```javascript
    const gerarURLAssinada = async (fotoPath) => {
      // URL expira em 1 hora
      const { data, error } = await supabase.storage
        .from('atendimentos-fotos')
        .createSignedUrl(fotoPath, 3600); // 3600s = 1h
      
      return data.signedUrl;
    };
```
15. URL retornada para frontend
16. Sistema abre modal full-screen com foto
17. Usuário pode:
    - Fazer zoom (pinch/scroll)
    - Navegar entre antes/depois (swipe)
    - Download (botão)
    - Compartilhar (WhatsApp, etc)

**Modal de Fotos:**
```
┌─────────────────────────────────────────────┐
│  [X]                                       │
│                                             │
│  ◀ ANTES          DEPOIS ▶                 │
│                                             │
│  [Foto ampliada centrali...da]             │
│                                             │
│                                             │
│  João Silva - 05/01/2025                   │
│  Lavagem Completa + Enceramento            │
│                                             │
│  [⬇️ Download]  [↗️ Compartilhar]          │
└─────────────────────────────────────────────┘
```

---

## Fluxos Alternativos

### FA1 - Cliente Não Encontrado (Primeira Visita)

**Quando:** Passo 5 (Cliente não existe no banco)

**Fluxo:**
1. API retorna: `cliente: null`
2. Sistema exibe tela de "primeira visita":
```
   ┌─────────────────────────────────────┐
   │  🆕 Primeira Visita                │
   ├─────────────────────────────────────┤
   │                                     │
   │  Placa: ABC-9999                   │
   │                                     │
   │  Este veículo ainda não tem        │
   │  histórico no sistema.             │
   │                                     │
   │  Cadastre o cliente agora:         │
   │                                     │
   │  Nome:                              │
   │  [________________________]         │
   │                                     │
   │  Telefone (opcional):               │
   │  [________________________]         │
   │                                     │
   │  Modelo/Cor (opcional):             │
   │  [Fiat Uno - Branco______]         │
   │                                     │
   │  [Cancelar]  [Criar Atendimento]   │
   └─────────────────────────────────────┘
```
3. Usuário preenche dados básicos
4. Ao criar atendimento, cliente é criado automaticamente

---

### FA2 - Auto-complete Durante Digitação

**Quando:** Passo 1 (Digitando placa)

**Fluxo:**
1. Usuário digita "AB"
2. Sistema busca placas que começam com "AB"
3. Sistema exibe dropdown com sugestões:
```
   ABC-1234 - João Silva - Fiat Uno
   ABC-5678 - Maria Costa - VW Gol
   ABD-9012 - Pedro Lima - Honda Civic
```
4. Usuário pode:
   - Continuar digitando (refina busca)
   - Clicar em sugestão (seleciona direto)
5. Se clicar: Busca completa é executada imediatamente

**Implementação:**
```javascript
const debouncedSearch = debounce(async (query) => {
  if (query.length < 2) return;
  
  const suggestions = await api.get('/clientes/autocomplete', {
    params: { q: query, limit: 5 }
  });
  
  setAutocomplete(suggestions);
}, 300);
```

---

### FA3 - Carregar Mais Atendimentos (Paginação)

**Quando:** Usuário quer ver histórico completo (>10 atendimentos)

**Fluxo:**
1. Sistema exibe inicialmente 10 atendimentos mais recentes
2. Abaixo da lista, botão "Carregar Mais..."
3. Usuário clica
4. Sistema busca próximos 10:
```javascript
   GET /atendimentos?placa=ABC1234&limit=10&offset=10
```
5. Sistema adiciona à lista existente
6. Se retornar menos que 10: Remove botão (acabaram os registros)

**Infinite Scroll (Mobile):**
- Detecta scroll chegando no fim
- Carrega próxima página automaticamente
- Exibe spinner: "Carregando mais..."

---

### FA4 - Exportar Histórico

**Quando:** Admin quer exportar dados do cliente

**Fluxo:**
1. Admin clica "Exportar Histórico"
2. Sistema exibe opções:
```
   Exportar Histórico de João Silva (ABC-1234)
   
   Formato:
   ○ PDF (para imprimir)
   ○ Excel (para análise)
   ○ JSON (para sistemas)
   
   Período:
   ○ Todos os atendimentos
   ○ Últimos 6 meses
   ○ Último ano
   ○ Personalizado: [__/__/__] até [__/__/__]
   
   [Cancelar]  [Exportar]
```
3. Admin seleciona opções
4. Sistema gera arquivo
5. Download automático

**Formatos:**

**PDF:**
```
═══════════════════════════════════════
  HISTÓRICO DE ATENDIMENTOS
  ABC-1234 - João Silva
═══════════════════════════════════════

Cliente desde: 15/03/2024
Total de visitas: 12
Ticket médio: R$ 125,50

ATENDIMENTOS:
───────────────────────────────────────
05/01/2025 - R$ 130,00 - PIX
- Lavagem Completa
- Enceramento
Atendido por: Maria Santos
───────────────────────────────────────
[... mais atendimentos]
```

**Excel:**
| Data | Valor | Forma Pgto | Serviços | Funcionário |
|------|-------|-----------|----------|-------------|
| 05/01 | 130 | PIX | Lavagem+Encer | Maria |

---

## Fluxos de Exceção

### FE1 - Erro ao Carregar Fotos

**Quando:** Passo 14 (Gerar URL assinada)

**Problema:** Storage indisponível, foto deletada

**Fluxo:**
1. API tenta gerar URL assinada
2. Storage retorna erro 404 (foto não existe)
3. API retorna:
```json
   {
     "foto_antes_url": null,
     "foto_depois_url": null,
     "erro": "Fotos não disponíveis"
   }
```
4. Frontend exibe placeholder:
```
   [📷 Foto não disponível]
```
5. Usuário não consegue ver foto (mas histórico funciona)

---

### FE2 - Cliente Anonimizado (LGPD)

**Quando:** Passo 4 (Buscar cliente)

**Problema:** Cliente exerceu direito ao esquecimento

**Fluxo:**
1. Query busca placa
2. Encontra registro com `anonimizado = true`
3. API retorna:
```json
   {
     "cliente": null,
     "mensagem": "Cliente exerceu direito ao esquecimento"
   }
```
4. Frontend exibe:
```
   ℹ️ Dados Não Disponíveis
   
   Os dados deste cliente foram anonimizados
   conforme solicitação (LGPD).
   
   Histórico financeiro preservado para fins
   fiscais, mas dados pessoais foram removidos.
   
   [OK]
```

**Preservado (obrigação fiscal):**
- Total gasto: R$ 1.506,00
- Quantidade de visitas: 12

**Removido:**
- Nome, telefone, modelo/cor do carro

---

### FE3 - Busca Muito Lenta

**Quando:** Banco com muitos registros

**Problema:** Query demora >3 segundos

**Fluxo:**
1. Usuário digita placa
2. Sistema envia busca
3. Após 2 segundos sem resposta, exibe:
```
   ⏳ Buscando...
   
   [Spinner animado]
```
4. Se demorar >5 segundos:
```
   ⚠️ Busca Lenta
   
   O servidor está demorando para responder.
   Por favor, aguarde ou tente novamente.
   
   [Cancelar]  [Aguardar]
```

**Otimização Futura:**
- Cache de buscas frequentes
- Índices otimizados no banco
- CDN para fotos

---

## Regras de Negócio Aplicadas

- **[RN005.1](../02-requisitos/regras-negocio#rn005)** - Uma placa = um cliente
- **[RN005.4](../02-requisitos/regras-negocio#rn005)** - Normalização de placa
- **[RN005.9](../02-requisitos/regras-negocio#rn005)** - Sugestão baseada em histórico
- **[RN011](../02-requisitos/regras-negocio#rn011)** - Dados anonimizados não aparecem

---

## Requisitos Relacionados

### Funcionais
- **[RF006](../02-requisitos/funcionais#rf006)** - Busca por Placa

### Não-Funcionais
- **[RNF001](../02-requisitos/nao-funcionais#rnf001)** - Busca em menos de 1s
- **[RNF003](../02-requisitos/nao-funcionais#rnf003)** - Interface intuitiva

---

## Cenários de Teste

### CT001 - Busca cliente existente

**Passos:**
1. Digitar "ABC1234"
2. Aguardar resultado

**Resultado:**
- ✅ Cliente encontrado
- ✅ Estatísticas corretas
- ✅ Histórico completo
- ✅ Fotos disponíveis

---

### CT002 - Cliente novo

**Passos:**
1. Digitar "XYZ9999" (não existe)
2. Ver mensagem

**Resultado:**
- ✅ "Primeira visita"
- ✅ Opção de cadastrar
- ✅ Pode criar atendimento

---

### CT003 - Auto-complete

**Passos:**
1. Digitar "AB"
2. Ver sugestões

**Resultado:**
- ✅ Lista de placas "AB..."
- ✅ Pode selecionar
- ✅ Busca completa ao clicar

---

### CT004 - Cliente anonimizado

**Passos:**
1. Buscar placa anonimizada
2. Ver resultado

**Resultado:**
- ✅ Mensagem LGPD
- ✅ Dados financeiros preservados
- ✅ Dados pessoais ausentes

---

## Métricas de Sucesso

| Métrica | Meta |
|---------|------|
| Tempo de busca | menos de 1s (p95) |
| Taxa de uso diário | >50% funcionários |
| Buscas com resultado | >80% |
| Tempo de carregamento fotos | menos de 3s |
| Satisfação usuários | >8/10 |

---

## Insights e Sugestões Automáticas

### Dashboard de Insights (Admin)
```
┌────────────────────────────────────────────────┐
│  💡 Insights de Clientes                      │
├────────────────────────────────────────────────┤
│                                                 │
│  Clientes Inativos (>90 dias)                  │
│  • ABC-1234 - João Silva (120 dias)           │
│    [Enviar WhatsApp]                           │
│  • DEF-5678 - Maria Costa (95 dias)           │
│    [Enviar WhatsApp]                           │
│                                                 │
│  Clientes Frequentes (5+ visitas/mês)          │
│  • GHI-9012 - Pedro Lima                       │
│    💡 Oferecer plano mensal                    │
│                                                 │
│  Oportunidades de Upsell                        │
│  • JKL-3456 - Ana Silva                        │
│    Sempre pede lavagem, sugerir polimento     │
└────────────────────────────────────────────────┘
```