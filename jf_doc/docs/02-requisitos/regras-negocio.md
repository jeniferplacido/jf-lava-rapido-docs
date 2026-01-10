---
sidebar_position: 3
last_update:
  date: 2026-01-06
  author: Jenifer
---

# Regras de Negócio

Especificação das lógicas e políticas que governam o domínio do sistema JF Lava-Rápido.

---

## O que são Regras de Negócio?

As regras de negócio definem **como o sistema deve se comportar** em situações específicas do domínio. Diferente dos requisitos funcionais (o que o sistema faz), as regras de negócio explicam **por que** e **como** as coisas funcionam.

---

## RN001 - Cálculo de Folha Semanal

:::info Contexto
Funcionários são pagos semanalmente (segunda a domingo) por diária.
:::

### Fórmula Base
```
VALOR_BRUTO = DIAS_TRABALHADOS × VALOR_DIÁRIA
VALOR_VALES = SUM(vales da semana)
VALOR_LÍQUIDO = VALOR_BRUTO - VALOR_VALES
```

### Exemplo Prático

**Funcionário:** João Silva  
**Diária:** R$ 100,00  
**Semana:** 06/01 a 12/01/2025

| Dia | Trabalhou? | Observação |
|-----|------------|------------|
| Seg 06/01 | ✅ Sim | |
| Ter 07/01 | ✅ Sim | |
| Qua 08/01 | ✅ Sim | Pegou vale R$ 50 |
| Qui 09/01 | ❌ Não | Falta |
| Sex 10/01 | ✅ Sim | Pegou vale R$ 100 |
| Sáb 11/01 | ✅ Sim | |
| Dom 12/01 | ❌ Não | Folga |

**Cálculo:**
- Dias trabalhados: 5
- Bruto: 5 × R$ 100 = **R$ 500,00**
- Vales: R$ 50 + R$ 100 = **R$ 150,00**
- **Líquido a pagar: R$ 350,00**

### Regras Adicionais

- [ ] **RN001.1** - Apenas dias com presença marcada contam
- [ ] **RN001.2** - Feriados trabalhados contam normalmente (sem adicional)
- [ ] **RN001.3** - Funcionário inativo não entra no cálculo
- [ ] **RN001.4** - Vales de semanas anteriores não são considerados
- [ ] **RN001.5** - Arredondamento sempre para 2 casas decimais

### Casos Especiais

**Caso 1: Funcionário admitido no meio da semana**
```
Admissão: Quarta-feira (10/01)
Trabalha: Qua, Qui, Sex (3 dias)
Pagamento: 3 × diária
```

**Caso 2: Funcionário com falta justificada**
```
Atestado médico conta como dia trabalhado?
→ Decisão: NÃO conta (pagamento por dia efetivamente trabalhado)
→ Admin marca presença = FALSE com obs: "Atestado médico"
```

**Caso 3: Funcionário sai no meio da semana**
```
Trabalha até Quarta (3 dias)
Pagamento proporcional: 3 × diária
Vales são descontados normalmente
```

---

## RN002 - Semana Fiscal e Pagamento

:::info Contexto
Definir quando a semana começa/termina e quando o pagamento é feito.
:::

### Definições

- **Semana fiscal:** Segunda-feira 00:00 a Domingo 23:59
- **Dia de pagamento:** Sexta-feira (da semana seguinte)
- **Fechamento:** Pode ser feito a partir do Domingo à noite

### Exemplos

| Semana Trabalhada | Fechamento | Pagamento |
|-------------------|------------|-----------|
| 06/01 (Seg) - 12/01 (Dom) | A partir de 12/01 às 20h | 17/01 (Sex) |
| 13/01 (Seg) - 19/01 (Dom) | A partir de 19/01 às 20h | 24/01 (Sex) |

### Regras

- [ ] **RN002.1** - Semana sempre começa na segunda-feira
- [ ] **RN002.2** - Sistema não permite fechar semana antes do domingo
- [ ] **RN002.3** - Pagamento é responsabilidade do admin (sistema apenas calcula)
- [ ] **RN002.4** - Após fechar, a semana fica arquivada (read-only)
- [ ] **RN002.5** - Funcionário vê "Pagamento: Sexta-feira" no app

