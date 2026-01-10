---
sidebar_position: 2
last_update:
  date: 2026-01-06
  author: Jenifer
---

# UC001 - Registrar Novo Atendimento

:::danger Caso de Uso Crítico
Esta é a funcionalidade **MAIS IMPORTANTE** do sistema. Será usada ~100x por dia.
:::

---

## Metadados

| Atributo | Valor |
|----------|-------|
| **ID** | UC001 |
| **Nome** | Registrar Novo Atendimento |
| **Ator Principal** | Funcionário |
| **Atores Secundários** | Sistema (cálculos automáticos) |
| **Prioridade** | 🔴 Crítica |
| **Complexidade** | Alta |
| **Frequência** | ~100x/dia |
| **Tempo Médio** | 2-3 minutos |

---

## Descrição

**Objetivo:**  
Funcionário registra um atendimento completo de veículo, incluindo fotos, serviços realizados e forma de pagamento.

**Pré-condições:**
- [x] Funcionário autenticado no app mobile
- [x] Cliente trouxe o veículo
- [x] App tem acesso à câmera
- [x] Conexão com internet disponível (ou offline básico)

**Pós-condições:**
- [x] Atendimento criado no banco de dados
- [x] Fotos armazenadas no storage
- [x] Cliente vinculado ou criado (se novo)
- [x] Faturamento atualizado no dashboard
- [x] Histórico do cliente atualizado

---

## Fluxo Principal (Happy Path)
```mermaid
sequenceDiagram
    participant F as Funcionário
    participant A as App Mobile
    participant API as Backend
    participant DB as Banco de Dados
    participant S3 as Storage
    
    F->>A: 1. Abre app
    A->>F: 2. Exibe tela inicial
    F->>A: 3. Clica "Novo Atendimento"
    A->>F: 4. Exibe formulário vazio
    
    F->>A: 5. Clica "Foto ANTES"
    A->>F: 6. Abre câmera
    F->>A: 7. Tira foto
    A->>A: 8. Comprime foto (max 1MB)
    A->>F: 9. Exibe preview
    
    F->>A: 10. Digita placa "ABC1234"
    A->>API: 11. Busca histórico por placa
    API->>DB: 12. SELECT * FROM clientes WHERE placa
    DB-->>API: 13. Retorna dados (ou null)
    API-->>A: 14. Resposta com histórico
    A->>F: 15. Exibe "João Silva - Fiat Uno" (se existe)
    
    F->>A: 16. Seleciona serviços
    A->>A: 17. Calcula total automaticamente
    A->>F: 18. Exibe "TOTAL: R$ 180,00"
    
    F->>A: 19. Seleciona forma pagamento (PIX)
    F->>A: 20. Confirma "quem atende" (dropdown)
    F->>A: 21. Clica "INICIAR ATENDIMENTO"
    
    A->>API: 22. POST /api/atendimentos + foto
    API->>DB: 23. INSERT INTO atendimentos
    DB-->>API: 24. Retorna ID
    API->>S3: 25. Upload foto para storage
    S3-->>API: 26. Retorna URL
    API->>DB: 27. UPDATE atendimentos SET foto_antes_url
    DB-->>API: 28. Confirmação
    API-->>A: 29. Status 201 Created
    
    A->>F: 30. ✅ "Atendimento registrado!"
    A->>F: 31. Volta para tela inicial
```

---

## Fluxo Passo a Passo (Detalhado)

### 1-4. Abertura do Formulário

**Passos:**
1. Funcionário abre app
2. Sistema exibe tela inicial com lista de atendimentos
3. Funcionário toca no botão flutuante "+" (Novo Atendimento)
4. Sistema exibe formulário vazio

**Interface:**
```
┌─────────────────────────────────┐
│  ← Novo Atendimento             │
├─────────────────────────────────┤
│                                 │
│  [📷 Foto ANTES]  [📷 Foto     │
│                    DEPOIS]      │
│                                 │
│  🚗 Placa do Carro              │
│  [____________]                 │
│                                 │
│  Selecione os Serviços          │
│  ☐ Lavagem Simples ... R$ 30   │
│  ☐ Lavagem Completa .. R$ 50   │
│  ...                            │
└─────────────────────────────────┘
```

