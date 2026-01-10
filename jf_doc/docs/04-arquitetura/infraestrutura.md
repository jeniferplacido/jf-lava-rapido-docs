---
sidebar_position: 5
last_update:
  date: 2026-01-10
  author: Jenifer
---

# Infraestrutura e Deploy

Detalhamento completo da infraestrutura, deploy e operações.

---

## Visão Geral da Infraestrutura
```mermaid
graph TB
    subgraph "Usuários"
        WEB_USER[Admin Web Browser]
        MOBILE_USER[App Mobile Android]
    end
    
    subgraph "CDN & Edge"
        VERCEL_EDGE[Vercel Edge Network]
        CF_CDN[Cloudflare CDN<br/>via Supabase]
    end
    
    subgraph "Application Layer - Vercel"
        VERCEL_WEB[Frontend Web<br/>Static Assets]
        VERCEL_API[Serverless Functions<br/>Node.js]
    end
    
    subgraph "Database Layer - Supabase"
        POSTGRES[PostgreSQL 15<br/>Primary Database]
        STORAGE[Object Storage<br/>Fotos S3-compatible]
        AUTH[Supabase Auth<br/>JWT + RLS]
    end
    
    subgraph "External Services"
        GITHUB[GitHub<br/>Version Control]
        GITHUB_ACTIONS[GitHub Actions<br/>CI/CD]
    end
    
    WEB_USER --> VERCEL_EDGE
    MOBILE_USER --> VERCEL_EDGE
    VERCEL_EDGE --> VERCEL_WEB
    VERCEL_EDGE --> VERCEL_API
    VERCEL_API --> POSTGRES
    VERCEL_API --> STORAGE
    VERCEL_API --> AUTH
    STORAGE --> CF_CDN
    CF_CDN --> MOBILE_USER
    GITHUB --> GITHUB_ACTIONS
    GITHUB_ACTIONS --> VERCEL_WEB
    GITHUB_ACTIONS --> VERCEL_API
    
    style POSTGRES fill:#2ecc71
    style STORAGE fill:#2ecc71
    style AUTH fill:#2ecc71
    style VERCEL_WEB fill:#3498db
    style VERCEL_API fill:#3498db
```

---

## Componentes de Infraestrutura

### 1. Vercel (Hosting + Serverless)

**Responsabilidades:**
- ✅ Hosting do frontend React
- ✅ Serverless Functions (Backend API)
- ✅ Edge Network global
- ✅ Deploy automático via Git
- ✅ SSL/TLS automático
- ✅ Preview deployments por PR

**Configuração:**
```json
// vercel.json
{
  "version": 2,
  "name": "jf-lavarapido",
  "builds": [
    {
      "src": "frontend/package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist"
      }
    },
    {
      "src": "api/**/*.ts",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/api/$1"
    },
    {
      "src": "/(.*)",
      "dest": "/frontend/$1"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  },
  "regions": ["gru1"],
  "functions": {
    "api/**/*.ts": {
      "memory": 1024,
      "maxDuration": 10
    }
  }
}
```

**Planos e Custos:**

| Tier | Recursos | Custo | Uso |
|------|----------|-------|-----|
| **Hobby (MVP)** | 100GB bandwidth, Serverless gratuito | **R$ 0/mês** | Desenvolvimento e MVP inicial |
| **Pro** | 1TB bandwidth, Analytics avançado | **R$ 100/mês** | Produção (Fase 2) |

---

### 2. Supabase (Database + Auth + Storage)

**Responsabilidades:**
- ✅ PostgreSQL managed database
- ✅ Autenticação JWT
- ✅ Row Level Security (RLS)
- ✅ Object Storage (fotos)
- ✅ Real-time subscriptions (futuro)
- ✅ Backup automático

**Configuração:**
```typescript
// config/supabase.ts
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    },
    db: {
      schema: 'public'
    },
    global: {
      headers: {
        'x-application-name': 'jf-lavarapido'
      }
    }
  }
);

// Service role client (bypass RLS - usar com cuidado)
export const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);
```

**Planos e Custos:**

| Tier | Recursos | Custo | Uso |
|------|----------|-------|-----|
| **Free (MVP)** | 500MB DB, 1GB Storage, 50K usuários | **R$ 0/mês** | MVP (100 atend/dia) |
| **Pro** | 8GB DB, 100GB Storage, 100K usuários | **R$ 125/mês** | Produção (500 atend/dia) |
| **Team** | 32GB DB, 250GB Storage, backups avançados | **R$ 400/mês** | SaaS (5000 atend/dia) |

