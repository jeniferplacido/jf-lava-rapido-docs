---
sidebar_position: 1
last_update:
  date: 2026-01-06
  author: Jenifer
---

# Arquitetura - Visão Geral

Visão completa da arquitetura do sistema JF Lava-Rápido.

---

## Diagrama de Arquitetura Completo
```mermaid
graph TB
    subgraph "Camada de Apresentação"
        WEB[Painel Web Admin<br/>React + Vite]
        MOBILE[App Mobile<br/>React Native + Expo]
    end
    
    subgraph "Camada de API"
        API[Backend API<br/>Node.js + Express<br/>Serverless Functions]
    end
    
    subgraph "Camada de Dados"
        DB[(Supabase PostgreSQL<br/>Banco de Dados)]
        STORAGE[Supabase Storage<br/>Fotos]
        AUTH[Supabase Auth<br/>Autenticação]
    end
    
    subgraph "Serviços Externos"
        VERCEL[Vercel<br/>Hosting + Deploy]
        CDN[Cloudflare CDN<br/>Assets Estáticos]
    end
    
    WEB --> API
    MOBILE --> API
    API --> DB
    API --> STORAGE
    API --> AUTH
    API --> VERCEL
    STORAGE --> CDN
    
    style WEB fill:#e1f5ff
    style MOBILE fill:#e1f5ff
    style API fill:#fff3cd
    style DB fill:#d4edda
    style STORAGE fill:#d4edda
    style AUTH fill:#d4edda
```

---

## Stack Tecnológico

### Frontend Web (Painel Admin)

| Camada | Tecnologia | Versão | Justificativa |
|--------|-----------|--------|---------------|
| **Framework** | React | 18.x | Ecossistema maduro, componentes reutilizáveis |
| **Build Tool** | Vite | 5.x | Build rápido, HMR eficiente |
| **Linguagem** | TypeScript | 5.x | Type safety, menos bugs |
| **Roteamento** | React Router | 6.x | SPA routing, navegação fluida |
| **Estado Global** | Zustand | 4.x | Simples, performático, sem boilerplate |
| **Formulários** | React Hook Form | 7.x | Performance, validação fácil |
| **UI Components** | shadcn/ui | Latest | Acessível, customizável, Tailwind |
| **Estilização** | Tailwind CSS | 3.x | Utility-first, rápido, consistente |
| **Gráficos** | Recharts | 2.x | Declarativo, integra com React |
| **Datas** | date-fns | 3.x | Leve, funcional, tree-shakeable |
| **HTTP Client** | Axios | 1.x | Interceptors, fácil uso |
| **Icons** | Lucide React | Latest | Moderno, leve, consistente |

### Mobile (App Funcionários)

| Camada | Tecnologia | Versão | Justificativa |
|--------|-----------|--------|---------------|
| **Framework** | React Native | 0.73+ | Cross-platform, reuso de código |
| **Toolchain** | Expo | SDK 50+ | Desenvolvimento rápido, OTA updates |
| **Linguagem** | TypeScript | 5.x | Type safety em mobile |
| **Navegação** | React Navigation | 6.x | Stack + Tab navigation |
| **Estado** | Zustand | 4.x | Mesmo do web, compartilha lógica |
| **Câmera** | Expo Camera | Latest | Acesso nativo à câmera |
| **Armazenamento** | AsyncStorage | Latest | Persistência local |
| **HTTP Client** | Axios | 1.x | Consistente com web |

### Backend (API)

| Camada | Tecnologia | Versão | Justificativa |
|--------|-----------|--------|---------------|
| **Runtime** | Node.js | 20.x LTS | Estável, performático |
| **Framework** | Express | 4.x | Minimalista, flexível |
| **Linguagem** | TypeScript | 5.x | Type safety no backend |
| **Validação** | Zod | 3.x | Schema validation, type inference |
| **ORM/Client** | Supabase JS | 2.x | Cliente oficial, typesafe |
| **Autenticação** | Supabase Auth | Built-in | JWT, RLS integrado |
| **File Upload** | Multer | 1.x | Multipart/form-data |
| **Logging** | Winston | 3.x | Structured logging |
| **Ambiente** | dotenv | 16.x | Gerenciamento de secrets |

### Banco de Dados

| Camada | Tecnologia | Versão | Justificativa |
|--------|-----------|--------|---------------|
| **SGBD** | PostgreSQL | 15.x | ACID, confiável, rico em features |
| **Hosting** | Supabase | Latest | Managed, RLS, real-time |
| **Migrations** | SQL Scripts | - | Versionamento no Git |
| **Backup** | Supabase Native | Built-in | Diário automático |