### Casos Especiais

**Caso 1: Feriado na sexta-feira (dia de pagar)**
```
→ Pagamento antecipa para quinta
→ Comunicado manual aos funcionários
→ Sistema não ajusta automaticamente
```

**Caso 2: Admin esqueceu de fechar semana**
```
→ Pode fechar retroativamente
→ Sistema alerta: "Atenção: fechamento com X dias de atraso"
→ Registra no audit log
```

---

## RN003 - Gestão de Vales

:::info Contexto
Funcionários podem pedir adiantamentos (vales) que são descontados no pagamento semanal.
:::

### Política de Vales

**Valor máximo:**
```
VALE_MÁXIMO = SALDO_ACUMULADO_ATÉ_AGORA

Onde:
SALDO_ACUMULADO = (dias_já_trabalhados × diária) - vales_já_pegos
```

### Exemplo

**Funcionário:** Maria Santos (R$ 100/dia)  
**Quarta-feira (3º dia da semana)**
```
Dias trabalhados até agora: 3 (Seg, Ter, Qua)
Bruto acumulado: 3 × 100 = R$ 300
Vales já pegados: R$ 80
Saldo disponível: R$ 300 - R$ 80 = R$ 220

Maria pode pegar até R$ 220 de vale
```

### Regras

- [ ] **RN003.1** - Vale não pode exceder saldo disponível (com exceção)
- [ ] **RN003.2** - Admin pode forçar vale acima do saldo (com justificativa)
- [ ] **RN003.3** - Sistema alerta se vale > 50% do saldo
- [ ] **RN003.4** - Sistema alerta se funcionário pega 3+ vales na mesma semana
- [ ] **RN003.5** - Vale só pode ser cancelado ANTES do fechamento semanal
- [ ] **RN003.6** - Vales são descontados automaticamente no fechamento

### Alertas do Sistema

| Situação | Tipo | Mensagem | Ação |
|----------|------|----------|------|
| Vale > Saldo | ⛔ Bloqueio | "Vale de R$ X excede saldo disponível de R$ Y" | Admin pode forçar |
| Vale > 50% do bruto | ⚠️ Aviso | "Vale representa mais de 50% do salário semanal" | Apenas informa |
| 3+ vales na semana | ⚠️ Aviso | "Funcionário já pegou X vales esta semana" | Apenas informa |
| Saldo negativo após vale | ⛔ Bloqueio | "Funcionário ficaria devendo R$ X" | Admin pode forçar |

### Casos Especiais

**Caso 1: Vale em semana com poucos dias trabalhados**
```
Segunda-feira (1º dia)
Funcionário trabalhou apenas 1 dia
Saldo: R$ 100
Pede vale: R$ 150

Sistema: ⛔ Bloqueio
Admin pode: Forçar com justificativa "Emergência familiar"
```

**Caso 2: Funcionário fica devendo**
```
Trabalhou 3 dias: R$ 300
Pegou R$ 200 de vale
Faltou Qui e Sex (não trabalhou mais)

Fechamento:
Bruto: R$ 300
Vales: R$ 200
Líquido: R$ 100 ✅ (ainda recebe algo)
```

**Caso 3: Funcionário deve de semana anterior**
```
Semana passada: ficou devendo R$ 50
Esta semana: trabalhou 5 dias = R$ 500

Sistema: NÃO desconta automaticamente dívida antiga
Decisão: Admin desconta manualmente ou negocia
```

**Decisão de Produto:**
- Dívidas de semanas anteriores são tratadas **fora do sistema**
- Cada semana é independente
- Se necessário, admin registra como "vale" negativo na nova semana

---

## RN004 - Registro de Atendimentos

:::info Contexto
Funcionários registram atendimentos completos no app, incluindo fotos.
:::

### Ciclo de Vida do Atendimento
```mermaid
stateDiagram-v2
    [*] --> Aguardando: Funcionário registra
    Aguardando --> EmAndamento: Inicia serviço
    EmAndamento --> Concluído: Finaliza + Foto Depois
    Aguardando --> Cancelado: Cliente desiste
    EmAndamento --> Cancelado: Problema no serviço
    Concluído --> [*]
    Cancelado --> [*]
```

