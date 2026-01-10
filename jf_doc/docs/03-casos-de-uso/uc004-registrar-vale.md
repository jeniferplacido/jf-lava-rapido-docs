---
sidebar_position: 5
last_update:
  date: 2026-01-06
  author: Jenifer
---

# UC004 - Registrar Vale (Adiantamento)

:::info Caso de Uso Financeiro
Controle de adiantamentos que serão descontados no fechamento semanal.
:::

---

## Metadados

| Atributo | Valor |
|----------|-------|
| **ID** | UC004 |
| **Nome** | Registrar Vale (Adiantamento) |
| **Ator Principal** | Administrador (Jenifer/Filipe) |
| **Atores Secundários** | Sistema (valida saldo) |
| **Prioridade** | 🔴 Alta |
| **Complexidade** | Média |
| **Frequência** | 5-10x/semana |
| **Tempo Médio** | menos de 1 minuto |

---

## Descrição

**Objetivo:**  
Admin registra vale/adiantamento solicitado por funcionário, que será descontado automaticamente no fechamento semanal.

**Pré-condições:**
- [x] Admin autenticado no painel web
- [x] Funcionário solicitou vale pessoalmente
- [x] Semana atual ainda não foi fechada

**Pós-condições:**
- [x] Vale registrado no banco de dados
- [x] Saldo do funcionário atualizado
- [x] Vale vinculado à semana atual
- [x] Será descontado automaticamente no fechamento
- [x] Funcionário vê vale no app (se tiver acesso)

---

## Fluxo Principal
```mermaid
sequenceDiagram
    participant F as Funcionário
    participant A as Admin
    participant P as Painel Web
    participant API as Backend
    participant DB as Banco de Dados
    
    F->>A: 1. Solicita vale pessoalmente
    A->>P: 2. Acessa "Controle Semanal"
    P->>A: 3. Exibe resumo da semana
    A->>P: 4. Clica "Registrar Vale"
    
    P->>API: 5. GET /funcionarios/:id/saldo-semana
    API->>DB: 6. Calcula saldo disponível
    DB-->>API: 7. Retorna saldo
    API-->>P: 8. Dados do funcionário
    P->>A: 9. Modal com dados e saldo
    
    A->>P: 10. Seleciona funcionário (dropdown)
    P->>P: 11. Exibe saldo disponível
    A->>P: 12. Digita valor do vale
    P->>P: 13. Valida valor vs saldo
    A->>P: 14. Adiciona observação (opcional)
    A->>P: 15. Clica "Registrar Vale"
    
    P->>API: 16. POST /api/vales
    API->>DB: 17. INSERT INTO vales
    DB-->>API: 18. Confirmação
    API->>DB: 19. Atualiza saldo do funcionário
    DB-->>API: 20. Saldo atualizado
    API-->>P: 21. Status 201 Created
    
    P->>A: 22. ✅ "Vale registrado com sucesso"
    P->>A: 23. Atualiza resumo semanal
```

---

## Interface: Modal Registrar Vale
```
┌─────────────────────────────────────────────────────┐
│  Registrar Vale                                    │
├─────────────────────────────────────────────────────┤
│                                                     │
│  Funcionário                                        │
│  [João Silva ▼]                                    │
│                                                     │
│  ┌───────────────────────────────────────────────┐ │
│  │  Resumo da Semana (06/01 - 12/01)            │ │
│  │                                                │ │
│  │  Dias trabalhados: 3 (Seg, Ter, Qua)         │ │
│  │  Valor da diária: R$ 100,00                   │ │
│  │  Total bruto: R$ 300,00                       │ │
│  │  Vales anteriores: R$ 150,00                  │ │
│  │  ───────────────────────────────────          │ │
│  │  💰 Saldo disponível: R$ 150,00               │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  Valor do Vale                                      │
│  R$ [____________]                                  │
│                                                     │
│  Atalhos: [R$ 50]  [R$ 100]  [R$ 150]             │
│                                                     │
│  Observação (opcional)                              │
│  [Emergência familiar_________________]             │
│                                                     │
│  ⚠️ Vale será descontado no pagamento de sexta     │
│                                                     │
│  [Cancelar]                     [Registrar Vale]   │
└─────────────────────────────────────────────────────┘
```

---

## Fluxo Detalhado

### 1-4. Abertura do Modal

