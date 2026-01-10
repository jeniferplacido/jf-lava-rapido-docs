---
sidebar_position: 3
last_update:
  date: 2026-01-06
  author: Jenifer
---

# UC002 - Finalizar Atendimento

:::info Caso de Uso Importante
Complementa o UC001. Marca conclusão do serviço e registra foto final.
:::

---

## Metadados

| Atributo | Valor |
|----------|-------|
| **ID** | UC002 |
| **Nome** | Finalizar Atendimento |
| **Ator Principal** | Funcionário |
| **Atores Secundários** | Sistema |
| **Prioridade** | 🔴 Alta |
| **Complexidade** | Média |
| **Frequência** | ~100x/dia |
| **Tempo Médio** | 1-2 minutos |

---

## Descrição

**Objetivo:**  
Funcionário marca atendimento como concluído, tira foto "DEPOIS" e registra o faturamento do serviço.

**Pré-condições:**
- [x] Atendimento existe com status "aguardando" ou "em_andamento"
- [x] Serviço foi realizado
- [x] Funcionário autenticado
- [x] App tem acesso à câmera

**Pós-condições:**
- [x] Status atualizado para "concluído"
- [x] Foto DEPOIS armazenada
- [x] Tempo de conclusão registrado
- [x] Faturamento contabilizado
- [x] Atendimento sai da fila de pendentes

---

## Fluxo Principal
```mermaid
sequenceDiagram
    participant F as Funcionário
    participant A as App Mobile
    participant API as Backend
    participant DB as Banco de Dados
    participant S3 as Storage
    
    F->>A: 1. Abre lista de atendimentos
    A->>API: 2. GET /atendimentos?status=pendente
    API->>DB: 3. SELECT * WHERE status IN (aguardando, em_andamento)
    DB-->>API: 4. Retorna lista
    API-->>A: 5. Lista de pendentes
    A->>F: 6. Exibe atendimentos em andamento
    
    F->>A: 7. Seleciona atendimento
    A->>F: 8. Exibe detalhes
    F->>A: 9. Clica "Tirar Foto DEPOIS"
    A->>F: 10. Abre câmera
    F->>A: 11. Tira foto
    A->>A: 12. Comprime foto
    A->>F: 13. Exibe preview
    
    F->>A: 14. Revisa dados (opcional)
    F->>A: 15. Clica "FINALIZAR E COBRAR"
    
    A->>API: 16. PATCH /atendimentos/:id/finalizar + foto
    API->>S3: 17. Upload foto DEPOIS
    S3-->>API: 18. Retorna URL
    API->>DB: 19. UPDATE atendimentos SET status=concluido, foto_depois_url, tempo_fim
    DB-->>API: 20. Confirmação
    API-->>A: 21. Status 200 OK
    
    A->>F: 22. ✅ "Atendimento finalizado! R$ X cobrado"
    A->>F: 23. Volta para lista (atendimento removido)
```

---

## Fluxo Detalhado

### 1-6. Acessar Lista de Pendentes

**Interface:**
```
┌─────────────────────────────────┐
│  Em Andamento (3)              │
├─────────────────────────────────┤
│                                 │
│  🚗 ABC1234 - João Silva        │
│  Lavagem Completa + Enceramento │
│  Iniciado há 35min              │
│  [Ver Detalhes]                 │
│                                 │
│  🚗 DEF5678 - Maria Costa       │
│  Polimento                      │
│  Iniciado há 1h 20min ⚠️        │
│  [Ver Detalhes]                 │
│                                 │
│  🚗 GHI9012 - Pedro Lima        │
│  Higienização                   │
│  Iniciado há 15min              │
│  [Ver Detalhes]                 │
└─────────────────────────────────┘
```

**Ordenação:**
- Mais antigos primeiro (evitar esquecimento)
- Alerta se >2 horas em andamento

---

### 7-8. Visualizar Detalhes

**Passos:**
7. Funcionário toca em um atendimento
8. Sistema exibe tela de detalhes