### Regras de Status

- [ ] **RN004.1** - Apenas atendimentos "Concluído" entram no faturamento
- [ ] **RN004.2** - Atendimentos "Cancelado" não faturam
- [ ] **RN004.3** - Status "EmAndamento" pode durar no máximo 4 horas
- [ ] **RN004.4** - Após 4h, sistema alerta: "Atendimento em andamento há muito tempo"
- [ ] **RN004.5** - Apenas o funcionário que criou pode finalizar (ou admin)

### Regras de Fotos

- [ ] **RN004.6** - Foto "Antes" é **fortemente recomendada** mas opcional
- [ ] **RN004.7** - Foto "Depois" é **fortemente recomendada** mas opcional
- [ ] **RN004.8** - Sistema comprime fotos para máximo 1MB cada
- [ ] **RN004.9** - Fotos são deletadas permanentemente em anonimização LGPD
- [ ] **RN004.10** - URLs de fotos expiram em 7 dias (gera nova URL se necessário)

### Casos Especiais

**Caso 1: Cliente não autoriza foto**
```
Funcionário: Seleciona checkbox "Cliente não autorizou fotos"
Sistema: Permite continuar sem fotos
Observação: Registrada automaticamente
```

**Caso 2: Atendimento pausado (carro ficou estacionado)**
```
Status: EmAndamento
Carro fica no estacionamento
Sistema: Mantém status até funcionário voltar
Tempo: Pode ficar dias (ex: cliente viajou)
```

**Caso 3: Erro no upload da foto**
```
Tentativa 1: Falha (internet)
Sistema: Salva foto localmente no app
Retry automático: A cada 1 minuto por 10 tentativas
Se falhar todas: Admin pode fazer upload manual depois
```

---

## RN005 - Histórico e Busca por Placa

:::info Contexto
Cada placa representa um cliente. Histórico é crucial para upsell e qualidade.
:::

### Regras de Cliente

- [ ] **RN005.1** - Uma placa = um cliente (único)
- [ ] **RN005.2** - Se placa mudar de dono, histórico permanece com a placa
- [ ] **RN005.3** - Nome do cliente pode ser atualizado a cada atendimento
- [ ] **RN005.4** - Sistema normaliza placa (remove traços, uppercase)
- [ ] **RN005.5** - Placas Mercosul e antigas são aceitas

### Normalização de Placa
```javascript
// Exemplos de normalização
"abc-1234" → "ABC1234"
"ABC 1234" → "ABC1234"
"abc1d34"  → "ABC1D34"  // Mercosul
" abc-1234 " → "ABC1234"  // Remove espaços
```

### Formatos Aceitos

| Tipo | Formato | Exemplo |
|------|---------|---------|
| Antiga | AAA-9999 | ABC-1234 |
| Mercosul | AAA9A99 | ABC1D34 |

### Regras de Histórico

- [ ] **RN005.6** - Histórico mostra últimos 10 atendimentos por padrão
- [ ] **RN005.7** - Atendimentos cancelados aparecem no histórico (com indicação)
- [ ] **RN005.8** - Cliente "frequente" = 5+ atendimentos nos últimos 6 meses
- [ ] **RN005.9** - Sistema sugere serviços baseado em histórico (futuro)

### Auto-complete de Placas
```
Usuário digita: "ABC"
Sistema sugere:
- ABC1234 - João Silva - Fiat Uno
- ABC5678 - Maria Costa - VW Gol
- ABC9999 - Pedro Lima - Honda Civic
```

### Casos Especiais

**Caso 1: Cliente vendeu o carro**
```
Placa ABC1234 tinha João Silva
Agora pertence a Maria Costa

Sistema: 
- Atualiza nome para "Maria Costa"
- Mantém histórico antigo (com João)
- Observação: "Novo proprietário a partir de 15/01/2025"
```