**Contexto:**
1. Funcionário procura admin pessoalmente: "Preciso de um vale de R$ 100"
2. Admin acessa "Controle Semanal" no painel
3. Admin visualiza resumo da semana com todos funcionários
4. Admin clica botão "💰 Registrar Vale" (ou clica diretamente na linha do funcionário → "Dar Vale")

---

### 5-9. Carregamento dos Dados

**Passos:**
5. Sistema busca dados do funcionário selecionado
6. Sistema calcula saldo disponível em tempo real:
```javascript
   const calcularSaldoDisponivel = (funcionario, semana) => {
     // Dias já trabalhados
     const dias = presencas
       .filter(p => p.data <= hoje)
       .filter(p => p.presente === true)
       .length;
     
     // Bruto acumulado até agora
     const bruto = dias * funcionario.valor_diaria;
     
     // Vales já pegados esta semana
     const valesAnteriores = vales
       .filter(v => v.descontado === false)
       .reduce((sum, v) => sum + v.valor, 0);
     
     // Saldo disponível
     const disponivel = bruto - valesAnteriores;
     
     return {
       dias,
       bruto,
       valesAnteriores,
       disponivel
     };
   };
```
7. Sistema exibe card com resumo visual

---

### 10-14. Preenchimento do Vale

**Passos:**
10. Admin seleciona funcionário no dropdown
11. Sistema exibe saldo disponível atualizado
12. Admin digita valor do vale OU clica em atalho rápido
13. Sistema valida em tempo real:
    - ✅ Valor > 0
    - ⚠️ Valor > saldo disponível (alerta mas permite forçar)
    - ❌ Valor > 10.000 (limite de segurança)
14. Admin pode adicionar observação explicativa

**Atalhos Rápidos:**
```
[R$ 50]  [R$ 100]  [R$ 150]  [Saldo Total]
```
- Clique preenche automaticamente
- "Saldo Total" preenche com valor disponível exato

**Validação em Tempo Real:**
```javascript
const validarValor = (valor, saldoDisponivel) => {
  if (valor <= 0) {
    return {
      valido: false,
      erro: 'Valor deve ser maior que zero',
      tipo: 'erro'
    };
  }
  
  if (valor > saldoDisponivel) {
    return {
      valido: true, // Permite mas alerta
      aviso: `Vale de R$ ${valor} excede saldo disponível de R$ ${saldoDisponivel}`,
      tipo: 'aviso'
    };
  }
  
  if (valor > saldoDisponivel * 0.8) {
    return {
      valido: true,
      aviso: `Vale representa ${((valor/bruto)*100).toFixed(0)}% do salário da semana`,
      tipo: 'info'
    };
  }
  
  return { valido: true };
};
```

---

### 15-21. Salvamento do Vale

**Passos:**
15. Admin confirma clicando "Registrar Vale"
16. Sistema valida dados finais
17. Sistema envia para API

**Request:**
```json
POST /api/vales

{
  "funcionario_id": "uuid",
  "valor": 100.00,
  "observacao": "Emergência familiar",
  "semana_inicio": "2025-01-06",
  "semana_fim": "2025-01-12"
}
```

**Backend Processing:**
```javascript
async function registrarVale(req, res) {
  const { funcionario_id, valor, observacao, semana_inicio, semana_fim } = req.body;
  const admin_id = req.user.id;
  
  // Validações
  if (valor <= 0 || valor > 10000) {
    return res.status(400).json({ error: 'Valor inválido' });
  }
  
  // Verificar se semana já foi fechada
  const fechamento = await supabase
    .from('fechamentos_semanais')
    .select('*')
    .eq('funcionario_id', funcionario_id)
    .eq('semana_inicio', semana_inicio)
    .single();
  
  if (fechamento) {
    return res.status(400).json({ 
      error: 'Semana já fechada. Não é possível adicionar vales.' 
    });
  }
  
  // Calcular saldo disponível
  const saldo = await calcularSaldoDisponivel(funcionario_id, semana_inicio);
  
  // Registrar vale
  const { data, error } = await supabase
    .from('vales')
    .insert({
      funcionario_id,
      valor,
      observacao,
      semana_inicio,
      semana_fim,
      data_solicitacao: new Date(),
      descontado: false,
      autorizado_por: admin_id
    });
  
  if (error) throw error;
  
  // Alerta se vale excede saldo
  if (valor > saldo.disponivel) {
    await enviarAlerta({
      tipo: 'vale_excede_saldo',
      funcionario_id,
      valor,
      saldo_disponivel: saldo.disponivel,
      admin_id
    });
  }
  
  // Log de auditoria
  await logAudit({
    acao: 'registrar_vale',
    usuario_id: admin_id,
    funcionario_id,
    valor,
    saldo_antes: saldo.disponivel,
    saldo_depois: saldo.disponivel - valor
  });
  
  return res.status(201).json({
    message: 'Vale registrado com sucesso',
    vale: data,
    novo_saldo: saldo.disponivel - valor
  });
}
```