**Interface:**
```
┌─────────────────────────────────┐
│  ← Atendimento #1234            │
├─────────────────────────────────┤
│                                 │
│  🚗 ABC1234 - João Silva        │
│  Fiat Uno Branco                │
│                                 │
│  📷 FOTO ANTES                  │
│  [Miniatura da foto]            │
│                                 │
│  SERVIÇOS REALIZADOS            │
│  • Lavagem Completa ... R$ 50   │
│  • Enceramento ........ R$ 80   │
│                                 │
│  💰 TOTAL: R$ 130,00            │
│  💳 Forma: PIX                  │
│                                 │
│  ⏱️ Iniciado: 14:30 (há 35min) │
│  👷 Responsável: Maria Santos   │
│                                 │
│  [📷 Tirar Foto DEPOIS]         │
│  [❌ Cancelar Atendimento]      │
└─────────────────────────────────┘
```

---

### 9-13. Captura Foto DEPOIS

**Passos:**
9. Funcionário toca "Tirar Foto DEPOIS"
10. Sistema abre câmera
11. Funcionário tira foto do resultado
12. Sistema comprime foto (menos de 1MB)
13. Sistema exibe preview lado a lado com foto ANTES

**Comparação Visual:**
```
┌──────────────────────────────────┐
│  ANTES          DEPOIS           │
│  [Foto 1]       [Foto 2]         │
│                                  │
│  [Refazer Foto]  [Confirmar]    │
└──────────────────────────────────┘
```

---

### 14-15. Revisão e Confirmação

**Passos:**
14. Funcionário revisa:
    - Serviços corretos? ✅
    - Valor correto? ✅
    - Fotos ok? ✅
15. Funcionário toca "FINALIZAR E COBRAR"

**Confirmação:**
```
┌─────────────────────────────────┐
│  Finalizar Atendimento?         │
├─────────────────────────────────┤
│                                 │
│  Cliente: João Silva            │
│  Valor: R$ 130,00               │
│  Pagamento: PIX                 │
│                                 │
│  ⚠️ Esta ação não pode ser      │
│  desfeita após confirmar.       │
│                                 │
│  [Cancelar]  [Confirmar]        │
└─────────────────────────────────┘
```

---

### 16-21. Processamento Backend

**Request:**
```json
PATCH /api/atendimentos/:id/finalizar
Content-Type: multipart/form-data

{
  "foto_depois": <binary>,
  "tempo_fim": "2025-01-06T15:05:00Z",
  "observacoes_finalizacao": "Cliente muito satisfeito"
}
```

**Backend Processing:**
```javascript
// API Handler
async function finalizarAtendimento(req, res) {
  const { id } = req.params;
  const { foto_depois, tempo_fim, observacoes_finalizacao } = req.body;
  
  // 1. Validar que atendimento existe e está pendente
  const atendimento = await supabase
    .from('atendimentos')
    .select('*')
    .eq('id', id)
    .single();
  
  if (!atendimento) {
    return res.status(404).json({ error: 'Atendimento não encontrado' });
  }
  
  if (atendimento.status === 'concluido') {
    return res.status(400).json({ error: 'Atendimento já finalizado' });
  }
  
  // 2. Upload foto
  let foto_depois_url = null;
  if (foto_depois) {
    const filename = `${id}_depois_${Date.now()}.jpg`;
    const { data, error } = await supabase.storage
      .from('atendimentos-fotos')
      .upload(filename, foto_depois);
    
    if (error) throw error;
    foto_depois_url = data.publicUrl;
  }
  
  // 3. Atualizar status
  await supabase
    .from('atendimentos')
    .update({
      status: 'concluido',
      foto_depois_url,
      tempo_fim,
      observacoes_finalizacao,
      updated_at: new Date()
    })
    .eq('id', id);
  
  // 4. Log de auditoria
  await logAudit({
    acao: 'finalizar_atendimento',
    usuario_id: req.user.id,
    atendimento_id: id,
    valor: atendimento.valor_total
  });
  
  return res.json({
    message: 'Atendimento finalizado com sucesso',
    valor_cobrado: atendimento.valor_total
  });
}
```