**Caso 2: Placa inválida/estrangeira**
```
Cliente com carro importado (placa USA)
Sistema: Admin pode forçar cadastro com placa "IMPORT001"
Observação obrigatória com placa real
```

**Caso 3: Cliente sem placa (moto, bicicleta)**
```
Sistema: Criar "placa fictícia" MOTO001, BIKE001
Nome do cliente vira identificador principal
```

---

## RN006 - Preços e Serviços

:::info Contexto
Preços podem mudar, mas histórico deve refletir preço praticado na época.
:::

### Regra de Preço Praticado

- [ ] **RN006.1** - Sistema salva preço do momento da venda
- [ ] **RN006.2** - Alterações futuras no cardápio NÃO afetam histórico
- [ ] **RN006.3** - Relatórios usam sempre o preço praticado
- [ ] **RN006.4** - Admin pode fazer desconto manual (registrado)

### Exemplo

**Cenário:**
```
15/01/2025: Polimento custa R$ 120
Cliente faz serviço: Sistema salva R$ 120

20/01/2025: Admin aumenta Polimento para R$ 150

Histórico do cliente de 15/01: Continua mostrando R$ 120 ✅
Novos atendimentos: Usam R$ 150
```

### Histórico de Alterações de Preço
```sql
-- Tabela auxiliar (opcional - futuro)
CREATE TABLE historico_precos (
  servico_id UUID,
  preco_antigo DECIMAL,
  preco_novo DECIMAL,
  data_alteracao TIMESTAMP,
  usuario_id UUID
);
```

### Casos Especiais

**Caso 1: Desconto para cliente frequente**
```
Serviço: Lavagem Completa R$ 50
Cliente frequente: Admin dá 10% desconto

Sistema registra:
- servico_id: uuid (Lavagem Completa)
- preco_tabela: R$ 50,00
- preco_praticado: R$ 45,00 (desconto aplicado)
- observacao: "Desconto cliente frequente"
```

**Caso 2: Promoção temporária**
```
Black Friday: Todos os serviços -20%

Opção 1: Admin altera preços temporariamente
Opção 2: Admin aplica desconto manual em cada venda
Decisão: Opção 2 (mais controle)
```

**Caso 3: Combo/Pacote**
```
Lavagem + Enceramento = R$ 110 (separados: R$ 130)

Sistema registra:
- 2 serviços separados
- Cada um com preço ajustado proporcionalmente
- Observação: "Pacote Lavagem + Enceramento"
```

---

## RN007 - Categorização de Serviços

:::info Contexto
Serviços são divididos em categorias para organização e relatórios.
:::

### Categorias

| Categoria | Exemplos | Características |
|-----------|----------|-----------------|
| **Lavagem** | Simples, Completa, Aspiração | Rápidos, menor valor |
| **Estética** | Polimento, Cristalização, Higienização | Demorados, maior valor |
| **Estacionamento** | Diária, Mensal | Recorrente |

### Regras

- [ ] **RN007.1** - Cada serviço pertence a UMA categoria
- [ ] **RN007.2** - Categoria não pode ser removida se tem serviços ativos
- [ ] **RN007.3** - Relatórios agrupam por categoria
- [ ] **RN007.4** - Gráficos mostram faturamento por categoria

### Casos Especiais

**Caso 1: Serviço híbrido**
```
"Lavagem + Polimento Express"
Decisão: Escolher categoria predominante (Estética)
Observação: Mencionar que inclui lavagem
```

**Caso 2: Nova categoria**
```
JF começa a fazer "Insulfilm"
Admin cria nova categoria: "Acessórios"
Sistema: Aceita sem problemas
```

---

## RN008 - Permissões e Papéis

:::info Contexto
Diferentes usuários têm diferentes níveis de acesso.
:::

### Matriz de Permissões