---

### 22-23. Feedback e Atualização

**Feedback:**
```javascript
// Toast de sucesso
showToast({
  message: `✅ Vale de R$ ${valor} registrado para ${funcionario.nome}`,
  duration: 3000,
  type: 'success'
});

// Atualizar resumo na tela
atualizarResumoSemanal();

// Atualizar saldo do funcionário no calendário
atualizarSaldoFuncionario(funcionario_id);
```

**Resultado Visual:**
```
Antes:  João Silva - Saldo: R$ 150,00
Depois: João Silva - Saldo: R$ 50,00 (após vale de R$ 100)
```

---

## Fluxos Alternativos

### FA1 - Vale Excede Saldo Disponível

**Quando:** Passo 13 (Validação)

**Fluxo:**
1. Admin digita valor maior que saldo disponível
2. Sistema exibe alerta em tempo real:
```
   ⚠️ Valor Excede Saldo
   
   Vale solicitado: R$ 200,00
   Saldo disponível: R$ 150,00
   Diferença: R$ 50,00
   
   Funcionário ficará devendo R$ 50,00 no
   fechamento semanal.
   
   Deseja continuar mesmo assim?
   
   Justificativa obrigatória:
   [Emergência médica comprovada________]
   
   [Cancelar]  [Forçar Vale]
```
3. Admin decide:
   - **Opção A:** Cancela e ajusta valor
   - **Opção B:** Fornece justificativa e força vale
4. Se forçar: Sistema registra flag `forcado: true` e justificativa
5. Audit log registra com destaque especial

---

### FA2 - Funcionário com Múltiplos Vales na Semana

**Quando:** Passo 11 (Exibir saldo)

**Fluxo:**
1. Sistema detecta que funcionário já pegou 3+ vales esta semana
2. Sistema exibe aviso informativo:
```
   ℹ️ Vales Frequentes
   
   João Silva já pegou 3 vales esta semana:
   • 06/01 - R$ 50,00 - "Compras"
   • 08/01 - R$ 50,00 - "Conta de luz"
   • 09/01 - R$ 50,00 - "Remédio"
   
   Total em vales: R$ 150,00
   
   [Ver Histórico Completo]  [Continuar]
```
3. Admin pode:
   - Ver histórico completo
   - Conversar com funcionário sobre gestão financeira
   - Continuar e registrar mais um vale normalmente

**Objetivo:** Informativo apenas, não bloqueia

---

### FA3 - Vale para Semana Futura (Raro)

**Quando:** Admin quer registrar vale para semana seguinte

**Fluxo:**
1. Admin acessa semana futura no calendário
2. Tenta registrar vale
3. Sistema exibe confirmação:
```
   ⚠️ Vale para Semana Futura
   
   Você está registrando um vale para a
   semana de 13/01 a 19/01 (próxima semana).
   
   Este vale será descontado no fechamento
   daquela semana, não da atual.
   
   [Cancelar]  [Confirmar]
```
4. Admin confirma
5. Vale vinculado à semana futura

**Uso:** Raro, mas útil para planejamento

---

### FA4 - Cancelar Vale Antes do Fechamento

**Quando:** Funcionário devolveu o dinheiro

**Fluxo:**
1. Admin acessa "Histórico de Vales" do funcionário
2. Lista mostra todos os vales não descontados
3. Admin seleciona vale específico
4. Admin clica "Cancelar Vale"
5. Sistema exibe confirmação:
```
   Cancelar Vale?
   
   Vale: R$ 100,00 de 08/01/2025
   Obs: "Emergência familiar"
   
   Motivo do cancelamento:
   [Funcionário devolveu o dinheiro____]
   
   [Voltar]  [Cancelar Vale]
```
6. Admin confirma
7. Sistema **não deleta** o vale, apenas marca:
```sql
   UPDATE vales SET
     cancelado = true,
     data_cancelamento = NOW(),
     motivo_cancelamento = 'Funcionário devolveu',
     cancelado_por = admin_id
```
8. Saldo do funcionário volta ao normal

