---
sidebar_position: 2
last_update:
  date: 2025-01-06
  author: Jenifer
---

# Requisitos Não-Funcionais

Especificações de qualidade, performance, segurança e usabilidade do sistema.

---

## RNF001 - Performance e Tempo de Resposta

:::info Categoria
⚡ **Desempenho**
:::

### Objetivo
Sistema deve ser rápido e responsivo, oferecendo experiência fluida aos usuários.

### Critérios Mensuráveis

| Operação | Tempo Máximo | Justificativa |
|----------|--------------|---------------|
| **Painel Web** | | |
| Carregar dashboard | 3 segundos | Primeira impressão do admin |
| Buscar por placa | 1 segundo | Uso frequente, precisa ser instantâneo |
| Gerar relatório | 5 segundos | Relatórios complexos, aceitável esperar |
| Salvar atendimento | 2 segundos | Operação crítica |
| **App Mobile** | | |
| Abrir app | 2 segundos | Cold start aceitável |
| Listar serviços | 1 segundo | Dados simples, cache possível |
| Upload foto | 5 segundos | Depende de conexão 3G/4G |
| Buscar histórico | 1.5 segundos | Consulta com joins |
| **Backend API** | | |
| Endpoints simples (GET) | 200ms | 95th percentile |
| Endpoints complexos (POST) | 500ms | 95th percentile |
| Cálculos (fechamento) | 1 segundo | Processa múltiplos funcionários |

### Estratégias de Otimização

**Backend:**
```javascript
// Cache de queries frequentes
const cache = new Map();

async function buscarServicos() {
  const cacheKey = 'servicos_ativos';
  
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey);
  }
  
  const servicos = await supabase
    .from('servicos')
    .select('*')
    .eq('ativo', true);
  
  // Cache por 5 minutos
  cache.set(cacheKey, servicos);
  setTimeout(() => cache.delete(cacheKey), 300000);
  
  return servicos;
}
```

**Frontend:**
```javascript
// Debounce em buscas
const debouncedSearch = debounce((placa) => {
  buscarPorPlaca(placa);
}, 300);

// Lazy loading de imagens
<img loading="lazy" src={fotoUrl} />

// Code splitting
const Dashboard = lazy(() => import('./Dashboard'));
```

**Mobile:**
```javascript
// Compressão de fotos antes do upload
import ImageResizer from 'react-native-image-resizer';

const compressImage = async (uri) => {
  const compressed = await ImageResizer.createResizedImage(
    uri,
    1200,  // maxWidth
    1200,  // maxHeight
    'JPEG',
    80     // quality
  );
  return compressed;
};
```

### Monitoramento

- [ ] Implementar APM (Application Performance Monitoring)
- [ ] Logs de tempo de resposta de cada endpoint
- [ ] Alertas se p95 > limite estabelecido
- [ ] Dashboard com métricas de performance

**Ferramentas Sugeridas:**
- Sentry (erros + performance)
- Vercel Analytics (frontend)
- Supabase Logs (backend)

---

## RNF002 - Segurança

:::info Categoria
🔒 **Segurança da Informação**
:::

### Objetivo
Proteger dados sensíveis dos usuários e garantir integridade do sistema.

### Requisitos de Segurança

#### 1. Autenticação

**Critérios:**
- [ ] Autenticação via Supabase Auth (bcrypt para senhas)
- [ ] Tokens JWT com expiração de 24 horas
- [ ] Refresh tokens para renovação automática
- [ ] Logout invalida tokens no servidor
- [ ] Senhas devem ter mínimo 8 caracteres
- [ ] Senhas devem conter: 1 maiúscula, 1 minúscula, 1 número

**Implementação:**
```javascript
// Validação de senha forte
function validarSenhaForte(senha) {
  const regexForte = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  return regexForte.test(senha);
}

// Configuração JWT
{
  expiresIn: '24h',
  issuer: 'jf-lavarapido',
  audience: 'jf-users'
}
```