---

### 22-23. Feedback e Conclusão

**Feedback:**
```javascript
// Toast de sucesso
showToast({
  message: `✅ Atendimento finalizado!
R$ ${valor_total} cobrado`,
  duration: 4000,
  type: 'success'
});

// Vibração
Vibration.vibrate([100, 50, 100]);

// Animação de "check" verde
playSuccessAnimation();
```

**Navegação:**
- Retorna para lista de atendimentos
- Atendimento finalizado não aparece mais na lista
- Contador de pendentes atualizado

---

## Fluxos Alternativos

### FA1 - Finalizar sem foto DEPOIS

**Quando:** Passo 9 (Funcionário vai tirar foto)

**Fluxo:**
1. Funcionário toca "Continuar sem Foto DEPOIS"
2. Sistema exibe aviso:
```
   ⚠️ Foto DEPOIS Recomendada
   
   Foto do resultado é importante para:
   • Comprovar qualidade do serviço
   • Proteção em reclamações
   
   [Tirar Foto]  [Continuar sem Foto]
```
3. Funcionário confirma "Continuar sem Foto"
4. Sistema marca observação: "Sem foto final"
5. Fluxo continua no passo 14 (Revisão)

---

### FA2 - Editar valor antes de finalizar

**Quando:** Passo 14 (Revisão)

**Fluxo:**
1. Funcionário toca no valor total
2. Sistema abre modal de edição:
```
   Ajustar Valor Total
   
   Valor Original: R$ 130,00
   Novo Valor: [R$ 120,00___]
   
   Motivo do ajuste:
   [Cliente frequente - desconto 10%]
   
   [Cancelar]  [Aplicar]
```
3. Funcionário informa novo valor e motivo
4. Sistema valida (valor > 0)
5. Sistema registra ajuste no audit_log
6. Fluxo continua normalmente com valor ajustado

---

### FA3 - Adicionar observação final

**Quando:** Passo 14 (Revisão)

**Fluxo:**
1. Funcionário toca "Adicionar Observação"
2. Sistema abre textarea
3. Funcionário digita observações:
```
   Exemplos:
   "Cliente pediu para caprichar no vidro traseiro"
   "Carro muito sujo, levou 20min a mais"
   "Cliente elogiou o serviço"
```
4. Sistema salva em `observacoes_finalizacao`
5. Fluxo continua normalmente

---

### FA4 - Marcar como "Em Andamento" primeiro

**Quando:** Passo 7 (Selecionar atendimento com status "aguardando")

**Fluxo:**
1. Funcionário seleciona atendimento "aguardando"
2. Sistema detecta status
3. Sistema exibe:
```
   Iniciar Serviço?
   
   Este atendimento ainda não foi iniciado.
   
   [Iniciar Agora]  [Ver Detalhes]
```
4. Funcionário clica "Iniciar Agora"
5. Sistema atualiza: `status = 'em_andamento'`, `tempo_inicio = NOW()`
6. Sistema exibe detalhes
7. Fluxo continua normalmente

---

## Fluxos de Exceção

### FE1 - Atendimento já finalizado

**Quando:** Passo 16 (Enviar para API)

**Problema:** Outro funcionário/admin já finalizou

**Fluxo:**
1. API valida status
2. Detecta `status = 'concluido'`
3. API retorna erro 400:
```json
   {
     "error": "Atendimento já foi finalizado",
     "finalized_at": "2025-01-06T15:00:00Z",
     "finalized_by": "João Silva"
   }
```
4. App exibe alerta:
```
   ℹ️ Atendimento Já Finalizado
   
   Este atendimento foi finalizado por
   João Silva às 15:00.
   
   [OK]
```
5. App remove atendimento da lista local
6. Funcionário seleciona outro atendimento

---

### FE2 - Erro no upload da foto DEPOIS

**Quando:** Passo 17 (Upload foto)

**Problema:** Storage indisponível, timeout