---

## Fluxos de Exceção

### FE1 - Semana Já Fechada

**Quando:** Passo 16 (Tentar salvar)

**Problema:** Admin tenta registrar vale para semana já fechada

**Fluxo:**
1. Sistema valida se semana tem fechamento
2. Detecta `fechamento.pago = true`
3. Sistema retorna erro 400:
```json
   {
     "error": "Semana já fechada",
     "fechamento_id": "uuid",
     "data_fechamento": "2025-01-12T20:30:00Z",
     "valor_pago": 350.00
   }
```
4. Frontend exibe:
```
   ❌ Semana Já Fechada
   
   A semana de 06/01 a 12/01 já foi fechada
   e paga em 12/01 às 20:30.
   
   Não é possível adicionar vales a semanas
   já encerradas.
   
   [OK]
```

**Solução:** Admin deve registrar como vale da semana atual (se for nova)

---

### FE2 - Funcionário Inativo

**Quando:** Passo 10 (Selecionar funcionário)

**Problema:** Admin tenta dar vale para funcionário inativo

**Fluxo:**
1. Dropdown mostra apenas funcionários ativos por padrão
2. Se admin filtrar "Todos" e selecionar inativo
3. Sistema detecta `status = 'inativo'`
4. Sistema exibe alerta:
```
   ⚠️ Funcionário Inativo
   
   João Silva está marcado como inativo
   desde 05/01/2025.
   
   Tem certeza que deseja registrar vale
   para funcionário inativo?
   
   [Cancelar]  [Continuar]
```
5. Admin decide

**Casos de uso:**
- Funcionário ainda vai receber último pagamento
- Acerto de contas final

---

### FE3 - Valor Negativo ou Zero

**Quando:** Passo 12 (Digitar valor)

**Problema:** Admin digita valor inválido

**Fluxo:**
1. Admin digita "0" ou "-50"
2. Sistema valida em tempo real
3. Input fica vermelho
4. Mensagem de erro:
```
   ❌ Valor deve ser maior que zero
```
5. Botão "Registrar Vale" fica desabilitado
6. Admin corrige

---

### FE4 - Funcionário Sem Dias Trabalhados

**Quando:** Passo 11 (Calcular saldo)

**Problema:** Funcionário quer vale mas ainda não trabalhou

**Fluxo:**
1. Sistema calcula saldo disponível
2. Resultado: `dias_trabalhados = 0`, `bruto = 0`, `disponivel = 0`
3. Sistema exibe:
```
   ⚠️ Sem Saldo Disponível
   
   João Silva ainda não trabalhou nesta
   semana (0 dias marcados).
   
   Saldo disponível: R$ 0,00
   
   Deseja dar vale mesmo assim?
   (Funcionário ficará devendo)
   
   Justificativa obrigatória:
   [____________________________]
   
   [Cancelar]  [Forçar Vale]
```
4. Admin decide

**Casos de uso:**
- Emergência real do funcionário
- Adiantamento por confiança
- Será descontado da próxima semana

---

## Regras de Negócio Aplicadas