---

### 5-9. Captura da Foto ANTES

**Passos:**
5. Funcionário toca em "📷 Foto ANTES"
6. Sistema solicita permissão de câmera (se primeira vez)
7. Sistema abre câmera nativa
8. Funcionário tira foto do veículo
9. Sistema comprime foto automaticamente
10. Sistema exibe preview da foto

**Validações:**
- [ ] Permissão de câmera concedida
- [ ] Foto capturada com sucesso
- [ ] Compressão reduz tamanho para menos de 1MB
- [ ] Preview carregado corretamente

**Tratamento de Erros:**
```javascript
// Se câmera falhar
if (cameraError) {
  showAlert({
    title: 'Erro na Câmera',
    message: 'Não foi possível acessar a câmera',
    actions: [
      { text: 'Tentar Novamente', onPress: retryCamera },
      { text: 'Continuar sem Foto', onPress: skipPhoto }
    ]
  });
}
```

---

### 10-15. Busca por Placa

**Passos:**
10. Funcionário digita placa no input
11. Sistema normaliza placa (uppercase, remove traços)
12. Sistema busca automaticamente após 2 caracteres (debounce 300ms)
13. API consulta banco de dados
14. Se encontrado: Retorna nome, telefone, modelo, cor
15. Sistema preenche dados automaticamente e exibe ao usuário

**Auto-complete:**
```
Digitando: "AB"
Sistema sugere:
  ABC1234 - João Silva - Fiat Uno
  ABC5678 - Maria Costa - VW Gol
  
Funcionário seleciona ou continua digitando
```

**Normalização:**
```javascript
// Exemplos
"abc-1234" → "ABC1234"
"ABC 1234" → "ABC1234"
"abc1d34"  → "ABC1D34" // Mercosul
```

**Se placa não existe:**
```
Sistema exibe:
"🆕 Primeira visita deste veículo!
Nome do cliente (opcional): [___________]"
```

---

### 16-18. Seleção de Serviços

**Passos:**
16. Funcionário marca checkboxes dos serviços realizados
17. Sistema calcula total em tempo real
18. Sistema exibe valor atualizado a cada clique

**Cálculo Automático:**
```javascript
// Exemplo
Serviços selecionados:
  ☑ Lavagem Completa ... R$ 50,00
  ☑ Enceramento ........ R$ 80,00
  ☐ Polimento .......... R$ 120,00
  
Total = R$ 50 + R$ 80 = R$ 130,00
```

**Validações:**
- [ ] Pelo menos 1 serviço selecionado
- [ ] Valores sempre positivos
- [ ] Total calculado corretamente

---

### 19-21. Finalização do Registro

**Passos:**
19. Funcionário seleciona forma de pagamento (radio button)
20. Funcionário confirma quem está atendendo (dropdown pré-selecionado com ele mesmo)
21. Funcionário toca "INICIAR ATENDIMENTO"

**Validação Final:**
```javascript
// Antes de enviar
const validacao = {
  placa: placaValida(placa), // Regex
  servicos: servicos.length > 0,
  formaPagamento: !!formaPagamento,
  funcionarioId: !!funcionarioId
};

if (!Object.values(validacao).every(v => v)) {
  showError('Preencha todos os campos obrigatórios');
  return;
}
```

---

### 22-29. Salvamento no Backend

**Passos:**
22. App envia requisição POST para API
23. API valida dados (server-side validation)
24. API cria registro de atendimento
25. API faz upload da foto para storage
26. API atualiza URL da foto no atendimento
27. API retorna sucesso com ID do atendimento

**Request Payload:**
```json
POST /api/atendimentos
Content-Type: multipart/form-data

{
  "placa": "ABC1234",
  "cliente_nome": "João Silva",
  "servicos": [
    {"servico_id": "uuid1", "preco": 50.00},
    {"servico_id": "uuid2", "preco": 80.00}
  ],
  "valor_total": 130.00,
  "forma_pagamento": "pix",
  "funcionario_id": "uuid-func",
  "observacoes": "",
  "foto_antes": <binary>
}
```