#### 2. Autorização (Controle de Acesso)

**Níveis de Acesso:**

| Papel | Permissões |
|-------|-----------|
| **Admin** | Acesso total: CRUD em todas as tabelas |
| **Funcionário** | Criar atendimentos, Ver próprios dados, Solicitar vales |
| **Sistema** | Operações internas (fechamento automático, etc) |

**Row Level Security (RLS):**
```sql
-- Funcionário vê apenas seus próprios dados
CREATE POLICY "funcionario_ve_proprios_dados"
ON funcionarios FOR SELECT
USING (auth.uid() = user_id);

-- Admin vê tudo
CREATE POLICY "admin_acesso_total"
ON funcionarios FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM usuarios 
    WHERE id = auth.uid() AND role = 'admin'
  )
);
```

#### 3. Criptografia

**Em Trânsito:**
- [ ] HTTPS obrigatório (TLS 1.3)
- [ ] Certificado SSL válido (Let's Encrypt)
- [ ] HSTS (HTTP Strict Transport Security)
- [ ] Secure cookies (httpOnly, secure, sameSite)

**Em Repouso:**
- [ ] Supabase criptografa dados com AES-256
- [ ] Backups também criptografados
- [ ] Fotos no storage com encryption at rest

**Dados Sensíveis Extras (se necessário):**
```javascript
// Criptografar CPF antes de salvar (se coletar no futuro)
import crypto from 'crypto';

const algorithm = 'aes-256-gcm';
const key = process.env.ENCRYPTION_KEY; // 32 bytes

function encrypt(text) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  return {
    encrypted,
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex')
  };
}
```

#### 4. Proteção Contra Ataques

**SQL Injection:**
```javascript
// ❌ ERRADO (vulnerável)
const query = `SELECT * FROM clientes WHERE placa = '${placa}'`;

// ✅ CERTO (prepared statements)
const { data } = await supabase
  .from('clientes')
  .select('*')
  .eq('placa', placa); // Supabase escapa automaticamente
```

**XSS (Cross-Site Scripting):**
```javascript
// React já protege por padrão, mas sanitize user input
import DOMPurify from 'dompurify';

const observacaoLimpa = DOMPurify.sanitize(observacao);
```

**CSRF (Cross-Site Request Forgery):**
```javascript
// Tokens CSRF em formulários
app.use(csrf());

// SameSite cookies
res.cookie('token', jwt, {
  httpOnly: true,
  secure: true,
  sameSite: 'strict'
});
```

**Rate Limiting:**
```javascript
import rateLimit from 'express-rate-limit';

// Limite global
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // 100 requests por IP
  message: 'Muitas requisições, tente novamente em 15 minutos'
});

app.use('/api/', limiter);

// Limite específico para login (prevenir brute force)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 tentativas
  skipSuccessfulRequests: true
});

app.post('/api/auth/login', loginLimiter, loginHandler);
```

**CORS (Controle de Origem):**
```javascript
import cors from 'cors';

app.use(cors({
  origin: [
    'https://jflavarapido.com.br',
    'https://app.jflavarapido.com.br',
    'https://admin.jflavarapido.com.br'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
}));
```

#### 5. Validação de Dados

**Backend (nunca confie no frontend):**
```javascript
import { z } from 'zod';

// Schema de validação
const atendimentoSchema = z.object({
  placa: z.string()
    .regex(/^[A-Z]{3}-?[0-9][A-Z0-9][0-9]{2}$/, 'Placa inválida'),
  valor_total: z.number()
    .positive('Valor deve ser positivo')
    .max(10000, 'Valor muito alto'),
  forma_pagamento: z.enum(['dinheiro', 'pix', 'debito', 'credito']),
  servicos: z.array(z.string().uuid()).min(1, 'Selecione ao menos 1 serviço')
});

// Usar em endpoint
app.post('/api/atendimentos', async (req, res) => {
  try {
    const validated = atendimentoSchema.parse(req.body);
    // Continua processamento...
  } catch (error) {
    return res.status(400).json({ error: error.errors });
  }
});
```

#### 6. Secrets e Variáveis de Ambiente

**Nunca commitar:**
```bash
# .env (NÃO commitar no Git!)
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_KEY=eyJhbGc... # NUNCA expor no frontend!
JWT_SECRET=sua-chave-super-secreta-256-bits
ENCRYPTION_KEY=outra-chave-256-bits
```

**Sempre usar:**
```javascript
// Carregar do ambiente
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
```

#### 7. Logging e Auditoria

- [ ] Log de todas as tentativas de login (sucesso e falha)
- [ ] Log de mudanças em dados sensíveis
- [ ] IP address e user agent registrados
- [ ] Logs protegidos contra alteração
- [ ] Retenção mínima: 5 anos

---

## RNF003 - Usabilidade

:::info Categoria
🎨 **Experiência do Usuário**
:::

### Objetivo
Sistema deve ser fácil de usar, intuitivo e acessível.

### Critérios de Usabilidade

#### 1. Interface Simples e Clara

**Painel Web:**
- [ ] Navegação clara com menu lateral
- [ ] Dashboard como página inicial
- [ ] Máximo 3 cliques para qualquer função
- [ ] Breadcrumbs em páginas profundas
- [ ] Ações destrutivas requerem confirmação
- [ ] Feedback visual para todas as ações

**App Mobile:**
- [ ] Botões grandes (mínimo 44x44px) - touch-friendly
- [ ] Fontes legíveis (mínimo 16px)
- [ ] Contraste adequado (WCAG AA)
- [ ] Navegação por tabs na parte inferior
- [ ] Gesto de "voltar" sempre funciona

#### 2. Feedback e Comunicação

**Loading States:**
```jsx
// Skeleton loading
{isLoading ? (
  <Skeleton height={100} />
) : (
  <Dashboard data={data} />
)}

// Spinner para ações
<Button loading={isSaving}>
  Salvar Atendimento
</Button>
```

**Mensagens de Sucesso:**
```javascript
// Toast notifications
toast.success('Atendimento registrado com sucesso!');
toast.error('Erro ao salvar. Tente novamente.');
toast.warning('Valor do vale excede saldo disponível');
```

**Estados Vazios:**
```jsx
// Empty states informativos
{atendimentos.length === 0 ? (
  <EmptyState
    icon="🚗"
    title="Nenhum atendimento hoje"
    description="Clique em 'Novo Atendimento' para começar"
    action={<Button>Novo Atendimento</Button>}
  />
) : (
  <Lista atendimentos={atendimentos} />
)}
```

#### 3. Validação e Prevenção de Erros

**Validação em Tempo Real:**
```jsx
// Validar enquanto digita
<Input
  label="Placa"
  value={placa}
  onChange={handleChange}
  error={!isPlacaValida(placa) ? 'Placa inválida' : null}
  pattern="[A-Z]{3}-?[0-9][A-Z0-9][0-9]{2}"
/>
```

**Confirmação de Ações Destrutivas:**
```jsx
// Modal de confirmação
<ConfirmDialog
  title="Excluir cliente?"
  message="Esta ação não pode ser desfeita. Deseja continuar?"
  onConfirm={handleDelete}
  confirmText="Sim, excluir"
  cancelText="Cancelar"
  variant="danger"
/>
```

#### 4. Acessibilidade (A11y)

**Mínimo WCAG 2.1 Level AA:**
- [ ] Contraste de cores adequado (4.5:1 texto, 3:1 UI)
- [ ] Textos alternativos em imagens
- [ ] Labels em todos os inputs
- [ ] Navegação por teclado funcional
- [ ] Focus visível em elementos interativos
- [ ] ARIA labels onde necessário
```jsx
// Exemplo acessível
<button
  aria-label="Fechar modal"
  onClick={handleClose}
>
  <CloseIcon aria-hidden="true" />
</button>

<img 
  src={foto} 
  alt="Foto do veículo antes da lavagem"
/>
```

#### 5. Responsividade

**Breakpoints:**
```css
/* Mobile first */
.container {
  padding: 16px;
}

/* Tablet */
@media (min-width: 768px) {
  .container {
    padding: 24px;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .container {
    padding: 32px;
    max-width: 1200px;
    margin: 0 auto;
  }
}
```

**Testado em:**
- [ ] Mobile: 375px (iPhone SE)
- [ ] Tablet: 768px (iPad)
- [ ] Desktop: 1920px (Full HD)

#### 6. Ajuda Contextual
```jsx
// Tooltips e hints
<Tooltip content="Dias trabalhados × Valor da diária">
  <InfoIcon />
</Tooltip>

// Placeholders informativos
<Input
  placeholder="Ex: ABC-1234 ou ABC1D234"
  label="Placa do Veículo"
/>
```

---

## RNF004 - Disponibilidade e Confiabilidade

:::info Categoria
🔄 **Availability & Reliability**
:::

### Objetivo
Sistema deve estar sempre disponível e ser confiável.

### Critérios

#### 1. Uptime

**Meta:** 99% de disponibilidade
- **Downtime tolerado:** ~7 horas/mês
- **Horário crítico:** 8h-18h (horário comercial)
- **Manutenções:** Madrugadas, com aviso prévio

**Monitoramento:**
```javascript
// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    // Testa conexão com banco
    await supabase.from('funcionarios').select('count');
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: 'connected'
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message
    });
  }
});
```

**Ferramentas de Monitoramento:**
- UptimeRobot (ping a cada 5 min)
- Vercel Analytics (uptime automático)
- Alertas via email/SMS se down

#### 2. Backup e Recuperação

**Backup Automático:**
- [ ] Banco de dados: diário (Supabase nativo)
- [ ] Retenção: 7 dias (plano gratuito)
- [ ] Backup manual semanal (script)
- [ ] Fotos: replicadas em cloud storage

**Estratégia de Backup:**
```javascript
// Script de backup semanal (cron job)
import { createClient } from '@supabase/supabase-js';
import { uploadToGoogleDrive } from './google-drive';

async function backupDatabase() {
  const timestamp = new Date().toISOString();
  
  // Exporta dados importantes
  const funcionarios = await supabase.from('funcionarios').select('*');
  const atendimentos = await supabase.from('atendimentos').select('*');
  const clientes = await supabase.from('clientes').select('*');
  
  const backup = {
    timestamp,
    funcionarios: funcionarios.data,
    atendimentos: atendimentos.data,
    clientes: clientes.data
  };
  
  // Salva no Google Drive
  const filename = `backup_jf_${timestamp}.json`;
  await uploadToGoogleDrive(filename, JSON.stringify(backup));
  
  console.log(`✅ Backup criado: ${filename}`);
}

// Rodar todo domingo às 2h
cron.schedule('0 2 * * 0', backupDatabase);
```

**Recovery Time Objective (RTO):**
- **Tempo máximo de recuperação:** 24 horas
- **Recovery Point Objective (RPO):** 24 horas (perda máxima de dados)

#### 3. Tratamento de Erros

**Graceful Degradation:**
```javascript
// Se API falhar, usar dados em cache
async function buscarServicos() {
  try {
    const response = await api.get('/servicos');
    // Atualiza cache
    localStorage.setItem('servicos', JSON.stringify(response.data));
    return response.data;
  } catch (error) {
    // Se falhar, usa cache
    const cached = localStorage.getItem('servicos');
    if (cached) {
      toast.warning('Usando dados em cache (offline)');
      return JSON.parse(cached);
    }
    throw error;
  }
}
```

**Retry Logic:**
```javascript
// Retry automático em falhas temporárias
import axios from 'axios';
import axiosRetry from 'axios-retry';

axiosRetry(axios, {
  retries: 3,
  retryDelay: axiosRetry.exponentialDelay,
  retryCondition: (error) => {
    // Retry em erros 5xx ou timeout
    return axiosRetry.isNetworkOrIdempotentRequestError(error);
  }
});
```

#### 4. Logs e Debugging

**Structured Logging:**
```javascript
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

// Uso
logger.info('Atendimento criado', {
  atendimento_id: 'uuid',
  funcionario_id: 'uuid',
  valor: 150.00
});

logger.error('Erro ao salvar atendimento', {
  error: error.message,
  stack: error.stack
});
```

**Error Tracking:**
```javascript
// Sentry para tracking de erros
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1 // 10% das transações
});

// Captura erros automaticamente
app.use(Sentry.Handlers.errorHandler());
```

---

## RNF005 - Escalabilidade

:::info Categoria
📈 **Scalability**
:::

### Objetivo
Sistema deve suportar crescimento sem degradação de performance.

### Cenários de Escala

#### Fase 1 - MVP (1 lava-rápido)
- **Atendimentos:** ~100/dia
- **Funcionários:** 5
- **Usuários admin:** 2
- **Armazenamento:** ~10 GB/ano (fotos)
- **Requests:** ~1.000/dia

#### Fase 2 - Crescimento (5 lava-rápidos)
- **Atendimentos:** ~500/dia
- **Funcionários:** 25
- **Usuários admin:** 10
- **Armazenamento:** ~50 GB/ano
- **Requests:** ~5.000/dia

#### Fase 3 - SaaS (50 lava-rápidos)
- **Atendimentos:** ~5.000/dia
- **Funcionários:** 250
- **Usuários admin:** 100
- **Armazenamento:** ~500 GB/ano
- **Requests:** ~50.000/dia

### Estratégias de Escalabilidade

**1. Database:**
```sql
-- Índices para queries frequentes
CREATE INDEX idx_atendimentos_data ON atendimentos(data_hora DESC);
CREATE INDEX idx_atendimentos_placa ON atendimentos(placa);
CREATE INDEX idx_presencas_funcionario_data ON presencas(funcionario_id, data DESC);

-- Particionamento (futuro, se necessário)
-- Particionar atendimentos por mês
```

**2. Caching:**
```javascript
// Redis para cache (quando escalar)
import Redis from 'ioredis';
const redis = new Redis(process.env.REDIS_URL);

async function buscarDashboard() {
  const cacheKey = 'dashboard:metricas';
  
  // Tenta cache primeiro
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);
  
  // Se não tiver, calcula
  const metricas = await calcularMetricas();
  
  // Salva no cache por 30 segundos
  await redis.setex(cacheKey, 30, JSON.stringify(metricas));
  
  return metricas;
}
```

**3. CDN para Fotos:**
```javascript
// Supabase Storage já tem CDN embutido
const fotoUrl = supabase.storage
  .from('atendimentos-fotos')
  .getPublicUrl('foto123.jpg');

// URL já vem otimizada com CDN
// https://xxx.supabase.co/storage/v1/object/public/...
```

**4. Load Balancing:**
```
Vercel já faz load balancing automático das serverless functions
```

**5. Multi-tenancy (Fase 3):**
```sql
-- Adicionar tenant_id em todas as tabelas
ALTER TABLE funcionarios ADD COLUMN tenant_id UUID REFERENCES tenants(id);
ALTER TABLE atendimentos ADD COLUMN tenant_id UUID REFERENCES tenants(id);

-- RLS por tenant
CREATE POLICY "tenant_isolation" ON atendimentos
FOR ALL USING (tenant_id = auth.jwt() ->> 'tenant_id');
```

---

## RNF006 - Compatibilidade

:::info Categoria
💻 **Compatibility**
:::

### Objetivo
Sistema deve funcionar em diversos dispositivos e navegadores.

### Plataformas Suportadas

#### Painel Web

**Navegadores (últimas 2 versões):**
- [ ] Google Chrome ✅ (Prioritário)
- [ ] Mozilla Firefox ✅
- [ ] Microsoft Edge ✅
- [ ] Safari (macOS/iOS) ✅
- [ ] ❌ Internet Explorer (não suportado)

**Sistemas Operacionais:**
- [ ] Windows 10/11
- [ ] macOS 11+
- [ ] Linux (Ubuntu, Fedora)

**Resoluções:**
- [ ] 1920×1080 (Full HD) - Ótimo
- [ ] 1366×768 (HD) - Bom
- [ ] 1280×720 - Aceitável

#### App Mobile

**Android:**
- [ ] Android 8.0+ (API 26+)
- [ ] Dispositivos: Smartphones (4.5" a 6.7")
- [ ] RAM mínima: 2 GB
- [ ] Armazenamento: 50 MB

**iOS (Futuro - Fase 2):**
- [ ] iOS 13+
- [ ] iPhone 6s ou superior

**Conectividade:**
- [ ] 4G/5G (ideal)
- [ ] 3G (funcional, mais lento)
- [ ] Wi-Fi

---

## RNF007 - Manutenibilidade

:::info Categoria
🔧 **Maintainability**
:::

### Objetivo
Código deve ser fácil de manter, evoluir e debugar.

### Práticas de Código

#### 1. Padrões de Código

**Linting:**
```javascript
// .eslintrc.js
module.exports = {
  extends: ['eslint:recommended', 'plugin:react/recommended'],
  rules: {
    'no-console': 'warn',
    'no-unused-vars': 'error',
    'prefer-const': 'error'
  }
};
```

**Formatação:**
```javascript
// .prettierrc
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5"
}
```

#### 2. Documentação de Código

**JSDoc:**
```javascript
/**
 * Calcula saldo da semana de um funcionário
 * @param {string} funcionarioId - UUID do funcionário
 * @param {Date} semanaInicio - Data de início (segunda-feira)
 * @param {Date} semanaFim - Data de fim (domingo)
 * @returns {Promise<Object>} Objeto com bruto, vales e líquido
 * @throws {Error} Se funcionário não existir
 */
async function calcularSaldoSemana(funcionarioId, semanaInicio, semanaFim) {
  // ...
}
```

#### 3. Testes

**Cobertura mínima:** 70%

**Tipos de Teste:**
```javascript
// Teste unitário (Jest)
describe('calcularSaldoSemana', () => {
  it('deve calcular corretamente com vales', async () => {
    const resultado = await calcularSaldoSemana('uuid', inicio, fim);
    expect(resultado.liquido).toBe(350); // 500 bruto - 150 vales
  });
});

// Teste de integração
describe('POST /api/atendimentos', () => {
  it('deve criar atendimento com sucesso', async () => {
    const response = await request(app)
      .post('/api/atendimentos')
      .send(atendimentoMock);
    
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
  });
});
```

#### 4. Versionamento

**Git Workflow:**
```bash
main           # Produção (sempre estável)
  └─ develop   # Desenvolvimento (staging)
       ├─ feature/nova-funcionalidade
       ├─ bugfix/correcao-vale
       └─ hotfix/security-patch
```

**Commits Convencionais:**
```
feat: adiciona endpoint de relatórios
fix: corrige cálculo de vales duplicados
docs: atualiza README com setup
chore: atualiza dependências
test: adiciona testes de presença
refactor: simplifica lógica de fechamento
```

**Semantic Versioning:**
- `v1.0.0` - Primeira versão estável (MVP)
- `v1.1.0` - Adiciona funcionalidade (solicitar vale no app)
- `v1.1.1` - Correção de bug
- `v2.0.0` - Mudança breaking (multi-tenancy)

---

## RNF008 - Compliance LGPD

:::info Categoria
⚖️ **Legal & Compliance**
:::

### Objetivo
Sistema deve estar em conformidade com a LGPD (Lei 13.709/2018).

### Requisitos Legais

#### 1. Princípios LGPD

- [ ] **Finalidade:** Dados coletados para uso específico (operação do lava-rápido)
- [ ] **Adequação:** Coleta compatível com finalidade
- [ ] **Necessidade:** Coleta mínima necessária
- [ ] **Livre Acesso:** Titular pode acessar seus dados
- [ ] **Qualidade:** Dados exatos e atualizados
- [ ] **Transparência:** Informações claras sobre coleta/uso
- [ ] **Segurança:** Proteção contra acessos não autorizados
- [ ] **Prevenção:** Medidas para evitar danos
- [ ] **Não Discriminação:** Sem fins discriminatórios
- [ ] **Responsabilização:** Demonstração de compliance

#### 2. Dados Coletados

**Funcionários:**
- Nome ✅ (necessário)
- Telefone ✅ (contato)
- ❌ CPF (não coletar, desnecessário)
- Presenças ✅ (cálculo de pagamento)
- Vales ✅ (controle financeiro)

**Clientes:**
- Nome ✅ (identificação)
- Telefone ⚠️ (opcional, para contato)
- Placa ✅ (identificador principal)
- ❌ Endereço (não coletar)
- ❌ CPF/RG (não coletar)

**Base Legal:**
- **Execução de contrato** (Art. 7º, V)
- **Legítimo interesse** (Art. 7º, IX) - histórico para melhor atendimento

#### 3. Direitos dos Titulares

**Implementar:**
- [ ] **Acesso:** Usuário vê seus próprios dados
- [ ] **Correção:** Pode solicitar correção de dados errados
- [ ] **Exclusão:** Anonimização (direito ao esquecimento)
- [ ] **Portabilidade:** Exportar dados em formato estruturado
- [ ] **Revogação:** Pode retirar consentimento (onde aplicável)

**Interface:**
```jsx
// Painel do funcionário
<MeusDados>
  <Button onClick={baixarMeusDados}>
    Baixar Meus Dados (JSON)
  </Button>
  <Button onClick={solicitarCorrecao}>
    Solicitar Correção
  </Button>
</MeusDados>
```

#### 4. Política de Privacidade

**Publicar em:** `https://jflavarapido.com.br/privacidade`

**Conteúdo mínimo:**
- Dados coletados e finalidade
- Base legal (execução de contrato, legítimo interesse)
- Não compartilhamento com terceiros
- Retenção: 5 anos (obrigação fiscal)
- Direitos do titular
- Contato do responsável (Jenifer)

#### 5. Retenção e Exclusão

**Prazos:**
- Atendimentos: 5 anos (obrigação fiscal)
- Fotos: 5 anos (vinculadas aos atendimentos)
- Funcionários inativos: 5 anos após demissão
- Clientes inativos: 5 anos após último atendimento

**Exclusão automática:**
```javascript
// Cron job anual
async function limparDadosAntigos() {
  const cincoAnosAtras = new Date();
  cincoAnosAtras.setFullYear(cincoAnosAtras.getFullYear() - 5);
  
  // Anonimizar clientes sem atendimentos há 5+ anos
  await supabase
    .from('clientes')
    .update({ 
      nome: 'Cliente Anônimo',
      telefone: null,
      anonimizado: true
    })
    .lt('ultima_visita', cincoAnosAtras.toISOString());
  
  console.log('✅ Limpeza LGPD executada');
}

// Rodar todo 01/Janeiro
cron.schedule('0 0 1 1 *', limparDadosAntigos);
```

#### 6. Auditoria e Documentação

- [ ] Registro de todas as operações com dados sensíveis
- [ ] Logs mantidos por 5 anos
- [ ] Documentação de medidas de segurança
- [ ] Avaliação de impacto (DPIA) se necessário

---

## RNF009 - Internacionalização (i18n)

:::info Categoria
🌍 **Internationalization**
:::

### Objetivo
Sistema preparado para múltiplos idiomas (futuro).

### Fase 1 (MVP)
- [ ] Português (pt-BR) apenas

### Fase 2 (Futuro)
- [ ] Espanhol (es-ES) - expansão América Latina
- [ ] Inglês (en-US) - mercado internacional

**Implementação (preparar estrutura):**
```javascript
// i18n configurado mas só pt-BR ativo
import i18n from 'i18next';

i18n.init({
  lng: 'pt-BR',
  resources: {
    'pt-BR': {
      translation: {
        'dashboard.title': 'Painel de Controle',
        'atendimento.novo': 'Novo Atendimento'
      }
    }
  }
});

// Uso
<h1>{t('dashboard.title')}</h1>
```

---

## RNF010 - Custo Operacional

:::info Categoria
💰 **Cost**
:::

### Objetivo
Minimizar custos operacionais, especialmente no MVP.

### Custos Estimados

#### Fase 1 - MVP (1 lava-rápido)

| Item | Serviço | Custo/mês | Justificativa |
|------|---------|-----------|---------------|
| **Banco de Dados** | Supabase Free | R$ 0 | 500 MB suficiente |
| **Backend** | Vercel Free | R$ 0 | 100 GB bandwidth |
| **Storage (Fotos)** | Supabase Storage | R$ 0 | 1 GB gratuito |
| **Domínio** | .com.br | R$ 3 | ~R$ 40/ano |
| **SSL** | Let's Encrypt | R$ 0 | Incluído |
| **Monitoring** | Vercel + Sentry Free | R$ 0 | Tier gratuito |
| **TOTAL** | | **R$ 3/mês** | |

#### Fase 2 - Crescimento (5 lava-rápidos)

| Item | Serviço | Custo/mês |
|------|---------|-----------|
| Banco | Supabase Pro | R$ 125 (~$25) |
| Backend | Vercel Pro | R$ 100 (~$20) |
| Storage | Supabase Pro (incluído) | R$ 0 |
| **TOTAL** | | **R$ 225/mês** |

**ROI:** Com 5 clientes pagando R$ 150/mês = R$ 750/mês → Lucro R$ 525/mês

#### Fase 3 - SaaS (50 lava-rápidos)

| Item | Custo/mês |
|------|-----------|
| Supabase Pro | R$ 125 |
| Vercel Pro | R$ 100 |
| Redis (Upstash) | R$ 50 |
| CDN adicional | R$ 50 |
| Support tools | R$ 75 |
| **TOTAL** | **R$ 400/mês** |

**ROI:** 50 clientes × R$ 150 = R$ 7.500/mês → Lucro R$ 7.100/mês

---

## Tabela Resumo - Requisitos Não-Funcionais

| ID | Categoria | Prioridade | Complexidade | Fase |
|----|-----------|-----------|--------------|------|
| RNF001 | Performance | 🔴 Alta | Média | MVP |
| RNF002 | Segurança | 🔴 Crítica | Alta | MVP |
| RNF003 | Usabilidade | 🔴 Alta | Média | MVP |
| RNF004 | Disponibilidade | 🔴 Alta | Baixa | MVP |
| RNF005 | Escalabilidade | 🟡 Média | Alta | v1.1+ |
| RNF006 | Compatibilidade | 🔴 Alta | Baixa | MVP |
| RNF007 | Manutenibilidade | 🟡 Média | Média | MVP |
| RNF008 | LGPD | 🔴 Alta | Média | MVP |
| RNF009 | i18n | 🟢 Baixa | Baixa | v2.0+ |
| RNF010 | Custo | 🔴 Alta | Baixa | MVP |

---

:::tip Próximos Passos
Continue para [Regras de Negócio](./regras-negocio) para especificações das lógicas de domínio do sistema.
:::

---