- **[RN003](../02-requisitos/regras-negocio#rn003)** - Política de vales completa
- **[RN003.1](../02-requisitos/regras-negocio#rn003)** - Vale não pode exceder saldo (exceto forçado)
- **[RN003.2](../02-requisitos/regras-negocio#rn003)** - Admin pode forçar com justificativa
- **[RN003.5](../02-requisitos/regras-negocio#rn003)** - Vale cancelável antes do fechamento
- **[RN003.6](../02-requisitos/regras-negocio#rn003)** - Desconto automático no fechamento
- **[RN012](../02-requisitos/regras-negocio#rn012)** - Auditoria de vales

---

## Requisitos Relacionados

### Funcionais
- **[RF003](../02-requisitos/funcionais#rf003)** - Gestão de Vales
- **[RF004](../02-requisitos/funcionais#rf004)** - Fechamento Semanal (desconto)

### Não-Funcionais
- **[RNF001](../02-requisitos/nao-funcionais#rnf001)** - Salvar em menos de 1s
- **[RNF003](../02-requisitos/nao-funcionais#rnf003)** - Interface clara

---

## Cenários de Teste

### CT001 - Vale normal (dentro do saldo)

**Passos:**
1. Selecionar João (saldo: R$ 150)
2. Digitar R$ 100
3. Adicionar obs: "Compras"
4. Salvar

**Resultado:**
- ✅ Vale registrado
- ✅ Saldo: R$ 150 → R$ 50
- ✅ Não há alertas

---

### CT002 - Vale excede saldo

**Passos:**
1. Selecionar Maria (saldo: R$ 100)
2. Digitar R$ 150
3. Sistema alerta
4. Forçar com justificativa
5. Salvar

**Resultado:**
- ✅ Vale registrado com flag `forcado: true`
- ✅ Saldo: R$ 100 → -R$ 50
- ✅ Audit log com destaque

---

### CT003 - Múltiplos vales

**Passos:**
1. João já tem 3 vales
2. Tentar dar 4º vale
3. Sistema mostra aviso informativo

**Resultado:**
- ✅ Aviso exibido
- ✅ Permite continuar
- ✅ Vale registrado normalmente

---

### CT004 - Cancelar vale

**Passos:**
1. Acessar histórico de vales de Pedro
2. Selecionar vale de R$ 80
3. Clicar "Cancelar"
4. Informar motivo
5. Confirmar

**Resultado:**
- ✅ Vale marcado como cancelado
- ✅ Saldo restaurado: +R$ 80
- ✅ Audit log registra

---

### CT005 - Semana fechada

**Passos:**
1. Tentar dar vale para semana já fechada
2. Sistema bloqueia

**Resultado:**
- ✅ Erro 400
- ✅ Mensagem clara
- ✅ Vale não registrado

---

## Alertas e Notificações

### Alertas para Admin

| Situação | Tipo | Mensagem |
|----------|------|----------|
| Vale > Saldo | ⚠️ Aviso | "Vale excede saldo disponível" |
| Vale > 80% bruto | ℹ️ Info | "Vale representa X% do salário" |
| 3+ vales na semana | ℹ️ Info | "Funcionário já pegou X vales" |
| Vale > R$ 500 | ⚠️ Aviso | "Valor alto - confirme" |

### Notificações para Funcionário (Futuro)

**App Mobile:**
```
✅ Vale Aprovado

Seu vale de R$ 100,00 foi aprovado.

Será descontado no pagamento de sexta.
Saldo atual: R$ 50,00
```

---

## Histórico de Vales

### Interface: Lista de Vales do Funcionário
```
┌─────────────────────────────────────────────────────┐
│  Vales - João Silva                                │
├─────────────────────────────────────────────────────┤
│                                                     │
│  Semana Atual (06/01 - 12/01)                      │
│  ┌───────────────────────────────────────────────┐ │
│  │  08/01 • R$ 50,00 • Compras                   │ │
│  │  10/01 • R$ 100,00 • Emergência familiar      │ │
│  │  ───────────────────────────────────          │ │
│  │  Total: R$ 150,00 (não descontado)            │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  Histórico                                          │
│  ┌───────────────────────────────────────────────┐ │
│  │  Semana 30/12 - 05/01                         │ │
│  │  03/01 • R$ 80,00 • Remédio                   │ │
│  │  05/01 • R$ 70,00 • Conta • ✓ Descontado     │ │
│  │  ───────────────────────────────────          │ │
│  │  23/12 - 29/12                                │ │
│  │  24/12 • R$ 100,00 • Natal • ✓ Descontado    │ │
│  │  26/12 • R$ 50,00 • CANCELADO                 │ │
│  └───────────────────────────────────────────────┘ │
│                                                     │
│  Estatísticas (Último Mês)                          │
│  • Total em vales: R$ 450,00                       │
│  • Média por semana: R$ 112,50                     │
│  • Maior vale: R$ 150,00                           │
└─────────────────────────────────────────────────────┘
```

---

## Métricas de Sucesso

| Métrica | Meta |
|---------|------|
| Tempo de registro | menos de 1 min |
| Vales forçados | menos de 20%/mês |
| Vales cancelados | menos de 5%/mês |
| Conflitos (semana fechada) | menos de 1%/mês |
| Satisfação funcionários | >8/10 |

---

## Notas de Implementação

### Otimizações Futuras

- [ ] Solicitação de vale pelo app (funcionário pede, admin aprova)
- [ ] Limite mensal de vales por funcionário
- [ ] Alerta se padrão de vales indica problema financeiro
- [ ] Histórico comparativo (este mês vs mês passado)
- [ ] Exportar histórico de vales (Excel)

---