---

### 3. GitHub (Version Control + CI/CD)

**Responsabilidades:**
- ✅ Controle de versão (Git)
- ✅ Code review (Pull Requests)
- ✅ CI/CD via GitHub Actions
- ✅ Issue tracking
- ✅ Documentação (README, Wiki)

**Estrutura de Branches:**
```
main (production)
  ├── develop (staging)
  │   ├── feature/novo-atendimento
  │   ├── feature/relatorios
  │   └── bugfix/validacao-placa
  └── hotfix/critical-bug
```

**Workflow:**
1. Criar branch `feature/*` ou `bugfix/*` a partir de `develop`
2. Desenvolver e commitar
3. Abrir Pull Request para `develop`
4. Code review + testes automáticos
5. Merge em `develop` → deploy automático para staging
6. Quando estável: PR de `develop` para `main`
7. Merge em `main` → deploy automático para produção

---

## CI/CD Pipeline

### GitHub Actions Workflow
```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches:
      - main
      - develop
  pull_request:
    branches:
      - main
      - develop

jobs:
  test:
    name: Run Tests
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run linter
        run: npm run lint
      
      - name: Run unit tests
        run: npm run test:unit
      
      - name: Run integration tests
        run: npm run test:integration
        env:
          DATABASE_URL: ${{ secrets.TEST_DATABASE_URL }}
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/coverage-final.json
  
  build-frontend:
    name: Build Frontend
    runs-on: ubuntu-latest
    needs: test
    
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      
      - name: Install dependencies
        run: npm ci
        working-directory: ./frontend
      
      - name: Build
        run: npm run build
        working-directory: ./frontend
        env:
          VITE_API_URL: ${{ secrets.API_URL }}
          VITE_SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
      
      - name: Upload build artifacts
        uses: actions/upload-artifact@v3
        with:
          name: frontend-dist
          path: frontend/dist
  
  deploy-vercel:
    name: Deploy to Vercel
    runs-on: ubuntu-latest
    needs: [test, build-frontend]
    if: github.ref == 'refs/heads/main' || github.ref == 'refs/heads/develop'
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: ${{ github.ref == 'refs/heads/main' && '--prod' || '' }}
  
  build-mobile:
    name: Build Mobile (APK)
    runs-on: ubuntu-latest
    needs: test
    if: github.ref == 'refs/heads/main'
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Expo
        uses: expo/expo-github-action@v8
        with:
          expo-version: latest
          token: ${{ secrets.EXPO_TOKEN }}
      
      - name: Install dependencies
        run: npm ci
        working-directory: ./mobile
      
      - name: Build APK
        run: eas build --platform android --profile production --non-interactive
        working-directory: ./mobile
        env:
          EXPO_TOKEN: ${{ secrets.EXPO_TOKEN }}
```

---

## Ambientes

### 1. Development (Local)

**Configuração:**
```bash
# .env.development
NODE_ENV=development
API_URL=http://localhost:3000
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
DATABASE_URL=postgresql://postgres:password@localhost:54322/postgres
```

**Acesso:**
- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- Database: localhost:54322 (Supabase local)

**Características:**
- Hot reload habilitado
- Source maps completos
- Logs verbosos
- Mock de serviços externos

---

### 2. Staging (Develop Branch)

**Configuração:**
```bash
# .env.staging
NODE_ENV=staging
API_URL=https://api-staging.jflavarapido.com
SUPABASE_URL=https://staging.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
```

**Acesso:**
- Frontend: https://staging.jflavarapido.com
- Backend: https://api-staging.jflavarapido.com

**Características:**
- Deploy automático ao merge em `develop`
- Dados de teste
- Mesmo comportamento de produção
- Usado para testes internos

---

### 3. Production (Main Branch)

**Configuração:**
```bash
# .env.production
NODE_ENV=production
API_URL=https://api.jflavarapido.com
SUPABASE_URL=https://prod.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
```

**Acesso:**
- Frontend: https://app.jflavarapido.com
- Backend: https://api.jflavarapido.com

**Características:**
- Deploy automático ao merge em `main`
- Dados reais
- Monitoramento ativo
- Backups automáticos

---

## Segurança

### Secrets Management

**GitHub Secrets (CI/CD):**
```
VERCEL_TOKEN
VERCEL_ORG_ID
VERCEL_PROJECT_ID
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_KEY (⚠️ sensível)
DATABASE_URL
EXPO_TOKEN
```

