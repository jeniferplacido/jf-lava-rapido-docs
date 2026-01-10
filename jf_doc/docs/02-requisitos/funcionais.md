---
sidebar_position: 1
last_update:
  date: 2026-01-06
  author: Jenifer
---

# Requisitos Funcionais

Especificação detalhada de todas as funcionalidades do sistema.

---

## RF001 - Gestão de Funcionários

:::info Prioridade
🔴 **Alta** - MVP
:::

**Descrição:** Sistema deve permitir cadastrar, editar e inativar funcionários.

### Critérios de Aceitação

- [ ] Admin pode cadastrar funcionário com nome, telefone e valor da diária
- [ ] Admin pode editar dados de funcionário existente
- [ ] Admin pode inativar (não deletar) funcionário
- [ ] Sistema valida campos obrigatórios (nome, valor diária)
- [ ] Valor da diária deve ser numérico positivo
- [ ] Telefone aceita formato (XX) XXXXX-XXXX ou variações
- [ ] Nome deve ter no mínimo 3 caracteres

### Regras de Validação
```javascript
// Exemplo de validação
{
  nome: string (min: 3, max: 100),
  telefone: string (opcional, formato brasileiro),
  valor_diaria: decimal (min: 0, max: 9999.99),
  status: enum ['ativo', 'inativo', 'ferias']
}
```