### Storage & CDN

| Camada | Tecnologia | Justificativa |
|--------|-----------|---------------|
| **Object Storage** | Supabase Storage | Integrado, S3-compatible |
| **CDN** | Cloudflare (via Supabase) | Cache global, baixa latência |
| **Compressão Imagens** | Sharp (server-side) | Performance, múltiplos formatos |

### DevOps & Deploy

| Camada | Tecnologia | Justificativa |
|--------|-----------|---------------|
| **Hosting Web** | Vercel | Serverless, deploy automático |
| **Hosting API** | Vercel Functions | Serverless, mesma infra |
| **CI/CD** | GitHub Actions | Integrado, gratuito |
| **Monitoramento** | Vercel Analytics | Built-in, sem config |
| **Error Tracking** | Sentry (Futuro) | Error monitoring |
| **Versionamento** | Git + GitHub | Controle de versão |

---

## Princípios Arquiteturais

### 1. Separation of Concerns
```
┌─────────────┐
│ Apresentação│ ← UI/UX, validação client-side
├─────────────┤
│   Lógica    │ ← Regras de negócio, cálculos
├─────────────┤
│    Dados    │ ← Persistência, queries
└─────────────┘
```

**Aplicação:**
- Frontend: Componentes reutilizáveis, hooks customizados
- Backend: Controllers → Services → Repository pattern
- Database: Business logic em funções PostgreSQL quando apropriado

---

### 2. API-First Design
```
Mobile App  ─┐
             ├──→ REST API ←── Admin Panel
CLI Tools  ─┘
```

**Benefícios:**
- Múltiplos clientes (web, mobile, futuro)
- Versionamento de API
- Testes independentes

---

### 3. Stateless Backend
```
Request 1 → [Server A] → Database
Request 2 → [Server B] → Database (same result)
```

**Implementação:**
- JWT em cada request (stateless auth)
- Sem sessões no servidor
- Escalabilidade horizontal facilitada

---

### 4. Database-First Security (RLS)
```
┌──────────────────────────────────┐
│     Supabase PostgreSQL          │
│  ┌────────────────────────────┐  │
│  │  Row Level Security (RLS)  │  │
│  │  ✓ Admin vê tudo           │  │
│  │  ✓ Func vê apenas próprios │  │
│  └────────────────────────────┘  │
└──────────────────────────────────┘
```

**Vantagem:**
- Segurança no banco, não apenas no código
- Mesmo se API for bypassed, RLS protege

---

### 5. Progressive Enhancement

**Mobile:**
- Funciona offline básico (cache local)
- Sincronização quando conectar
- Fotos em fila de upload

**Web:**
- Loading states claros
- Skeleton screens
- Retry automático em erros

---

## Fluxo de Dados

### Exemplo: Criar Atendimento
```mermaid
sequenceDiagram
    participant U as Usuário
    participant F as Frontend
    participant A as API
    participant V as Validação
    participant D as Database
    participant S as Storage
    
    U->>F: Preenche formulário
    F->>F: Validação client-side
    F->>A: POST /atendimentos + foto
    A->>V: Valida payload (Zod)
    V-->>A: Dados válidos
    A->>D: INSERT atendimento
    D-->>A: ID criado
    A->>S: Upload foto
    S-->>A: URL da foto
    A->>D: UPDATE atendimento (url foto)
    D-->>A: Confirmação
    A->>A: Log de auditoria
    A-->>F: 201 Created + dados
    F-->>U: Sucesso + feedback
```

---

## Padrões de Design

### 1. Repository Pattern (Backend)
```typescript
// repository/atendimentoRepository.ts
class AtendimentoRepository {
  async create(data: CreateAtendimentoDto) {
    const { data: atendimento, error } = await supabase
      .from('atendimentos')
      .insert(data)
      .select()
      .single();
    
    if (error) throw new DatabaseError(error);
    return atendimento;
  }
  
  async findById(id: string) {
    const { data, error } = await supabase
      .from('atendimentos')
      .select('*, cliente(*), funcionario(*)')
      .eq('id', id)
      .single();
    
    if (error) throw new DatabaseError(error);
    return data;
  }
}

// service/atendimentoService.ts
class AtendimentoService {
  constructor(private repo: AtendimentoRepository) {}
  
  async criarAtendimento(dto: CreateAtendimentoDto) {
    // Validações de negócio
    this.validarRegrasNegocio(dto);
    
    // Persistir
    const atendimento = await this.repo.create(dto);
    
    // Efeitos colaterais
    await this.enviarNotificacao(atendimento);
    
    return atendimento;
  }
}
```