**Vercel Environment Variables:**
```
NODE_ENV
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_KEY (⚠️ sensível)
JWT_SECRET (⚠️ sensível)
```

**Rotação de Secrets:**
- JWT_SECRET: A cada 6 meses
- Service Keys: A cada 1 ano
- Tokens de API: Quando comprometidos

---

### SSL/TLS

**Certificados:**
- Vercel: SSL automático (Let's Encrypt)
- Supabase: SSL por padrão
- Renovação automática

**Headers de Segurança:**
```javascript
// vercel.json - Security Headers
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        },
        {
          "key": "Referrer-Policy",
          "value": "origin-when-cross-origin"
        },
        {
          "key": "Strict-Transport-Security",
          "value": "max-age=31536000; includeSubDomains"
        },
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';"
        }
      ]
    }
  ]
}
```

---

### Rate Limiting

**Implementação:**
```typescript
// middleware/rateLimiter.ts
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import Redis from 'ioredis';

// Redis client (futuro - Fase 2)
const redis = new Redis(process.env.REDIS_URL);

// Rate limiter global
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // 100 requests por IP
  message: 'Muitas requisições. Tente novamente em 15 minutos.',
  standardHeaders: true,
  legacyHeaders: false,
  // store: new RedisStore({ client: redis }) // Futuro
});

// Rate limiter para autenticação
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true
});

// Rate limiter para upload
export const uploadLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 10
});
```

---

## Backup e Recuperação

### Estratégia de Backup

**1. Banco de Dados (PostgreSQL)**
```mermaid
graph LR
    PROD[Database Produção] --> DAILY[Backup Diário<br/>Automático Supabase<br/>Retenção: 7 dias]
    PROD --> WEEKLY[Backup Semanal<br/>Manual Script<br/>Retenção: 4 semanas]
    PROD --> MONTHLY[Backup Mensal<br/>Manual Script<br/>Retenção: 12 meses]
    
    DAILY --> S3[AWS S3 / Supabase Storage]
    WEEKLY --> S3
    MONTHLY --> S3
```

**Script de Backup Manual:**
```bash
#!/bin/bash
# scripts/backup-database.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups"
FILENAME="jf_lavarapido_${DATE}.sql"

# Dump database
pg_dump $DATABASE_URL > "$BACKUP_DIR/$FILENAME"

# Comprimir
gzip "$BACKUP_DIR/$FILENAME"

# Upload para S3 (ou Supabase Storage)
aws s3 cp "$BACKUP_DIR/${FILENAME}.gz" s3://jf-backups/database/

# Limpar backups locais antigos (> 30 dias)
find $BACKUP_DIR -name "*.gz" -mtime +30 -delete

echo "Backup concluído: ${FILENAME}.gz"
```

**Cron Job:**
```bash
# Executar todo domingo às 3h
0 3 * * 0 /opt/scripts/backup-database.sh
```

---

**2. Arquivos (Fotos)**

**Supabase Storage:**
- Replicação automática em múltiplas regiões
- Versionamento de objetos (opcional)
- CDN integrado

**Backup Adicional (Futuro):**
```bash
# Sync periódico para AWS S3
aws s3 sync supabase-bucket s3://jf-backups/fotos/ --delete
```

---

**3. Código-fonte**

- Git (GitHub): Histórico completo versionado
- Branches protegidas (main, develop)
- Tags para releases (v1.0.0, v1.1.0)

---

### Disaster Recovery

**RPO (Recovery Point Objective):** 24h  
**RTO (Recovery Time Objective):** 24h

**Procedimento de Recuperação:**
```mermaid
graph TD
    INCIDENT[Incidente Detectado] --> ASSESS[Avaliar Impacto]
    ASSESS --> MINOR{Impacto Menor?}
    
    MINOR -->|Sim| HOTFIX[Deploy Hotfix]
    HOTFIX --> MONITOR[Monitorar]
    
    MINOR -->|Não| MAJOR[Incidente Crítico]
    MAJOR --> NOTIFY[Notificar Stakeholders]
    NOTIFY --> RESTORE[Restaurar Backup]
    RESTORE --> VERIFY[Verificar Integridade]
    VERIFY --> TEST[Testar Funcionalidades]
    TEST --> DEPLOY[Deploy Emergencial]
    DEPLOY --> MONITOR
    
    MONITOR --> POSTMORTEM[Post-Mortem]
```

**Cenários e Planos:**

| Cenário | Procedimento | Tempo Estimado |
|---------|--------------|----------------|
| **Database corrupto** | Restaurar último backup diário | 1-2h |
| **Vercel down** | Migrar para Netlify (plano B) | 4-6h |
| **Supabase down** | Aguardar recuperação (SLA 99.9%) | 1-8h |
| **Código bugado** | Rollback para último deploy estável | 15min |
| **Dados deletados acidentalmente** | Restaurar backup semanal específico | 2-4h |

---

## Monitoramento

### 1. Application Performance Monitoring (APM)

**Vercel Analytics (Built-in):**
- Web Vitals (LCP, FID, CLS)
- Response times
- Error rates
- Geographic distribution

**Métricas Principais:**

| Métrica | Target | Alerta |
|---------|--------|--------|
| **LCP** | menos de 2.5s | >4s |
| **FID** | menos de 100ms | >300ms |
| **CLS** | menor que 0.1 | >0.25 |
| **API Response Time (p95)** | menos de 500ms | >2s |
| **Error Rate** | menor que 1% | >5% |
| **Uptime** | >99.9% | menor que 99% |

---

### 2. Logs

**Estrutura de Logs:**
```typescript
// utils/logger.ts
import winston from 'winston';

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: {
    service: 'jf-lavarapido-api',
    environment: process.env.NODE_ENV
  },
  transports: [
    // Console
    new winston.transports.Console({
      format: winston.format.simple()
    }),
    
    // Arquivo de erros
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    
    // Arquivo geral
    new winston.transports.File({
      filename: 'logs/combined.log',
      maxsize: 5242880,
      maxFiles: 5
    })
  ]
});

// Logging estruturado
logger.info('Atendimento criado', {
  atendimento_id: 'uuid',
  funcionario_id: 'uuid',
  valor: 150.00,
  timestamp: new Date(),
  ip: req.ip
});
```

---

### 3. Error Tracking (Futuro - Sentry)

**Configuração:**
```typescript
// config/sentry.ts
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
  integrations: [
    new Sentry.Integrations.Http({ tracing: true }),
    new Sentry.Integrations.Express({ app })
  ]
});

// Capturar erros não tratados
process.on('unhandledRejection', (error) => {
  Sentry.captureException(error);
  logger.error('Unhandled rejection:', error);
});
```

**Alertas:**
- Email para desenvolvedores
- Slack notifications
- Threshold: >10 erros/hora

---

### 4. Uptime Monitoring

**Opções:**
- UptimeRobot (gratuito, 5min interval)
- Pingdom (pago, 1min interval)
- Vercel built-in monitoring

**Endpoints Monitorados:**
```
https://app.jflavarapido.com/health
https://api.jflavarapido.com/health
```

**Health Check Endpoint:**
```typescript
// api/health.ts
export default async function handler(req, res) {
  try {
    // Verificar database
    const { data, error } = await supabase
      .from('funcionarios')
      .select('count')
      .limit(1);
    
    if (error) throw error;
    
    // Verificar storage
    const { data: buckets } = await supabase.storage.listBuckets();
    
    return res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      checks: {
        database: 'ok',
        storage: 'ok'
      }
    });
    
  } catch (error) {
    return res.status(503).json({
      status: 'unhealthy',
      error: error.message
    });
  }
}
```

---

## Scaling Strategy

### Fase 1: MVP (Atual)
```
┌──────────────────────────────────┐
│  Vercel Free                     │
│  + Supabase Free                 │
│                                  │
│  Capacidade: ~100 atend/dia     │
│  Custo: R$ 3/mês                │
└──────────────────────────────────┘
```

**Limites:**
- 100 GB/mês bandwidth (Vercel)
- 500 MB database (Supabase)
- 1 GB storage (Supabase)

---

### Fase 2: Crescimento (5 lava-rápidos)
```
┌──────────────────────────────────┐
│  Vercel Pro                      │
│  + Supabase Pro                  │
│  + Redis (Upstash - cache)       │
│                                  │
│  Capacidade: ~500 atend/dia     │
│  Custo: R$ 225/mês              │
└──────────────────────────────────┘
```

**Otimizações:**
- Cache de queries frequentes (Redis)
- CDN para assets estáticos
- Database indexes otimizados
- Connection pooling (PgBouncer)

---

### Fase 3: SaaS (50+ lava-rápidos)
```
┌──────────────────────────────────┐
│  Vercel Pro                      │
│  + Supabase Team                 │
│  + Redis (Upstash Pro)           │
│  + Read Replicas                 │
│                                  │
│  Capacidade: ~5000 atend/dia    │
│  Custo: R$ 400/mês              │
└──────────────────────────────────┘
```

**Arquitetura Avançada:**
- Multi-tenancy (isolamento por cliente)
- Read replicas (escala reads)
- Queue system (background jobs)
- Observability avançada (APM, Tracing)

---

## Cost Optimization

### Análise de Custos MVP

| Serviço | Tier | Custo Mensal |
|---------|------|--------------|
| Vercel | Hobby | R$ 0 |
| Supabase | Free | R$ 0 |
| Domain (.com) | Registro | R$ 3 |
| **TOTAL** | | **R$ 3/mês** |

---

### Análise de Custos Produção (Fase 2)

| Serviço | Tier | Custo Mensal |
|---------|------|--------------|
| Vercel | Pro | R$ 100 |
| Supabase | Pro | R$ 125 |
| Domain | Registro | R$ 3 |
| **TOTAL** | | **R$ 228/mês** |

---

### Dicas de Otimização

**1. Imagens:**
- Comprimir no upload (Sharp)
- Usar WebP quando possível
- Lazy loading
- CDN caching

**2. Database:**
- Índices em queries frequentes
- Evitar N+1 queries
- Pagination em listas
- Archive de dados antigos

**3. API:**
- Cache de responses (Redis)
- Rate limiting
- Compression (gzip)
- Serverless otimizado (cold starts)

---

## Checklist de Deploy

### Pre-Deploy

- [ ] Todos testes passando (unit + integration)
- [ ] Code review aprovado
- [ ] Changelog atualizado
- [ ] Environment variables configuradas
- [ ] Database migrations rodadas (staging)
- [ ] Backup manual executado

### Deploy

- [ ] Merge para branch apropriada (develop/main)
- [ ] CI/CD pipeline executado com sucesso
- [ ] Deploy verificado em staging (se develop)
- [ ] Smoke tests executados
- [ ] Monitoramento ativo

### Post-Deploy

- [ ] Verificar logs (primeiros 15 minutos)
- [ ] Testar funcionalidades críticas manualmente
- [ ] Monitorar error rates
- [ ] Verificar performance metrics
- [ ] Comunicar equipe (se produção)
- [ ] Criar tag de release (se produção)

---

## Rollback Procedure

**Quando fazer rollback:**
- Error rate > 10%
- API response time > 5s
- Funcionalidade crítica quebrada
- Database corruption

**Como fazer rollback:**
```bash
# 1. Via Vercel CLI
vercel rollback <deployment-url>

# 2. Via Git (revert commit)
git revert <commit-hash>
git push origin main

# 3. Via Vercel Dashboard
# Acessar Deployments → Selecionar deploy anterior → "Promote to Production"
```

**Tempo de rollback:** menos de 5 minutos

---

## Documentation & Runbooks

### Runbook: Database Restore

**Cenário:** Database corrompida, precisa restaurar backup

**Passos:**
1. Parar aplicação (colocar em modo manutenção)
2. Baixar backup mais recente do S3:
```bash
   aws s3 cp s3://jf-backups/database/latest.sql.gz ./
   gunzip latest.sql.gz
```
3. Dropar database atual (⚠️ cuidado):
```bash
   psql $DATABASE_URL -c "DROP SCHEMA public CASCADE;"
   psql $DATABASE_URL -c "CREATE SCHEMA public;"
```
4. Restaurar backup:
```bash
   psql $DATABASE_URL < latest.sql
```
5. Verificar integridade:
```bash
   psql $DATABASE_URL -c "SELECT count(*) FROM atendimentos;"
```
6. Rodar migrations pendentes (se houver)
7. Reiniciar aplicação
8. Verificar funcionalidades críticas
9. Monitorar logs e métricas

**Tempo estimado:** 1-2 horas

---

### Runbook: High CPU Usage

**Cenário:** CPU usage >80% por >5 minutos

**Diagnóstico:**
1. Verificar logs de erros
2. Checar queries lentas no database:
```sql
   SELECT * FROM pg_stat_statements
   ORDER BY mean_exec_time DESC
   LIMIT 10;
```
3. Verificar rate limiter (DDoS?)
4. Checar cronjobs/background tasks

**Resolução:**
- Se query lenta: Otimizar query ou adicionar índice
- Se DDoS: Aumentar rate limiting, bloquear IPs
- Se background task: Mover para queue assíncrona
- Se legítimo: Escalar recursos (upgrade tier)

---