**Response:**
```json
{
  "id": "uuid-atendimento",
  "status": "aguardando",
  "created_at": "2025-01-06T14:30:00Z",
  "message": "Atendimento registrado com sucesso"
}
```

---

### 30-31. Feedback ao Usuário

**Passos:**
30. Sistema exibe toast de sucesso "✅ Atendimento registrado!"
31. Sistema volta para tela inicial (lista de atendimentos)
32. Novo atendimento aparece no topo da lista

**Feedback Visual:**
```javascript
showToast({
  message: '✅ Atendimento registrado com sucesso!',
  duration: 3000,
  type: 'success'
});

// Vibração tátil de confirmação
Vibration.vibrate(100);
```

---

## Fluxos Alternativos

### FA1 - Cliente não quer foto ANTES

**Quando:** Passo 5 (Funcionário vai tirar foto)

**Fluxo:**
1. Cliente solicita não tirar foto
2. Funcionário toca "Pular Foto"
3. Sistema exibe confirmação: "Foto recomendada para qualidade. Continuar sem?"
4. Funcionário confirma
5. Sistema marca campo `foto_antes` como `null` com observação
6. Fluxo continua no passo 10 (digitar placa)

**Interface:**
```
⚠️ Foto Recomendada

Foto ANTES é importante para:
- Qualidade do serviço
- Proteção em caso de reclamação

[Tirar Foto]  [Continuar sem Foto]
```

---

### FA2 - Placa já existe no sistema

**Quando:** Passo 11 (Busca por placa)

**Fluxo:**
1. Sistema encontra placa no banco
2. Sistema preenche automaticamente:
   - Nome do cliente
   - Modelo e cor do carro
   - Telefone (se tiver)
3. Sistema exibe histórico resumido:
```
   ✓ João Silva - Fiat Uno Branco
   Última visita: 02/01/2025 (há 4 dias)
   Serviço favorito: Lavagem Completa
```
4. Funcionário pode atualizar dados se necessário
5. Fluxo continua normalmente

---

### FA3 - Funcionário quer adicionar observação

**Quando:** Antes do passo 21 (Confirmar)

**Fluxo:**
1. Funcionário toca em "Adicionar Observação" (campo opcional)
2. Sistema abre textarea
3. Funcionário digita observação
```
   Exemplo: "Cliente pediu cera extra no capô"
   Exemplo: "Arranhão no para-choque já existia"
```
4. Sistema salva observação junto com o atendimento
5. Fluxo continua normalmente

---

### FA4 - Desconto ou acréscimo no valor

**Quando:** Após passo 18 (Total calculado)

**Fluxo:**
1. Funcionário toca no valor total
2. Sistema permite editar manualmente
3. Sistema calcula diferença
4. Sistema solicita justificativa:
```
   Valor original: R$ 130,00
   Valor ajustado: R$ 120,00
   Diferença: -R$ 10,00 (desconto)
   
   Motivo: [_____Cliente frequente_____]
```
5. Sistema registra ajuste no audit_log
6. Fluxo continua normalmente

---

## Fluxos de Exceção

### FE1 - Erro ao tirar foto

**Quando:** Passo 7 (Tirar foto)

**Problema:** Câmera falha (hardware, permissão negada, erro desconhecido)

**Fluxo:**
1. Sistema detecta erro
2. Sistema exibe alerta:
```
   ❌ Erro na Câmera
   
   Não foi possível acessar a câmera.
   Verifique as permissões do app.
   
   [Abrir Configurações]  [Continuar sem Foto]
```
3. **Opção A:** Funcionário abre configurações e concede permissão
   - Volta para o app
   - Tenta novamente
4. **Opção B:** Funcionário continua sem foto
   - Fluxo vai para FA1 (sem foto)

**Prevenção:**
- Solicitar permissão na primeira vez que abre o app
- Instruções claras nas configurações

---

### FE2 - Placa inválida

**Quando:** Passo 10 (Digitar placa)

**Problema:** Formato de placa não reconhecido