| Ação | Admin | Funcionário | Cliente (Futuro) |
|------|-------|-------------|------------------|
| Ver dashboard completo | ✅ | ❌ | ❌ |
| Ver faturamento | ✅ | ❌ | ❌ |
| Criar atendimento | ✅ | ✅ | ❌ |
| Ver todos os atendimentos | ✅ | ✅ | ❌ |
| Editar atendimento | ✅ | ⚠️ Apenas próprios | ❌ |
| Deletar atendimento | ✅ | ❌ | ❌ |
| Ver funcionários | ✅ | ❌ | ❌ |
| Gerenciar funcionários | ✅ | ❌ | ❌ |
| Ver próprios ganhos | ✅ | ✅ | N/A |
| Ver ganhos de outros | ✅ | ❌ | N/A |
| Marcar presença | ✅ | ❌ | N/A |
| Solicitar vale | ✅ | ✅ | N/A |
| Aprovar vale | ✅ | ❌ | N/A |
| Fechar semana | ✅ | ❌ | N/A |
| Ver histórico cliente | ✅ | ✅ | ⚠️ Apenas próprio |
| Gerar relatórios | ✅ | ❌ | ❌ |
| Configurações sistema | ✅ | ❌ | ❌ |

### Regras

- [ ] **RN008.1** - Admin tem acesso total (superuser)
- [ ] **RN008.2** - Funcionário vê apenas dados necessários para seu trabalho
- [ ] **RN008.3** - Funcionário NÃO vê dados financeiros de outros funcionários
- [ ] **RN008.4** - RLS (Row Level Security) força isolamento no banco
- [ ] **RN008.5** - Tentativa de acesso não autorizado é logada

### Casos Especiais

**Caso 1: Funcionário promovido a gerente**
```
Gerente = Admin com permissões limitadas (futuro)
Pode: Ver relatórios, marcar presenças
Não pode: Alterar configurações, ver todos os vales
```

**Caso 2: Acesso temporário**
```
Contador precisa de acesso para IR
Admin: Cria usuário temporário "Contador"
Role: Viewer (apenas leitura)
Expira: Automaticamente após 30 dias
```

---

## RN009 - Validações e Integridade

:::info Contexto
Sistema deve prevenir dados inválidos e inconsistentes.
:::

### Validações de Dados

#### Placa
```javascript
// Regex para validar
const placaRegex = /^[A-Z]{3}-?[0-9][A-Z0-9][0-9]{2}$/;

// Válidas:
"ABC-1234" ✅
"ABC1234"  ✅
"ABC1D34"  ✅ (Mercosul)

// Inválidas:
"AB-1234"  ❌ (2 letras)
"ABC-12"   ❌ (poucos números)
"123-4567" ❌ (começa com número)
```

#### Valores Monetários
```javascript
// Sempre positivos e com 2 casas decimais
valor >= 0 ✅
valor = -10 ❌
valor = 50.123 ❌ (3 casas)
valor = 50.12 ✅
```

#### Datas
```javascript
// Presença não pode ser futura
data <= hoje ✅
data > hoje ❌

// Fechamento só após domingo
hoje >= domingo_da_semana ✅
hoje < domingo_da_semana ❌
```

### Regras de Integridade

- [ ] **RN009.1** - Não pode deletar funcionário com atendimentos
- [ ] **RN009.2** - Não pode deletar serviço com atendimentos históricos
- [ ] **RN009.3** - Não pode editar fechamento após "pago"
- [ ] **RN009.4** - Não pode marcar presença duplicada no mesmo dia
- [ ] **RN009.5** - Atendimento deve ter pelo menos 1 serviço

### Casos Especiais

**Caso 1: Funcionário com dados inconsistentes**
```
Funcionário trabalhou 5 dias mas tem 7 presenças marcadas

Sistema: ❌ Impossível (unique constraint na tabela)
Solução: Corrigir presenças manualmente
```

**Caso 2: Valor total diferente da soma dos serviços**
```
Serviços: R$ 50 + R$ 80 = R$ 130
valor_total salvo: R$ 150

Sistema: ⚠️ Alerta na validação
Admin: Pode ter dado desconto ou acréscimo
Sistema: Permite mas registra no log
```

---

## RN010 - Backup e Recuperação

:::info Contexto
Dados são críticos para o negócio. Backup é obrigatório.
:::

### Política de Backup