**Fluxo:**
1. Upload da foto falha
2. API marca: `foto_depois_url = "PENDING_UPLOAD"`
3. API finaliza atendimento mesmo assim
4. API retorna sucesso parcial:
```json
   {
     "status": "concluido",
     "warning": "Foto será enviada em segundo plano"
   }
```
5. Sistema tenta reenviar em background (3 tentativas)
6. Se sucesso: Atualiza URL
7. Se falha: Admin pode fazer upload manual

---

### FE3 - Atendimento muito antigo (>4 horas)

**Quando:** Passo 15 (Confirmar)

**Problema:** Atendimento está em andamento há muito tempo

**Fluxo:**
1. Sistema detecta: `tempo_inicio` foi há mais de 4 horas
2. Sistema exibe alerta:
```
   ⚠️ Atendimento Antigo
   
   Este atendimento foi iniciado há 5h 30min.
   Tem certeza que deseja finalizá-lo agora?
   
   Motivo do atraso (opcional):
   [Carro ficou no estacionamento]
   
   [Cancelar]  [Finalizar Mesmo Assim]
```
3. Funcionário pode adicionar justificativa
4. Sistema registra no audit_log
5. Fluxo continua normalmente

---

### FE4 - Cliente não pagou

**Quando:** Passo 15 (Confirmar finalização)

**Problema:** Cliente ainda não efetuou pagamento

**Opção 1: Bloquear finalização**
```
❌ Pagamento Não Confirmado

Confirme o pagamento antes de
finalizar o atendimento.

Cliente pagou? (R$ 130,00)
○ Sim   ○ Não, vai pagar depois

[Cancelar]  [Confirmar Pagamento]
```

**Opção 2: Permitir com flag (MVP)**
- Sistema permite finalizar
- Admin controla recebimentos manualmente
- Possível implementar "status_pagamento" no futuro

**Decisão de Produto:**
MVP não controla status de pagamento. Sistema assume que:
- Dinheiro/PIX = pago na hora
- Débito/Crédito = maquininha processa

---

## Regras de Negócio Aplicadas

- **[RN004.1](../02-requisitos/regras-negocio#rn004)** - Status "Concluído" fatura
- **[RN004.5](../02-requisitos/regras-negocio#rn004)** - Só quem criou pode finalizar (ou admin)
- **[RN004.7](../02-requisitos/regras-negocio#rn004)** - Foto DEPOIS recomendada mas opcional
- **[RN012](../02-requisitos/regras-negocio#rn012)** - Auditoria de finalização

---

## Requisitos Relacionados

### Funcionais
- **[RF005](../02-requisitos/funcionais#rf005)** - Novo Atendimento

### Não-Funcionais
- **[RNF001](../02-requisitos/nao-funcionais#rnf001)** - Upload foto menos de 5s
- **[RNF003](../02-requisitos/nao-funcionais#rnf003)** - Interface intuitiva

---

## Cenários de Teste

### CT001 - Finalizar com sucesso

**Passos:**
1. Selecionar atendimento "em_andamento"
2. Tirar foto DEPOIS
3. Revisar dados
4. Confirmar

**Resultado:**
- ✅ Status = "concluido"
- ✅ Foto salva
- ✅ Toast de sucesso
- ✅ Remove da lista

---

### CT002 - Finalizar sem foto

**Passos:**
1. Selecionar atendimento
2. Clicar "Continuar sem Foto"
3. Confirmar aviso
4. Finalizar

**Resultado:**
- ✅ `foto_depois_url = null`
- ✅ Observação registrada
- ✅ Finaliza normalmente

---

### CT003 - Atendimento >4h

**Passos:**
1. Criar atendimento antigo (mock)
2. Tentar finalizar

**Resultado:**
- ✅ Alerta de tempo
- ✅ Solicita justificativa
- ✅ Log de auditoria

---

## Métricas de Sucesso

| Métrica | Meta |
|---------|------|
| Tempo médio de finalização | menos de 2 min |
| Taxa de foto DEPOIS | >80% |
| Atendimentos >4h | menos de 5% |
| Erros de finalização | menos de 2% |

---