**Fluxo:**
1. Funcionário digita placa inválida: "12-ABCD"
2. Sistema valida em tempo real (debounce)
3. Sistema exibe erro abaixo do input:
```
   ❌ Placa inválida
   Use formato: ABC-1234 ou ABC1D34
```
4. Botão "Iniciar Atendimento" fica desabilitado
5. Funcionário corrige placa
6. Sistema valida novamente
7. Se válida: Remove erro e habilita botão
8. Fluxo continua normalmente

**Validação:**
```javascript
const placaRegex = /^[A-Z]{3}-?[0-9][A-Z0-9][0-9]{2}$/;

// Válido:
"ABC-1234" ✅
"ABC1234"  ✅
"ABC1D34"  ✅

// Inválido:
"12-ABCD"  ❌
"AB-123"   ❌
```

---

### FE3 - Nenhum serviço selecionado

**Quando:** Passo 21 (Confirmar)

**Problema:** Funcionário tenta confirmar sem selecionar serviços

**Fluxo:**
1. Funcionário toca "Iniciar Atendimento"
2. Sistema valida: `servicos.length === 0`
3. Sistema exibe alerta:
```
   ⚠️ Selecione pelo menos 1 serviço
```
4. Sistema foca no campo de serviços (scroll automático)
5. Funcionário seleciona serviços
6. Tenta novamente
7. Fluxo continua normalmente

---

### FE4 - Erro ao salvar no backend

**Quando:** Passo 22 (Enviar para API)

**Problema:** Falha de rede, servidor fora, timeout

**Fluxo:**
1. App envia requisição
2. Timeout após 30 segundos ou erro de rede
3. Sistema exibe erro:
```
   ❌ Erro ao salvar
   
   Não foi possível salvar o atendimento.
   Seus dados foram salvos localmente.
   
   [Tentar Novamente]  [Salvar Offline]
```
4. **Opção A:** Tentar novamente
   - Reenvia requisição
   - Se sucesso: Continua normalmente
5. **Opção B:** Salvar offline
   - Dados salvos localmente (SQLite/AsyncStorage)
   - Badge de "pendente sync" na tela inicial
   - Retry automático quando conexão retornar
   - Notifica usuário quando sincronizar

**Implementação Offline:**
```javascript
// Salvar localmente
await AsyncStorage.setItem(
  `atendimento_${uuid}`,
  JSON.stringify({
    ...atendimentoData,
    status: 'pending_sync',
    created_at: new Date().toISOString()
  })
);

// Retry quando conectar
NetInfo.addEventListener(state => {
  if (state.isConnected) {
    syncPendingAtendimentos();
  }
});
```

---

### FE5 - Upload de foto falha

**Quando:** Passo 25 (Upload foto)

**Problema:** Storage indisponível, timeout, tamanho excedido

**Fluxo:**
1. API cria atendimento com sucesso (status 201)
2. Upload da foto falha
3. API marca: `foto_antes_url = "PENDING_UPLOAD"`
4. API retorna sucesso parcial:
```json
   {
     "id": "uuid",
     "status": "aguardando",
     "warning": "Foto será enviada em segundo plano"
   }
```
5. Sistema tenta reenviar foto em background
6. Retry até 3 tentativas (exponential backoff)
7. Se sucesso: Atualiza URL no banco
8. Se falha definitiva: Admin pode fazer upload manual depois

---

## Regras de Negócio Aplicadas