- [ ] **RN010.1** - Backup automático diário (Supabase nativo)
- [ ] **RN010.2** - Backup manual semanal (script próprio)
- [ ] **RN010.3** - Fotos replicadas em storage secundário (futuro)
- [ ] **RN010.4** - Teste de restore mensal
- [ ] **RN010.5** - Backup criptografado

### Retenção

| Tipo | Retenção | Justificativa |
|------|----------|---------------|
| Backup diário | 7 dias | Recuperar erro recente |
| Backup semanal | 4 semanas | Recuperar mês anterior |
| Backup mensal | 12 meses | Histórico anual |
| Dados LGPD | 5 anos | Obrigação fiscal |

### Recuperação

**RTO (Recovery Time Objective):** 24 horas
**RPO (Recovery Point Objective):** 24 horas
```
Cenário: Banco de dados corrompido na terça às 14h

Ação:
1. Restaurar backup de segunda à noite (último disponível)
2. Perda: Dados de terça até 14h
3. Tempo de restore: ~2 horas
4. Sistema volta ao ar: Terça às 16h
```

---

## RN011 - Anonimização e LGPD

:::info Contexto
Direito ao esquecimento deve ser respeitado, mas obrigações fiscais também.
:::

### Política de Anonimização

- [ ] **RN011.1** - Anonimização remove dados pessoais identificáveis
- [ ] **RN011.2** - Histórico financeiro é PRESERVADO (obrigação fiscal)
- [ ] **RN011.3** - Fotos são DELETADAS permanentemente
- [ ] **RN011.4** - Processo é irreversível

### O que é Anonimizado

**Removido:**
```
nome: "João Silva" → "Cliente Anônimo"
telefone: "(11) 98765-4321" → null
placa: "ABC1234" → "ANON1736182764" (timestamp)
modelo_carro: "Fiat Uno" → null
cor: "Branco" → null
```

**Preservado:**
```
atendimentos: Mantidos
valores: Mantidos
datas: Mantidas
servicos: Mantidos
forma_pagamento: Mantida
```

### Justificativa Legal

**Art. 11, Lei 8.846/1994:**
> Contribuinte deve manter documentação fiscal por 5 anos

**Solução:**
- Dados financeiros = documentação fiscal → Preservar
- Dados pessoais = não necessários pós-serviço → Anonimizar

### Casos Especiais

**Caso 1: Cliente pede exclusão mas tem dívida**
```
Sistema: ⚠️ Alerta "Cliente tem saldo devedor de R$ 150"
Admin: Resolve financeiramente
Depois: Pode anonimizar
```

**Caso 2: Cliente pede dados antes de excluir**
```
1. Admin exporta dados em JSON
2. Envia para cliente
3. Aguarda 15 dias
4. Cliente confirma exclusão
5. Admin executa anonimização
```

---

## RN012 - Auditoria e Rastreabilidade

:::info Contexto
Toda ação sensível deve ser rastreável para compliance e debugging.
:::

### Ações Auditadas

| Ação | Dados Registrados | Retenção |
|------|-------------------|----------|
| Login/Logout | user_id, IP, timestamp | 1 ano |
| Criar/Editar atendimento | valores, quem fez | 5 anos |
| Editar valor financeiro | antes/depois | 5 anos |
| Deletar dados | dados completos | 5 anos |
| Anonimizar cliente | dados antes | 5 anos |
| Fechar semana | todos valores | 5 anos |
| Aprovar/Rejeitar vale | quem, quando, valor | 5 anos |

### Regras

- [ ] **RN012.1** - Logs não podem ser editados ou deletados
- [ ] **RN012.2** - Logs incluem: quem, quando, o quê, IP, user agent
- [ ] **RN012.3** - Admin pode visualizar logs (read-only)
- [ ] **RN012.4** - Alertas automáticos para ações suspeitas

### Alertas de Segurança
```javascript
// Exemplo de alerta
if (tentativasLoginFalhadas >= 5) {
  enviarAlerta({
    tipo: 'SEGURANÇA',
    mensagem: `5 tentativas de login falhadas para ${email}`,
    ip: req.ip,
    timestamp: new Date()
  });
  
  // Bloquear por 15 minutos
  bloquearTemporariamente(email, 900); // 15min em segundos
}
```