---

### 2. Custom Hooks (Frontend)
```typescript
// hooks/useAtendimentos.ts
export function useAtendimentos() {
  const [atendimentos, setAtendimentos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const criar = async (data) => {
    setLoading(true);
    try {
      const response = await api.post('/atendimentos', data);
      setAtendimentos(prev => [response.data, ...prev]);
      return response.data;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };
  
  return { atendimentos, loading, error, criar };
}

// Uso no componente
function NovoAtendimento() {
  const { criar, loading } = useAtendimentos();
  
  const handleSubmit = async (data) => {
    await criar(data);
    toast.success('Atendimento criado!');
  };
}
```

---

### 3. Component Composition (Frontend)
```typescript
// Composição em vez de props drilling
<AtendimentoProvider>
  <AtendimentoForm>
    <PlacaInput />
    <ServicosSelect />
    <FotoUpload />
    <SubmitButton />
  </AtendimentoForm>
</AtendimentoProvider>
```

---

### 4. Error Boundaries (Frontend)
```typescript
// ErrorBoundary.tsx
class ErrorBoundary extends React.Component {
  state = { hasError: false };
  
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  
  componentDidCatch(error, errorInfo) {
    logErrorToService(error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return <ErrorFallback />;
    }
    return this.props.children;
  }
}
```

---

## Segurança em Camadas

### Camada 1: Frontend
```typescript
// Validação client-side (UX, não segurança)
const schema = z.object({
  placa: z.string().regex(/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/),
  valor: z.number().positive().max(10000)
});

// NUNCA confie apenas nisso!
```

### Camada 2: API
```typescript
// Validação server-side (primeira linha de defesa)
app.post('/atendimentos', async (req, res) => {
  // 1. Autenticação
  const user = await authenticateRequest(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  
  // 2. Validação
  const validated = atendimentoSchema.parse(req.body);
  
  // 3. Autorização
  if (!canCreateAtendimento(user)) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  
  // 4. Processar
  const result = await service.criar(validated);
  return res.status(201).json(result);
});
```

### Camada 3: Database (RLS)
```sql
-- Última linha de defesa: RLS
CREATE POLICY "funcionarios_create_atendimentos"
ON atendimentos FOR INSERT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM funcionarios
    WHERE funcionarios.user_id = auth.uid()
  )
);
```

---

## Escalabilidade

### Fase 1: MVP (1 lava-rápido)
```
┌──────────┐
│ Vercel   │ ← Single region
│ (US East)│
└────┬─────┘
     │
┌────▼─────────┐
│ Supabase Free│
│ 500MB + 1GB  │
└──────────────┘

Custo: R$ 3/mês
Capacidade: ~100 atendimentos/dia
```

### Fase 2: Crescimento (5 lava-rápidos)
```
┌──────────┐
│ Vercel   │ ← Edge functions
│ (Global) │
└────┬─────┘
     │
┌────▼──────────┐
│ Supabase Pro  │
│ 8GB + 100GB   │
└───────────────┘

Custo: R$ 225/mês
Capacidade: ~500 atendimentos/dia
```

### Fase 3: SaaS (50+ lava-rápidos)
```
┌──────────────┐
│ Vercel Pro   │ ← Multi-region
│ + CDN Global │
└────┬─────────┘
     │
┌────▼──────────────┐
│ Supabase Pro      │
│ + Redis (Upstash) │ ← Cache
│ + Read Replicas   │ ← Scale reads
└───────────────────┘

Custo: R$ 400/mês
Capacidade: ~5.000 atendimentos/dia
```

---

## Monitoramento & Observabilidade

### Logs Estruturados
```javascript
// Winston logger
logger.info('Atendimento criado', {
  atendimento_id: 'uuid',
  funcionario_id: 'uuid',
  valor: 150.00,
  timestamp: new Date(),
  duration_ms: 234
});
```

### Métricas
```javascript
// Vercel Analytics (automático)
- Page views
- Performance (Web Vitals)
- Function execution time
- Error rate

// Custom metrics (futuro)
- Taxa de conversão (atendimento iniciado → finalizado)
- Tempo médio por atendimento
- Taxa de uso de vales
```