### Telas Relacionadas
- [Cadastro de Funcionários](/docs/07-interfaces/painel-web#cadastro-funcionarios)
- [Lista de Funcionários](/docs/07-interfaces/painel-web#lista-funcionarios)

### Endpoints API
- `POST /api/funcionarios` - Criar
- `GET /api/funcionarios` - Listar
- `GET /api/funcionarios/:id` - Detalhes
- `PUT /api/funcionarios/:id` - Editar
- `PATCH /api/funcionarios/:id/status` - Inativar

---

## RF002 - Registro de Presença

:::info Prioridade
🔴 **Alta** - MVP
:::

**Descrição:** Sistema deve permitir marcar presença diária dos funcionários.

### Critérios de Aceitação

- [ ] Admin marca presença de múltiplos funcionários de uma vez
- [ ] Sistema não permite marcar presença duplicada no mesmo dia
- [ ] Sistema permite adicionar observação (ex: "chegou atrasado")
- [ ] Calendário visual mostra dias trabalhados vs ausências
- [ ] Presença pode ser marcada para data retroativa (até 7 dias)
- [ ] Sistema registra quem marcou a presença (audit trail)

### Fluxo Visual
```mermaid
graph TD
    A[Admin acessa Controle Semanal] --> B{Já marcou hoje?}
    B -->|Não| C[Abre modal de presença]
    B -->|Sim| D[Exibe presenças marcadas]
    C --> E[Marca funcionários presentes]
    E --> F[Salva no banco]
    F --> G[Atualiza calendário]
    G --> H[Recalcula saldo da semana]
```

### Regras de Negócio

- **RN001:** Uma presença = uma diária no cálculo semanal
- **RN002:** Não pode marcar presença em data futura
- **RN003:** Edição de presença gera log de auditoria
- **RN004:** Semana vai de segunda a domingo

### Telas Relacionadas
- [Controle Semanal](/docs/07-interfaces/painel-web#controle-semanal)
- [Modal Marcar Presença](/docs/07-interfaces/painel-web#modal-presenca)

### Endpoints API
- `GET /api/presencas/semana` - Presença da semana atual
- `POST /api/presencas` - Marcar presença
- `PUT /api/presencas/:id` - Editar presença
- `GET /api/presencas/funcionario/:id` - Histórico de um funcionário

:::warning Atenção
Sistema não permite editar presença após 7 dias (por questões de auditoria fiscal).
:::

---

## RF003 - Gestão de Vales

:::info Prioridade
🔴 **Alta** - MVP
:::

**Descrição:** Sistema deve registrar e controlar vales/adiantamentos.

### Critérios de Aceitação

- [ ] Admin registra vale informando: funcionário, valor, observação
- [ ] Sistema associa vale automaticamente à semana atual
- [ ] Funcionário vê seus próprios vales no app mobile
- [ ] Sistema alerta se vale excede saldo disponível
- [ ] Vale é descontado automaticamente no fechamento semanal
- [ ] Admin pode cancelar vale antes do fechamento
- [ ] Sistema registra data/hora e quem autorizou o vale

### Cálculo de Saldo Disponível
```
SALDO_DISPONÍVEL = (dias_trabalhados_até_agora × valor_diária) - vales_já_pegos
```

**Exemplo:**
- Funcionário: João (R$ 100/dia)
- Dias trabalhados: 3
- Vales anteriores: R$ 150
- Saldo disponível: (3 × 100) - 150 = **R$ 150**

### Alertas do Sistema

| Situação | Alerta | Ação |
|----------|--------|------|
| Vale > Saldo | ⚠️ "Vale excede saldo. Disponível: R$ X" | Admin pode forçar com justificativa |
| 3+ vales na semana | ⚠️ "Funcionário já pegou 3 vales esta semana" | Apenas informativo |
| Vale > 50% do bruto | ⚠️ "Vale representa mais de 50% do salário" | Apenas informativo |

### Telas Relacionadas
- [Modal Registrar Vale](/docs/07-interfaces/painel-web#modal-vale)
- [Lista de Vales](/docs/07-interfaces/painel-web#lista-vales)
- [App - Minha Semana](/docs/07-interfaces/app-mobile#minha-semana)

### Endpoints API
- `POST /api/vales` - Registrar vale
- `GET /api/vales` - Listar todos
- `GET /api/vales/funcionario/:id` - Vales de um funcionário
- `DELETE /api/vales/:id` - Cancelar vale (antes do fechamento)

:::tip Dica de Implementação
Calcule saldo disponível em tempo real para evitar inconsistências.
:::

---

## RF004 - Fechamento de Folha Semanal

:::info Prioridade
🔴 **Crítica** - MVP
:::

**Descrição:** Sistema deve calcular folha de pagamento semanal automaticamente.

### Critérios de Aceitação

- [ ] Sistema calcula: dias × diária = bruto
- [ ] Sistema desconta vales da semana automaticamente
- [ ] Resultado: valor líquido a pagar por funcionário
- [ ] Admin marca individualmente ou em lote como "pago"
- [ ] Após marcar como pago, semana é arquivada no histórico
- [ ] Sistema gera relatório PDF do fechamento
- [ ] Vales são marcados como "descontados" automaticamente
- [ ] Não permite fechar semana se houver presença pendente

### Fórmula de Cálculo
```sql
-- Para cada funcionário
SELECT 
  f.nome,
  COUNT(p.id) as dias_trabalhados,
  f.valor_diaria,
  (COUNT(p.id) * f.valor_diaria) as total_bruto,
  COALESCE(SUM(v.valor), 0) as total_vales,
  ((COUNT(p.id) * f.valor_diaria) - COALESCE(SUM(v.valor), 0)) as valor_liquido
FROM funcionarios f
LEFT JOIN presencas p ON p.funcionario_id = f.id 
  AND p.data BETWEEN :semana_inicio AND :semana_fim
  AND p.presente = true
LEFT JOIN vales v ON v.funcionario_id = f.id 
  AND v.semana_inicio = :semana_inicio
  AND v.descontado = false
WHERE f.status = 'ativo'
GROUP BY f.id;
```

### Fluxo do Fechamento
```mermaid
sequenceDiagram
    participant A as Admin
    participant S as Sistema
    participant DB as Banco de Dados
    
    A->>S: Abre "Fechar Semana"
    S->>DB: Busca presenças + vales
    DB-->>S: Dados da semana
    S->>S: Calcula valores
    S-->>A: Exibe tabela com valores
    A->>S: Confirma pagamento
    S->>DB: Cria fechamento_semanal
    S->>DB: Marca vales como descontados
    S->>DB: Registra no audit_log
    S-->>A: Sucesso + PDF gerado
```

### Validações

- [ ] Não permite fechar semana incompleta (se hoje é quarta, avisa)
- [ ] Não permite fechar a mesma semana duas vezes
- [ ] Confirma antes de executar: "Pagar R$ X para Y funcionários?"
- [ ] Valida que todos funcionários ativos têm pelo menos 1 dia marcado

### Telas Relacionadas
- [Fechar Semana](/docs/07-interfaces/painel-web#fechar-semana)
- [Histórico de Fechamentos](/docs/07-interfaces/painel-web#historico-fechamentos)

### Endpoints API
- `GET /api/fechamentos/semana-atual` - Dados para fechar
- `POST /api/fechamentos` - Executar fechamento
- `GET /api/fechamentos` - Histórico
- `GET /api/fechamentos/:id/pdf` - Gerar PDF

:::danger Crítico
Fechamento é irreversível! Apenas permite anulação (que cria registro negativo).
:::

---

## RF005 - Novo Atendimento (App Mobile)

:::info Prioridade
🔴 **Crítica** - MVP (Funcionalidade Principal)
:::

**Descrição:** Funcionário registra atendimento completo pelo app mobile.

### Critérios de Aceitação

- [ ] Funcionário tira foto "antes" e "depois" do veículo
- [ ] Sistema busca histórico ao digitar placa
- [ ] Funcionário seleciona serviços (checkbox múltiplo)
- [ ] Sistema calcula total automaticamente
- [ ] Funcionário informa forma de pagamento
- [ ] Sistema registra timestamp e funcionário responsável
- [ ] Fotos são comprimidas antes do upload (máx 1MB cada)
- [ ] Funciona offline básico (salva localmente, sincroniza depois)
- [ ] Auto-complete de placas já cadastradas
- [ ] Validação de placa no formato brasileiro

### Interface Mobile
```
┌─────────────────────────────────┐
│  ← Novo Atendimento             │
├─────────────────────────────────┤
│                                 │
│  📷 ANTES     📷 DEPOIS          │
│  [Tirar Foto] [Tirar Foto]      │
│                                 │
│  🚗 PLACA                        │
│  [ABC-1234________]             │
│  ✓ João Silva - Fiat Uno        │
│                                 │
│  SERVIÇOS                       │
│  ☑ Lavagem Completa ... R$ 50   │
│  ☑ Enceramento ........ R$ 80   │
│  ☐ Polimento .......... R$ 120  │
│                                 │
│  💰 TOTAL: R$ 130,00            │
│                                 │
│  PAGAMENTO                      │
│  ◉ PIX  ○ Dinheiro             │
│                                 │
│  [  INICIAR ATENDIMENTO  ]      │
└─────────────────────────────────┘
```

### Validações

| Campo | Validação | Mensagem de Erro |
|-------|-----------|------------------|
| Placa | Regex: `[A-Z]{3}-?[0-9][A-Z0-9][0-9]{2}` | "Placa inválida" |
| Serviços | Min 1 selecionado | "Selecione pelo menos 1 serviço" |
| Pagamento | Obrigatório | "Informe a forma de pagamento" |
| Foto Antes | Opcional (mas recomendado) | Aviso: "Recomendamos tirar foto" |

### Compressão de Fotos
```javascript
// Configuração
{
  maxWidth: 1200,
  maxHeight: 1200,
  quality: 0.8,
  format: 'JPEG'
}
// Resultado: ~200-500KB por foto
```

### Telas Relacionadas
- [App - Novo Atendimento](/docs/07-interfaces/app-mobile#novo-atendimento)
- [App - Buscar Histórico](/docs/07-interfaces/app-mobile#buscar-historico)

### Endpoints API
- `POST /api/atendimentos` - Criar atendimento
- `GET /api/clientes/buscar?placa=ABC1234` - Buscar por placa
- `POST /api/atendimentos/:id/fotos` - Upload fotos
- `GET /api/servicos` - Listar serviços ativos

:::tip Performance
Use debounce na busca de placa (300ms) para evitar queries desnecessárias.
:::

---

## RF006 - Busca por Placa / Histórico de Cliente

:::info Prioridade
🔴 **Alta** - MVP
:::

**Descrição:** Sistema busca histórico completo de um veículo pela placa.

### Critérios de Aceitação

- [ ] Busca por placa retorna: nome cliente, telefone, histórico
- [ ] Histórico mostra: data, serviços, valor, fotos
- [ ] Auto-complete sugere placas já cadastradas
- [ ] Sistema normaliza placa (remove traços/espaços, uppercase)
- [ ] Exibe últimos 10 atendimentos (paginação se necessário)
- [ ] Fotos em miniatura, clicáveis para ver em tamanho real
- [ ] Indica se cliente é frequente (3+ atendimentos)

### Normalização de Placa
```javascript
function normalizarPlaca(placa) {
  // Remove espaços, traços, converte uppercase
  // "abc-1234" -> "ABC1234"
  // "ABC 1D34" -> "ABC1D34"
  
  return placa
    .replace(/[\s-]/g, '')
    .toUpperCase()
    .trim();
}
```

### Resposta da API
```json
{
  "cliente": {
    "id": "uuid",
    "nome": "João Silva",
    "telefone": "(11) 98765-4321",
    "placa": "ABC1234",
    "modelo_carro": "Fiat Uno",
    "cor": "Branco",
    "total_atendimentos": 12,
    "primeira_visita": "2024-03-15",
    "ultima_visita": "2025-01-05"
  },
  "atendimentos": [
    {
      "id": "uuid",
      "data_hora": "2025-01-05T14:30:00Z",
      "valor_total": 130.00,
      "forma_pagamento": "pix",
      "funcionario_nome": "Maria Santos",
      "servicos": [
        {"nome": "Lavagem Completa", "preco": 50.00},
        {"nome": "Enceramento", "preco": 80.00}
      ],
      "fotos": {
        "antes": "https://storage.../foto1.jpg",
        "depois": "https://storage.../foto2.jpg"
      }
    }
    // ... mais 9 atendimentos
  ],
  "estatisticas": {
    "ticket_medio": 125.50,
    "servico_favorito": "Lavagem Completa",
    "total_gasto": 1506.00
  }
}
```

### Telas Relacionadas
- [Busca por Placa](/docs/07-interfaces/painel-web#busca-placa)
- [Histórico Cliente](/docs/07-interfaces/painel-web#historico-cliente)

### Endpoints API
- `GET /api/clientes/buscar?placa=ABC1234` - Buscar
- `GET /api/clientes/:id/historico` - Histórico completo
- `GET /api/clientes/autocomplete?q=ABC` - Sugestões

---

## RF007 - Dashboard Administrativo

:::info Prioridade
🔴 **Alta** - MVP
:::

**Descrição:** Painel com métricas principais do dia/semana em tempo real.

### Critérios de Aceitação

- [ ] Card: Faturamento hoje (com % vs ontem)
- [ ] Card: Carros atendidos (com % vs ontem)
- [ ] Card: Ticket médio
- [ ] Card: Folha da semana (total a pagar aos funcionários)
- [ ] Gráfico: Faturamento últimos 7 dias por categoria
- [ ] Lista: Atendimentos de hoje (últimos 10)
- [ ] Lista: Atendimentos em andamento
- [ ] Dados atualizam automaticamente a cada 30 segundos
- [ ] Filtro de data (hoje, esta semana, este mês)

### Layout do Dashboard
```
┌─────────────────────────────────────────────────┐
│  JF Lava-Rápido                    [Hoje ▼]     │
├─────────────────────────────────────────────────┤
│                                                 │
│  ┌───────┐ ┌───────┐ ┌───────┐ ┌───────┐      │
│  │💰 Fat │ │🚗 Car │ │📊 Tick│ │👷 Folh│      │
│  │2.847  │ │  23   │ │ 123   │ │1.520  │      │
│  │+12% ↑ │ │ +8% ↑ │ │ -3% ↓ │ │ 4 func│      │
│  └───────┘ └───────┘ └───────┘ └───────┘      │
│                                                 │
│  ┌─────────────────────┐ ┌─────────────────┐  │
│  │ Faturamento 7 Dias  │ │ Atend. Hoje     │  │
│  │ [Gráfico Barras]    │ │ • 14:30 Lav.Comp│  │
│  │ ███ ███ ███ ███     │ │ • 15:00 Polish. │  │
│  └─────────────────────┘ └─────────────────┘  │
│                                                 │
│  ┌───────────────────────────────────────────┐ │
│  │ Atendimentos em Andamento                 │ │
│  │ ABC1234 | Polimento | 1h 20m | João      │ │
│  └───────────────────────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

### Métricas Calculadas
```sql
-- Faturamento Hoje
SELECT COALESCE(SUM(valor_total), 0)
FROM atendimentos
WHERE DATE(data_hora) = CURRENT_DATE
  AND status = 'concluido';

-- Variação vs Ontem
WITH hoje AS (SELECT SUM(valor_total) as total FROM ...),
     ontem AS (SELECT SUM(valor_total) as total FROM ...)
SELECT ROUND(((hoje.total - ontem.total) / ontem.total) * 100, 1) as variacao;
```

### Telas Relacionadas
- [Dashboard Principal](/docs/07-interfaces/painel-web#dashboard)

### Endpoints API
- `GET /api/dashboard/metricas` - Todas as métricas
- `GET /api/dashboard/faturamento-7dias` - Dados do gráfico
- `GET /api/dashboard/atendimentos-hoje` - Lista

:::tip Performance
Use cache de 30 segundos para as métricas evitar sobrecarga no banco.
:::

---

## RF008 - Relatórios Financeiros

:::info Prioridade
🟡 **Média** - MVP (Versão Simplificada)
:::

**Descrição:** Admin gera relatórios financeiros customizados.

### Critérios de Aceitação

- [ ] Filtros: data inicial, data final, forma de pagamento
- [ ] Exibe: faturamento total, quantidade de atendimentos
- [ ] Exibe: breakdown por forma de pagamento
- [ ] Exibe: serviços mais vendidos no período
- [ ] Exibe: comparativo com período anterior (opcional)
- [ ] Botão: Exportar para Excel
- [ ] Botão: Exportar para PDF
- [ ] Relatório gerado em menos de 5 segundos

### Filtros Disponíveis

| Filtro | Opções |
|--------|--------|
| Período | Hoje, Esta Semana, Este Mês, Personalizado |
| Forma Pgto | Todas, Dinheiro, PIX, Débito, Crédito |
| Categoria | Todas, Lavagem, Estética, Estacionamento |
| Funcionário | Todos, [Lista de funcionários] |

### Exemplo de Relatório
```
========================================
  RELATÓRIO FINANCEIRO
  Período: 01/01/2025 a 31/01/2025
========================================

RESUMO GERAL
- Faturamento Total: R$ 45.680,00
- Total de Atendimentos: 387
- Ticket Médio: R$ 118,03
- Dias Úteis: 22

FORMAS DE PAGAMENTO
- PIX: R$ 18.272,00 (40%)
- Dinheiro: R$ 13.704,00 (30%)
- Débito: R$ 9.136,00 (20%)
- Crédito: R$ 4.568,00 (10%)

TOP 5 SERVIÇOS
1. Lavagem Completa - 156x - R$ 7.800,00
2. Polimento - 89x - R$ 10.680,00
3. Enceramento - 134x - R$ 10.720,00
...

COMPARATIVO MÊS ANTERIOR
- Variação: +15% (R$ 5.950,00)
- Mais atendimentos: +23
```

### Telas Relacionadas
- [Relatórios](/docs/07-interfaces/painel-web#relatorios)

### Endpoints API
- `GET /api/relatorios/faturamento` - Dados do relatório
- `GET /api/relatorios/export/excel` - Gera Excel
- `GET /api/relatorios/export/pdf` - Gera PDF

---

## RF009 - Cadastro e Gestão de Serviços

:::info Prioridade
🟡 **Média** - MVP
:::

**Descrição:** Admin gerencia cardápio de serviços oferecidos.

### Critérios de Aceitação

- [ ] Admin cadastra serviço: nome, descrição, preço, categoria, tempo estimado
- [ ] Admin edita preço de serviço existente
- [ ] Admin pode inativar (não deletar) serviço
- [ ] Serviços inativos não aparecem no app mobile
- [ ] Histórico de alterações de preço é mantido
- [ ] Sistema permite reordenar serviços (ordem de exibição)
- [ ] Validação: preço deve ser > 0

### Campos do Serviço
```typescript
interface Servico {
  id: string;
  nome: string;              // ex: "Lavagem Completa"
  descricao?: string;        // ex: "Limpeza externa + interna"
  preco: number;             // ex: 50.00
  categoria: 'lavagem' | 'estetica' | 'estacionamento';
  tempo_estimado?: number;   // minutos, ex: 40
  ativo: boolean;
  ordem_exibicao: number;    // 1, 2, 3...
}
```

### Categorias

- **Lavagem**: Serviços básicos (lavagem simples, completa, aspiração)
- **Estética**: Serviços avançados (polimento, cristalização, higienização)
- **Estacionamento**: Diária, mensal

### Telas Relacionadas
- [Cadastro de Serviços](/docs/07-interfaces/painel-web#cadastro-servicos)
- [Lista de Serviços](/docs/07-interfaces/painel-web#lista-servicos)

### Endpoints API
- `GET /api/servicos` - Listar (com filtro ativo/inativo)
- `POST /api/servicos` - Criar
- `PUT /api/servicos/:id` - Editar
- `PATCH /api/servicos/:id/status` - Ativar/Inativar
- `PATCH /api/servicos/reordenar` - Mudar ordem

---

## RF010 - Minha Semana (App Funcionário)

:::info Prioridade
🟡 **Média** - MVP
:::

**Descrição:** Funcionário visualiza seus ganhos e status da semana no app.

### Critérios de Aceitação

- [ ] Exibe: dias trabalhados na semana (calendário visual)
- [ ] Calcula e exibe: dias × diária = bruto
- [ ] Lista: vales já pegados na semana
- [ ] Calcula e destaca: saldo líquido a receber
- [ ] Informa: dia de pagamento (sexta-feira)
- [ ] Histórico: últimos 3 pagamentos recebidos
- [ ] Atualiza em tempo real quando admin marca presença

### Interface Mobile
```
┌─────────────────────────────────┐
│  ☰ Minha Semana            👤   │
├─────────────────────────────────┤
│                                 │
│  JOÃO SILVA                     │
│  Semana: 06/01 a 12/01         │
│                                 │
│  ┌─────────────────────────┐   │
│  │  💰 A RECEBER           │   │
│  │  R$ 350,00              │   │
│  │  Pagamento: Sexta       │   │
│  └─────────────────────────┘   │
│                                 │
│  DIAS TRABALHADOS               │
│  Seg Ter Qua Qui Sex Sáb Dom   │
│   ✓   ✓   ✓   -   -   -   -    │
│                                 │
│  3 dias × R$ 100 = R$ 500      │
│                                 │
│  VALES DESTA SEMANA             │
│  📉 Total: R$ 150,00            │
│  • 08/01 - R$ 50,00            │
│  • 10/01 - R$ 100,00           │
│                                 │
│  [   Solicitar Vale   ]         │
│                                 │
│  HISTÓRICO DE PAGAMENTOS        │
│  30/12-05/01 • R$ 400,00       │
│  23/12-29/12 • R$ 350,00       │
│  16/12-22/12 • R$ 450,00       │
└─────────────────────────────────┘
```

### Telas Relacionadas
- [App - Minha Semana](/docs/07-interfaces/app-mobile#minha-semana)
- [App - Histórico Pagamentos](/docs/07-interfaces/app-mobile#historico)

### Endpoints API
- `GET /api/funcionarios/me/semana` - Dados da semana atual
- `GET /api/funcionarios/me/pagamentos` - Histórico

:::info Segurança
Funcionário vê **apenas seus próprios dados** (RLS policy).
:::

---

## RF011 - Solicitar Vale (App Funcionário)

:::info Prioridade
🟢 **Baixa** - Pós-MVP (pode ser manual no início)
:::

**Descrição:** Funcionário solicita vale pelo app, admin aprova no painel.

### Critérios de Aceitação

- [ ] Funcionário informa valor desejado
- [ ] Funcionário adiciona observação (opcional)
- [ ] Sistema valida se tem saldo disponível
- [ ] Solicitação fica com status "pendente"
- [ ] Admin recebe notificação (badge no painel)
- [ ] Admin pode aprovar ou rejeitar com observação
- [ ] Funcionário recebe notificação da decisão
- [ ] Se aprovado, vale entra no cálculo da semana

### Estados da Solicitação
```mermaid
stateDiagram-v2
    [*] --> Pendente: Funcionário solicita
    Pendente --> Aprovado: Admin aprova
    Pendente --> Rejeitado: Admin rejeita
    Aprovado --> Descontado: Fechamento semanal
    Rejeitado --> [*]
    Descontado --> [*]
```

### Notificações

| Evento | Destinatário | Mensagem |
|--------|--------------|----------|
| Solicitação criada | Admin | "João solicitou vale de R$ 100" |
| Vale aprovado | Funcionário | "Seu vale de R$ 100 foi aprovado" |
| Vale rejeitado | Funcionário | "Seu vale foi rejeitado. Motivo: [texto]" |

### Telas Relacionadas
- [App - Solicitar Vale](/docs/07-interfaces/app-mobile#solicitar-vale)
- [Painel - Aprovar Vales](/docs/07-interfaces/painel-web#aprovar-vales)

### Endpoints API
- `POST /api/vales/solicitar` - Criar solicitação
- `GET /api/vales/pendentes` - Listar pendentes (admin)
- `PATCH /api/vales/:id/aprovar` - Aprovar
- `PATCH /api/vales/:id/rejeitar` - Rejeitar

:::note Implementação Futura
Na v1.0, vales são registrados manualmente pelo admin. Esta funcionalidade pode vir na v1.1.
:::

---

## RF012 - Auditoria e Logs (LGPD)

:::info Prioridade
🟡 **Média** - MVP
:::

**Descrição:** Sistema registra ações sensíveis para compliance LGPD.

### Critérios de Aceitação

- [ ] Log de: exclusão de dados, alterações financeiras, mudanças de permissão
- [ ] Registra: quem fez, quando, o que mudou, IP, user agent
- [ ] Admin visualiza logs (somente leitura)
- [ ] Logs não podem ser editados ou deletados
- [ ] Retenção: mínimo 5 anos (obrigação fiscal)
- [ ] Filtros: por usuário, por ação, por período

### Ações Auditadas

| Ação | Quando | Dados Registrados |
|------|--------|-------------------|
| `exclusao_cliente` | Admin exclui/anonimiza cliente | Dados antes da exclusão |
| `edicao_atendimento_valor` | Admin altera valor | Valor antigo → novo |
| `edicao_presenca` | Admin edita presença retroativa | Data, presente (sim→não) |
| `cancelamento_vale` | Admin cancela vale | Valor, motivo |
| `fechamento_semanal` | Admin fecha folha | Valores todos funcionários |
| `mudanca_permissao` | Admin altera role usuário | Role antigo → novo |

### Estrutura do Log
```json
{
  "id": "uuid",
  "usuario_id": "uuid",
  "usuario_nome": "Jenifer",
  "acao": "exclusao_cliente",
  "tabela": "clientes",
  "registro_id": "uuid",
  "dados_antigos": {
    "nome": "João Silva",
    "telefone": "(11) 98765-4321",
    "placa": "ABC1234"
  },
  "dados_novos": {
    "nome": "Cliente Anônimo",
    "telefone": null,
    "placa": "ANON1736182764"
  },
  "ip_address": "192.168.1.10",
  "user_agent": "Mozilla/5.0...",
  "timestamp": "2025-01-06T15:30:00Z"
}
```

### Telas Relacionadas
- [Painel - Logs de Auditoria](/docs/07-interfaces/painel-web#logs-auditoria)

### Endpoints API
- `GET /api/audit-logs` - Listar logs
- `GET /api/audit-logs/:id` - Detalhes de um log

:::warning Atenção
Logs **nunca** devem ser deletados. São obrigação legal (LGPD + Fiscal).
:::

---

## RF013 - Anonimização de Dados (LGPD)

:::info Prioridade
🟡 **Média** - MVP
:::

**Descrição:** Atender direito ao esquecimento (Art. 18, LGPD).

### Critérios de Aceitação

- [ ] Admin seleciona cliente e executa "Anonimizar Dados"
- [ ] Sistema substitui: nome → "Cliente Anônimo", placa → hash único
- [ ] Telefone e dados pessoais são removidos (null)
- [ ] Fotos do cliente são deletadas permanentemente do storage
- [ ] Histórico de atendimentos é **preservado** (obrigação fiscal)
- [ ] Valores financeiros mantidos para relatórios
- [ ] Ação registrada no audit_log
- [ ] Processo irreversível (confirma 2x antes de executar)

### Fluxo de Anonimização
```mermaid
graph TD
    A[Admin seleciona cliente] --> B{Tem certeza?}
    B -->|Não| C[Cancela]
    B -->|Sim| D{Confirma novamente?}
    D -->|Não| C
    D -->|Sim| E[Anonimiza dados pessoais]
    E --> F[Deleta fotos do storage]
    F --> G[Preserva histórico financeiro]
    G --> H[Registra no audit_log]
    H --> I[Marca cliente como anonimizado]
    I --> J[Concluído]
```

### Dados Anonimizados
```javascript
// ANTES
{
  nome: "João Silva",
  telefone: "(11) 98765-4321",
  placa: "ABC1234",
  modelo_carro: "Fiat Uno",
  cor: "Branco",
  anonimizado: false
}

// DEPOIS
{
  nome: "Cliente Anônimo",
  telefone: null,
  placa: "ANON1736182764", // timestamp
  modelo_carro: null,
  cor: null,
  anonimizado: true,
  data_anonimizacao: "2025-01-06T15:30:00Z"
}
```

### Dados Preservados

✅ **Mantém** (obrigação fiscal - 5 anos):
- Histórico de atendimentos
- Valores pagos
- Datas
- Serviços realizados

❌ **Remove**:
- Nome
- Telefone
- Modelo/cor do carro
- Fotos

### Telas Relacionadas
- [Painel - Anonimizar Cliente](/docs/07-interfaces/painel-web#anonimizar-cliente)

### Endpoints API
- `POST /api/clientes/:id/anonimizar` - Executar anonimização

:::danger Irreversível
Anonimização **não pode ser desfeita**. Confirme com cliente antes!
:::

---

## Tabela Resumo - Todos os Requisitos

| ID | Nome | Prioridade | Fase | Complexidade |
|----|------|-----------|------|--------------|
| RF001 | Gestão de Funcionários | 🔴 Alta | MVP | Baixa |
| RF002 | Registro de Presença | 🔴 Alta | MVP | Média |
| RF003 | Gestão de Vales | 🔴 Alta | MVP | Média |
| RF004 | Fechamento Semanal | 🔴 Crítica | MVP | Alta |
| RF005 | Novo Atendimento | 🔴 Crítica | MVP | Alta |
| RF006 | Busca por Placa | 🔴 Alta | MVP | Média |
| RF007 | Dashboard | 🔴 Alta | MVP | Média |
| RF008 | Relatórios | 🟡 Média | MVP | Média |
| RF009 | Gestão de Serviços | 🟡 Média | MVP | Baixa |
| RF010 | Minha Semana (App) | 🟡 Média | MVP | Baixa |
| RF011 | Solicitar Vale (App) | 🟢 Baixa | v1.1 | Média |
| RF012 | Auditoria LGPD | 🟡 Média | MVP | Baixa |
| RF013 | Anonimização LGPD | 🟡 Média | MVP | Média |

**Legenda:**
- 🔴 Crítica/Alta - Essencial para MVP
- 🟡 Média - Importante mas pode ser simplificado
- 🟢 Baixa - Pode vir em versão futura

---

:::tip Próximos Passos
Continue para [Requisitos Não-Funcionais](./nao-funcionais) para especificações de performance, segurança e usabilidade.
:::

---