---

## RN013 - Faturamento e Formas de Pagamento

:::info Contexto
Diferentes formas de pagamento têm implicações diferentes.
:::

### Formas Aceitas

| Forma | Taxa | Disponibilidade | Observação |
|-------|------|-----------------|------------|
| **Dinheiro** | 0% | Imediato | - |
| **PIX** | 0% | Imediato | Sem integração (manual) |
| **Débito** | ~1-2% | Imediato | Maquininha |
| **Crédito** | ~2-5% | 30 dias | Maquininha |

### Regras

- [ ] **RN013.1** - Sistema registra forma de pagamento mas não processa
- [ ] **RN013.2** - Não há integração com gateway (Fase 1)
- [ ] **RN013.3** - Taxa da maquininha não é descontada no sistema
- [ ] **RN013.4** - Relatórios mostram breakdown por forma de pagamento

### Casos Especiais

**Caso 1: Pagamento misto**
```
Total: R$ 150
Cliente paga: R$ 100 PIX + R$ 50 Dinheiro

Sistema (MVP): Registra forma predominante (PIX)
Sistema (Futuro): Permite split payment
```

**Caso 2: Pagamento parcelado**
```
Cliente quer parcelar R$ 500 em 3x no cartão

Sistema: Registra valor total R$ 500, forma "Crédito"
Observação: "3x no cartão"
Recebimento: Responsabilidade da maquininha (fora do sistema)
```

---

## RN014 - Notificações e Comunicação

:::info Contexto
Sistema precisa comunicar eventos importantes aos usuários.
:::

### Eventos que Geram Notificação

| Evento | Destinatário | Canal | Prioridade |
|--------|--------------|-------|------------|
| Vale aprovado | Funcionário | App (push) | Alta |
| Vale rejeitado | Funcionário | App (push) | Alta |
| Folha fechada | Funcionário | App (push) | Média |
| Atendimento > 4h | Admin | Dashboard | Baixa |
| Tentativas login falhadas | Admin | Email | Alta |
| Backup falhou | Admin | Email | Crítica |

### Implementação (MVP)

**Fase 1:**
- ✅ Notificações in-app (badges, toasts)
- ❌ Push notifications (Fase 2)
- ❌ WhatsApp API (Fase 2)
- ⚠️ Email apenas para admin (alertas críticos)

**Fase 2:**
- ✅ Push notifications (Firebase)
- ✅ WhatsApp Business API
- ✅ SMS para clientes (Twilio)

### Regras

- [ ] **RN014.1** - Usuário pode desabilitar notificações não críticas
- [ ] **RN014.2** - Notificações críticas não podem ser desabilitadas
- [ ] **RN014.3** - Histórico de notificações mantido por 30 dias

---

## Resumo - Todas as Regras de Negócio

| ID | Regra | Prioridade | Complexidade |
|----|-------|-----------|--------------|
| RN001 | Cálculo de Folha Semanal | 🔴 Crítica | Média |
| RN002 | Semana Fiscal e Pagamento | 🔴 Alta | Baixa |
| RN003 | Gestão de Vales | 🔴 Alta | Média |
| RN004 | Registro de Atendimentos | 🔴 Alta | Média |
| RN005 | Histórico por Placa | 🔴 Alta | Baixa |
| RN006 | Preços e Serviços | 🟡 Média | Baixa |
| RN007 | Categorização | 🟡 Média | Baixa |
| RN008 | Permissões e Papéis | 🔴 Alta | Média |
| RN009 | Validações | 🔴 Alta | Média |
| RN010 | Backup | 🔴 Alta | Baixa |
| RN011 | Anonimização LGPD | 🟡 Média | Média |
| RN012 | Auditoria | 🟡 Média | Baixa |
| RN013 | Faturamento | 🟡 Média | Baixa |
| RN014 | Notificações | 🟢 Baixa | Média |

---

:::tip Próximos Passos
Agora que temos os requisitos completos (Funcionais + Não-Funcionais + Regras de Negócio), podemos partir para [Casos de Uso](../03-casos-de-uso/overview) detalhados.
:::

---