### Alertas
```javascript
// Configurar alertas (futuro - Sentry)
if (errorRate > 5%) {
  sendAlert({
    channel: 'email',
    to: 'jenifer@jflavarapido.com',
    message: 'Taxa de erro acima de 5%'
  });
}
```

---

## Performance

### Frontend

**Otimizações:**
- Code splitting (React.lazy)
- Tree shaking (Vite automático)
- Image optimization (Sharp)
- Lazy loading de rotas
- Debounce em buscas (300ms)
- Virtual scrolling em listas longas

**Web Vitals Target:**
- LCP (Largest Contentful Paint): menos de 2.5s
- FID (First Input Delay): menos de 100ms
- CLS (Cumulative Layout Shift): menor que 0.1

### Backend

**Otimizações:**
- Database indexes em campos filtrados
- Query optimization (N+1 prevention)
- Connection pooling (Supabase gerencia)
- Serverless cold start mitigation

**Response Time Target:**
- GET simples: menos de 200ms (p95)
- POST/PUT: menos de 500ms (p95)
- Relatórios: menos de 3s (p95)

### Database

**Indexes:**
```sql
-- Queries frequentes
CREATE INDEX idx_atendimentos_data ON atendimentos(data_hora DESC);
CREATE INDEX idx_atendimentos_placa ON atendimentos(placa);
CREATE INDEX idx_presencas_func_data ON presencas(funcionario_id, data);

-- Busca full-text (futuro)
CREATE INDEX idx_clientes_nome_gin ON clientes USING gin(to_tsvector('portuguese', nome));
```

---

## Disaster Recovery

### Backup Strategy

**Automático:**
- Supabase: Backup diário (7 dias retenção)
- Vercel: Deploy history (rollback fácil)

**Manual:**
```bash
# Script semanal (cron)
#!/bin/bash
DATE=$(date +%Y%m%d)
pg_dump $DATABASE_URL > backup_$DATE.sql
aws s3 cp backup_$DATE.sql s3://backups/
```

### Recovery Plan

**RTO (Recovery Time Objective):** 24h
**RPO (Recovery Point Objective):** 24h

**Cenário: Database corruption**
1. Restaurar último backup (30min)
2. Testar integridade (1h)
3. Redirectionar tráfego (10min)
4. Comunicar usuários (imediato)

---

## Decisões Arquiteturais

### Por Que Supabase?

✅ **Prós:**
- RLS nativo (segurança no banco)
- Real-time subscriptions (futuro)
- Auth + Storage integrado
- Migrations SQL nativas
- Free tier generoso

❌ **Contras:**
- Vendor lock-in parcial
- Menos controle sobre infra

**Decisão:** Prós superam contras para MVP. Migração futura possível (PostgreSQL é padrão).

---

### Por Que Vercel?

✅ **Prós:**
- Deploy automático (push to deploy)
- Serverless functions
- Edge network global
- Zero config

❌ **Contras:**
- Vendor lock-in
- Limites de tempo de execução (10s)

**Decisão:** Perfeito para MVP. Migração para AWS/GCP se necessário no futuro.

---

### Por Que React Native + Expo?

✅ **Prós:**
- Cross-platform (iOS futuro)
- Hot reload (dev rápido)
- OTA updates (não precisa app store)
- Compartilha código com web

❌ **Contras:**
- Performance vs nativo puro
- Tamanho do app maior

**Decisão:** Velocidade de desenvolvimento > performance marginal. Expo SDK atende 100% das necessidades.

---

## Roadmap Técnico

### Q1 2025 (MVP)
- [x] Setup inicial
- [ ] Backend API completo
- [ ] Painel web funcional
- [ ] App mobile MVP
- [ ] Deploy produção

### Q2 2025 (Otimizações)
- [ ] Testes automatizados (>70% cobertura)
- [ ] CI/CD completo
- [ ] Monitoramento avançado (Sentry)
- [ ] Performance tuning

### Q3-Q4 2025 (SaaS Prep)
- [ ] Multi-tenancy
- [ ] Billing integrado (Stripe)
- [ ] White-label capability
- [ ] Admin dashboard avançado

---

## Referências

- [Supabase Docs](https://supabase.com/docs)
- [Vercel Docs](https://vercel.com/docs)
- [React Native Docs](https://reactnative.dev/)
- [Expo Docs](https://docs.expo.dev/)
- [PostgreSQL Best Practices](https://wiki.postgresql.org/wiki/Don%27t_Do_This)

---