- **[RN004.1](../02-requisitos/regras-negocio#rn004)** - Apenas "Concluído" entra no faturamento
- **[RN004.6](../02-requisitos/regras-negocio#rn004)** - Foto ANTES é recomendada mas opcional
- **[RN005.1](../02-requisitos/regras-negocio#rn005)** - Uma placa = um cliente
- **[RN005.4](../02-requisitos/regras-negocio#rn005)** - Normalização de placa
- **[RN006.1](../02-requisitos/regras-negocio#rn006)** - Preço praticado é salvo
- **[RN009](../02-requisitos/regras-negocio#rn009)** - Validações de integridade

---

## Requisitos Relacionados

### Funcionais
- **[RF005](../02-requisitos/funcionais#rf005)** - Novo Atendimento (App Mobile)
- **[RF006](../02-requisitos/funcionais#rf006)** - Busca por Placa

### Não-Funcionais
- **[RNF001](../02-requisitos/nao-funcionais#rnf001)** - Performance (upload menos de 5s)
- **[RNF002](../02-requisitos/nao-funcionais#rnf002)** - Segurança (validação)
- **[RNF003](../02-requisitos/nao-funcionais#rnf003)** - Usabilidade (interface simples)

---

## Interfaces Relacionadas

- [App Mobile - Novo Atendimento](/docs/07-interfaces/app-mobile#novo-atendimento)
- [App Mobile - Buscar Histórico](/docs/07-interfaces/app-mobile#buscar-historico)

---

## Cenários de Teste

### CT001 - Fluxo completo com sucesso

**Pré-condição:** Funcionário logado, cliente novo

**Passos:**
1. Abrir "Novo Atendimento"
2. Tirar foto ANTES
3. Digitar placa "XYZ9999"
4. Preencher nome "Teste Cliente"
5. Selecionar "Lavagem Completa" (R$ 50)
6. Selecionar pagamento "PIX"
7. Confirmar funcionário
8. Clicar "Iniciar Atendimento"

**Resultado Esperado:**
- ✅ Atendimento criado com ID válido
- ✅ Cliente criado no banco
- ✅ Foto salva no storage
- ✅ Toast de sucesso exibido
- ✅ Volta para tela inicial
- ✅ Atendimento aparece na lista

---

### CT002 - Cliente já cadastrado

**Pré-condição:** Placa ABC1234 já existe no sistema

**Passos:**
1. Abrir "Novo Atendimento"
2. Digitar placa "ABC1234"
3. Verificar auto-complete

**Resultado Esperado:**
- ✅ Sistema sugere "ABC1234 - João Silva - Fiat Uno"
- ✅ Nome pré-preenchido
- ✅ Modelo/cor exibidos
- ✅ Histórico resumido visível

---

### CT003 - Sem foto

**Passos:**
1. Abrir "Novo Atendimento"
2. Clicar "Continuar sem Foto"
3. Preencher demais campos
4. Confirmar

**Resultado Esperado:**
- ✅ Sistema permite continuar
- ✅ `foto_antes_url = null`
- ✅ Observação: "Cliente não autorizou foto"

---

### CT004 - Placa inválida

**Passos:**
1. Digitar placa "123-ABCD"
2. Tentar confirmar

**Resultado Esperado:**
- ✅ Erro: "Placa inválida"
- ✅ Botão desabilitado
- ✅ Focus no campo placa

---

### CT005 - Nenhum serviço selecionado

**Passos:**
1. Preencher tudo exceto serviços
2. Tentar confirmar

**Resultado Esperado:**
- ✅ Alerta: "Selecione pelo menos 1 serviço"
- ✅ Não envia para API
- ✅ Focus nos serviços

---

### CT006 - Erro de rede

**Pré-condição:** Simular offline

**Passos:**
1. Desligar Wi-Fi/dados
2. Preencher atendimento
3. Confirmar

**Resultado Esperado:**
- ✅ Erro: "Sem conexão"
- ✅ Opção "Salvar Offline"
- ✅ Dados salvos localmente
- ✅ Badge "pendente" na lista

---

## Métricas de Sucesso

| Métrica | Meta | Medição |
|---------|------|---------|
| Tempo médio de registro | menos de 3 minutos | Analytics |
| Taxa de erro | menos de 5% | Logs de erro |
| Uso de foto ANTES | >80% | Contador |
| Satisfação funcionário | >8/10 | Survey mensal |
| Sync offline sucesso | >95% | Logs |

---

## Notas de Implementação

### Prioridade de Desenvolvimento

1. 🔴 **Fase 1:** Fluxo principal (sem foto, sem offline)
2. 🟡 **Fase 2:** Upload de fotos
3. 🟢 **Fase 3:** Modo offline básico
4. 🟢 **Fase 4:** Auto-complete avançado

### Otimizações Futuras

- [ ] OCR para ler placa automaticamente (câmera)
- [ ] Sugestão inteligente de serviços (baseado em histórico)
- [ ] Templates de atendimento rápido
- [ ] Geolocalização automática (check-in)

---


