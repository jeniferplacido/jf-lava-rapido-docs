---
sidebar_position: 2
last_update:
  date: 2026-01-06
  author: Jenifer
---

# Arquitetura Backend

Detalhamento completo da API e serviços backend.

---

## Estrutura do Projeto Backend
```
backend/
├── src/
│   ├── controllers/        # Lógica de rotas
│   │   ├── atendimentoController.ts
│   │   ├── funcionarioController.ts
│   │   ├── valeController.ts
│   │   └── fechamentoController.ts
│   ├── services/           # Regras de negócio
│   │   ├── atendimentoService.ts
│   │   ├── funcionarioService.ts
│   │   └── relatorioService.ts
│   ├── repositories/       # Acesso ao banco
│   │   ├── atendimentoRepository.ts
│   │   └── funcionarioRepository.ts
│   ├── middleware/         # Middleware Express
│   │   ├── auth.ts
│   │   ├── errorHandler.ts
│   │   ├── validator.ts
│   │   └── rateLimiter.ts
│   ├── utils/              # Utilitários
│   │   ├── logger.ts
│   │   ├── errors.ts
│   │   └── validators.ts
│   ├── config/             # Configurações
│   │   ├── supabase.ts
│   │   └── env.ts
│   ├── types/              # TypeScript types
│   │   └── index.ts
│   └── index.ts            # Entry point
├── api/                    # Vercel Functions
│   └── *.ts                # Cada arquivo = 1 endpoint
├── tests/
│   ├── unit/
│   └── integration/
├── package.json
├── tsconfig.json
└── vercel.json
```

---

## Stack e Dependências

### Core
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "@supabase/supabase-js": "^2.39.0",
    "dotenv": "^16.3.1",
    "zod": "^3.22.4",
    "winston": "^3.11.0",
    "express-rate-limit": "^7.1.5",
    "multer": "^1.4.5-lts.1",
    "sharp": "^0.33.1",
    "date-fns": "^3.0.6"
  },
  "devDependencies": {
    "typescript": "^5.3.3",
    "@types/express": "^4.17.21",
    "@types/node": "^20.10.6",
    "tsx": "^4.7.0",
    "vitest": "^1.1.0"
  }
}
```

---

## Estrutura de uma API Serverless (Vercel)

### Exemplo: `api/atendimentos.ts`
```typescript
import { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

// Inicializar Supabase
const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY! // Service key para bypass RLS quando necessário
);

// Schema de validação
const createAtendimentoSchema = z.object({
  placa: z.string().regex(/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/),
  servicos: z.array(z.string().uuid()).min(1),
  valor_total: z.number().positive().max(10000),
  forma_pagamento: z.enum(['dinheiro', 'pix', 'debito', 'credito']),
  observacoes: z.string().optional()
});

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  try {
    // Autenticação
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'Token não fornecido' });
    }
    
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return res.status(401).json({ error: 'Token inválido' });
    }
    
    // Roteamento
    if (req.method === 'GET') {
      return await listarAtendimentos(req, res, user);
    }
    
    if (req.method === 'POST') {
      return await criarAtendimento(req, res, user);
    }
    
    return res.status(405).json({ error: 'Método não permitido' });
    
  } catch (error) {
    console.error('Erro:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
}

async function criarAtendimento(req, res, user) {
  // Validar dados
  const validated = createAtendimentoSchema.parse(req.body);
  
  // Verificar permissão (funcionário ou admin)
  const { data: funcionario } = await supabase
    .from('funcionarios')
    .select('id')
    .eq('user_id', user.id)
    .single();
  
  if (!funcionario) {
    return res.status(403).json({ error: 'Apenas funcionários podem criar atendimentos' });
  }
  
  // Criar atendimento
  const { data, error } = await supabase
    .from('atendimentos')
    .insert({
      ...validated,
      funcionario_id: funcionario.id,
      status: 'aguardando'
    })
    .select()
    .single();
  
  if (error) throw error;
  
  return res.status(201).json(data);
}

async function listarAtendimentos(req, res, user) {
  const { status, limit = 10 } = req.query;
  
  let query = supabase
    .from('atendimentos')
    .select('*, funcionario:funcionarios(nome)')
    .order('data_hora', { ascending: false })
    .limit(Number(limit));
  
  if (status) {
    query = query.eq('status', status);
  }
  
  const { data, error } = await query;
  
  if (error) throw error;
  
  return res.status(200).json(data);
}
```

---

## Padrão de Organização (MVC-ish)

### Controller Layer
```typescript
// controllers/atendimentoController.ts
import { Request, Response } from 'express';
import { AtendimentoService } from '../services/atendimentoService';
import { createAtendimentoSchema } from '../utils/validators';

export class AtendimentoController {
  constructor(private service: AtendimentoService) {}
  
  async create(req: Request, res: Response) {
    try {
      // 1. Validar
      const validated = createAtendimentoSchema.parse(req.body);
      
      // 2. Extrair user do middleware de auth
      const userId = req.user.id;
      
      // 3. Chamar service
      const atendimento = await this.service.create(validated, userId);
      
      // 4. Responder
      return res.status(201).json({
        message: 'Atendimento criado com sucesso',
        data: atendimento
      });
      
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: 'Dados inválidos',
          details: error.errors 
        });
      }
      throw error; // Será pego pelo errorHandler middleware
    }
  }
  
  async list(req: Request, res: Response) {
    const { status, page = 1, limit = 20 } = req.query;
    
    const atendimentos = await this.service.list({
      status: status as string,
      page: Number(page),
      limit: Number(limit)
    });
    
    return res.status(200).json(atendimentos);
  }
}
```

---

### Service Layer
```typescript
// services/atendimentoService.ts
import { AtendimentoRepository } from '../repositories/atendimentoRepository';
import { FuncionarioRepository } from '../repositories/funcionarioRepository';
import { CreateAtendimentoDto } from '../types';
import { BusinessError } from '../utils/errors';

export class AtendimentoService {
  constructor(
    private atendimentoRepo: AtendimentoRepository,
    private funcionarioRepo: FuncionarioRepository
  ) {}
  
  async create(dto: CreateAtendimentoDto, userId: string) {
    // 1. Validar que user é funcionário
    const funcionario = await this.funcionarioRepo.findByUserId(userId);
    if (!funcionario) {
      throw new BusinessError('Usuário não é funcionário', 403);
    }
    
    // 2. Validar regras de negócio
    await this.validarRegrasNegocio(dto);
    
    // 3. Normalizar placa
    const placaNormalizada = this.normalizarPlaca(dto.placa);
    
    // 4. Buscar ou criar cliente
    const cliente = await this.getOrCreateCliente(placaNormalizada);
    
    // 5. Criar atendimento
    const atendimento = await this.atendimentoRepo.create({
      ...dto,
      placa: placaNormalizada,
      cliente_id: cliente.id,
      funcionario_id: funcionario.id,
      status: 'aguardando'
    });
    
    // 6. Log de auditoria
    await this.logAudit({
      acao: 'criar_atendimento',
      usuario_id: userId,
      atendimento_id: atendimento.id,
      valor: dto.valor_total
    });
    
    return atendimento;
  }
  
  private async validarRegrasNegocio(dto: CreateAtendimentoDto) {
    // RN: Pelo menos 1 serviço
    if (dto.servicos.length === 0) {
      throw new BusinessError('Selecione pelo menos um serviço');
    }
    
    // RN: Valor deve ser positivo
    if (dto.valor_total <= 0) {
      throw new BusinessError('Valor deve ser maior que zero');
    }
    
    // RN: Serviços devem existir e estar ativos
    const servicosValidos = await this.validarServicos(dto.servicos);
    if (!servicosValidos) {
      throw new BusinessError('Um ou mais serviços são inválidos');
    }
  }
  
  private normalizarPlaca(placa: string): string {
    return placa
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
  }
  
  private async getOrCreateCliente(placa: string) {
    // Buscar cliente existente
    let cliente = await this.clienteRepo.findByPlaca(placa);
    
    // Se não existe, criar
    if (!cliente) {
      cliente = await this.clienteRepo.create({
        placa,
        nome: 'Cliente', // Será atualizado depois
        anonimizado: false
      });
    }
    
    return cliente;
  }
}
```

---

### Repository Layer
```typescript
// repositories/atendimentoRepository.ts
import { SupabaseClient } from '@supabase/supabase-js';
import { Database } from '../types/supabase';
import { DatabaseError } from '../utils/errors';

type Atendimento = Database['public']['Tables']['atendimentos']['Row'];
type InsertAtendimento = Database['public']['Tables']['atendimentos']['Insert'];

export class AtendimentoRepository {
  constructor(private supabase: SupabaseClient<Database>) {}
  
  async create(data: InsertAtendimento): Promise<Atendimento> {
    const { data: atendimento, error } = await this.supabase
      .from('atendimentos')
      .insert(data)
      .select()
      .single();
    
    if (error) {
      throw new DatabaseError(`Erro ao criar atendimento: ${error.message}`);
    }
    
    return atendimento;
  }
  
  async findById(id: string): Promise<Atendimento | null> {
    const { data, error } = await this.supabase
      .from('atendimentos')
      .select(`
        *,
        cliente:clientes(*),
        funcionario:funcionarios(*),
        servicos:atendimento_servicos(
          preco_praticado,
          servico:servicos(nome, categoria)
        )
      `)
      .eq('id', id)
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      throw new DatabaseError(error.message);
    }
    
    return data;
  }
  
  async list(filters: {
    status?: string;
    placa?: string;
    page: number;
    limit: number;
  }): Promise<{ data: Atendimento[]; total: number }> {
    const offset = (filters.page - 1) * filters.limit;
    
    let query = this.supabase
      .from('atendimentos')
      .select('*, funcionario:funcionarios(nome)', { count: 'exact' })
      .order('data_hora', { ascending: false })
      .range(offset, offset + filters.limit - 1);
    
    if (filters.status) {
      query = query.eq('status', filters.status);
    }
    
    if (filters.placa) {
      query = query.eq('placa', filters.placa);
    }
    
    const { data, error, count } = await query;
    
    if (error) throw new DatabaseError(error.message);
    
    return { data: data || [], total: count || 0 };
  }
  
  async update(id: string, data: Partial<Atendimento>): Promise<Atendimento> {
    const { data: updated, error } = await this.supabase
      .from('atendimentos')
      .update(data)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw new DatabaseError(error.message);
    
    return updated;
  }
}
```

---

## Middleware

### Auth Middleware
```typescript
// middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // Extrair token do header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token não fornecido' });
    }
    
    const token = authHeader.replace('Bearer ', '');
    
    // Validar token
    const { data: { user }, error } = await supabase.auth.getUser(token);
    
    if (error || !user) {
      return res.status(401).json({ error: 'Token inválido ou expirado' });
    }
    
    // Anexar user ao request
    req.user = user;
    
    next();
    
  } catch (error) {
    return res.status(500).json({ error: 'Erro ao autenticar' });
  }
}

// Middleware para verificar role
export function requireRole(...roles: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const userRole = req.user.user_metadata?.role;
    
    if (!roles.includes(userRole)) {
      return res.status(403).json({ 
        error: 'Permissão negada',
        required_roles: roles 
      });
    }
    
    next();
  };
}
```

---

### Error Handler Middleware
```typescript
// middleware/errorHandler.ts
import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { BusinessError, DatabaseError } from '../utils/errors';
import { logger } from '../utils/logger';

export function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Log do erro
  logger.error('Erro capturado:', {
    error: error.message,
    stack: error.stack,
    path: req.path,
    method: req.method,
    user: req.user?.id
  });
  
  // Zod validation error
  if (error instanceof ZodError) {
    return res.status(400).json({
      error: 'Dados inválidos',
      details: error.errors.map(e => ({
        field: e.path.join('.'),
        message: e.message
      }))
    });
  }
  
  // Business logic error
  if (error instanceof BusinessError) {
    return res.status(error.statusCode).json({
      error: error.message
    });
  }
  
  // Database error
  if (error instanceof DatabaseError) {
    return res.status(500).json({
      error: 'Erro no banco de dados',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
  
  // Erro genérico
  return res.status(500).json({
    error: 'Erro interno do servidor',
    message: process.env.NODE_ENV === 'development' ? error.message : undefined
  });
}
```

---

### Rate Limiter Middleware
```typescript
// middleware/rateLimiter.ts
import rateLimit from 'express-rate-limit';

// Limite global
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // 100 requests por IP
  message: 'Muitas requisições. Tente novamente em 15 minutos.',
  standardHeaders: true,
  legacyHeaders: false
});

// Limite para endpoints de login (prevenir brute force)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 tentativas
  skipSuccessfulRequests: true, // Não conta se login foi bem sucedido
  message: 'Muitas tentativas de login. Tente novamente em 15 minutos.'
});

// Limite para upload de arquivos
export const uploadLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 10, // 10 uploads por minuto
  message: 'Muitos uploads. Aguarde um minuto.'
});
```

---

## Validação com Zod

### Schemas Reutilizáveis
```typescript
// utils/validators.ts
import { z } from 'zod';

// Tipos base
export const placaSchema = z.string()
  .regex(/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/, 'Placa inválida')
  .transform(placa => placa.toUpperCase().replace(/[^A-Z0-9]/g, ''));

export const uuidSchema = z.string().uuid('ID inválido');

export const valorMonetarioSchema = z.number()
  .positive('Valor deve ser positivo')
  .max(10000, 'Valor muito alto');

// Schemas de entidades
export const createAtendimentoSchema = z.object({
  placa: placaSchema,
  cliente_nome: z.string().min(2).optional(),
  servicos: z.array(uuidSchema).min(1, 'Selecione ao menos 1 serviço'),
  valor_total: valorMonetarioSchema,
  forma_pagamento: z.enum(['dinheiro', 'pix', 'debito', 'credito']),
  observacoes: z.string().max(500).optional(),
  foto_antes: z.string().url().optional(),
  foto_depois: z.string().url().optional()
});

export const createValeSchema = z.object({
  funcionario_id: uuidSchema,
  valor: valorMonetarioSchema,
  observacao: z.string().max(200).optional(),
  semana_inicio: z.string().date(),
  semana_fim: z.string().date()
});

export const marcarPresencaSchema = z.object({
  data: z.string().date(),
  presencas: z.array(z.object({
    funcionario_id: uuidSchema,
    presente: z.boolean(),
    observacao: z.string().max(200).optional()
  })).min(1)
});
```

---

## Upload de Arquivos

### Multer + Sharp
```typescript
// utils/upload.ts
import multer from 'multer';
import sharp from 'sharp';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
);

// Configurar multer para memória (não salva em disco)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB max
  },
  fileFilter: (req, file, cb) => {
    // Aceitar apenas imagens
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Apenas imagens são permitidas'));
    }
    cb(null, true);
  }
});

// Processar e fazer upload
export async function processarEUploadFoto(
  buffer: Buffer,
  filename: string
): Promise<string> {
  // Comprimir imagem
  const compressed = await sharp(buffer)
    .resize(1200, 1200, {
      fit: 'inside',
      withoutEnlargement: true
    })
    .jpeg({ quality: 80 })
    .toBuffer();
  
  // Upload para Supabase Storage
  const path = `atendimentos/${Date.now()}_${filename}`;
  
  const { data, error } = await supabase.storage
    .from('atendimentos-fotos')
    .upload(path, compressed, {
      contentType: 'image/jpeg',
      cacheControl: '3600' // 1 hora
    });
  
  if (error) throw error;
  
  // Retornar URL pública
  const { data: { publicUrl } } = supabase.storage
    .from('atendimentos-fotos')
    .getPublicUrl(path);
  
  return publicUrl;
}

// Middleware para upload
export const uploadFotoAntes = upload.single('foto_antes');
export const uploadFotoDepois = upload.single('foto_depois');
export const uploadFotos = upload.fields([
  { name: 'foto_antes', maxCount: 1 },
  { name: 'foto_depois', maxCount: 1 }
]);
```

---

## Logging

### Winston Logger
```typescript
// utils/logger.ts
import winston from 'winston';

const logger = winston.createLogger({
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
    // Console (desenvolvimento)
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    
    // Arquivo de erros
    new winston.transports.File({ 
      filename: 'error.log', 
      level: 'error' 
    }),
    
    // Arquivo geral
    new winston.transports.File({ 
      filename: 'combined.log' 
    })
  ]
});

// Se em produção, também logar para serviço externo (futuro)
if (process.env.NODE_ENV === 'production') {
  // logger.add(new winston.transports.Http({ host: 'logs.service.com' }));
}

export { logger };

// Uso:
// logger.info('Atendimento criado', { atendimento_id: 'uuid', valor: 150 });
// logger.error('Erro ao salvar', { error: error.message, stack: error.stack });
// logger.warn('Taxa alta de erros', { rate: 0.15 });
```

---

## Testing

### Unit Tests (Vitest)
```typescript
// tests/unit/services/atendimentoService.test.ts
import { describe, it, expect, vi } from 'vitest';
import { AtendimentoService } from '../../../src/services/atendimentoService';
import { BusinessError } from '../../../src/utils/errors';

describe('AtendimentoService', () => {
  it('deve criar atendimento com dados válidos', async () => {
    // Mock repositories
    const mockAtendimentoRepo = {
      create: vi.fn().mockResolvedValue({ id: 'uuid', valor_total: 150 })
    };
    
    const mockFuncionarioRepo = {
      findByUserId: vi.fn().mockResolvedValue({ id: 'func-uuid' })
    };
    
    const service = new AtendimentoService(
      mockAtendimentoRepo as any,
      mockFuncionarioRepo as any
    );
    
    // Executar
    const result = await service.create({
      placa: 'ABC1234',
      servicos: ['serv-uuid'],
      valor_total: 150,
      forma_pagamento: 'pix'
    }, 'user-uuid');
    
    // Verificar
    expect(result.id).toBe('uuid');
    expect(mockAtendimentoRepo.create).toHaveBeenCalledOnce();
  });
  
  it('deve lançar erro se valor for zero', async () => {
    const service = new AtendimentoService({} as any, {} as any);
    
    await expect(
      service.create({
        placa: 'ABC1234',
        servicos: ['uuid'],
        valor_total: 0,
        forma_pagamento: 'pix'
      }, 'user-uuid')
    ).rejects.toThrow(BusinessError);
  });
});
```

---

### Integration Tests
```typescript
// tests/integration/atendimentos.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../../src/index';
import { createTestUser, cleanupTestData } from '../helpers';

describe('POST /api/atendimentos', () => {
  let authToken: string;
  
  beforeAll(async () => {
    const user = await createTestUser('funcionario');
    authToken = user.token;
  });
  
  afterAll(async () => {
    await cleanupTestData();
  });
  
  it('deve criar atendimento com sucesso', async () => {
    const response = await request(app)
      .post('/api/atendimentos')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        placa: 'ABC1234',
        servicos: ['uuid-servico'],
        valor_total: 150,
        forma_pagamento: 'pix'
      });
    
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
    expect(response.body.valor_total).toBe(150);
  });
  
  it('deve retornar 401 sem token', async () => {
    const response = await request(app)
      .post('/api/atendimentos')
      .send({});
    
    expect(response.status).toBe(401);
  });
  
  it('deve retornar 400 com dados inválidos', async () => {
    const response = await request(app)
      .post('/api/atendimentos')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        placa: 'INVALIDO',
        valor_total: -50
      });
    
    expect(response.status).toBe(400);
    expect(response.body.error).toContain('inválido');
  });
});
```

---

## Deployment (Vercel)

### vercel.json
```json
{
  "version": 2,
  "builds": [
    {
      "src": "api/**/*.ts",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/api/$1"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  }
}
```

### Environment Variables (Vercel Dashboard)
```bash
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_KEY=eyJhbGc... # Cuidado! Não expor
JWT_SECRET=sua-chave-super-secreta
LOG_LEVEL=info
```

---

## Performance Tips

### 1. Connection Pooling
```typescript
// Supabase já faz pooling automático
// Mas podemos configurar:
const supabase = createClient(url, key, {
  db: {
    schema: 'public'
  },
  global: {
    headers: { 'x-my-custom-header': 'value' }
  }
});
```

### 2. Query Optimization
```typescript
// ❌ N+1 Problem
const atendimentos = await getAtendimentos();
for (const a of atendimentos) {
  a.funcionario = await getFuncionario(a.funcionario_id); // N queries!
}

// ✅ Join
const atendimentos = await supabase
  .from('atendimentos')
  .select('*, funcionario:funcionarios(nome)')
  .limit(10);
```

### 3. Caching (Futuro - Redis)
```typescript
import { Redis } from 'ioredis';
const redis = new Redis(process.env.REDIS_URL);

async function getServicos() {
  const cacheKey = 'servicos:ativos';
  
  // Tenta cache
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);
  
  // Se não tem, busca
  const servicos = await supabase
    .from('servicos')
    .select('*')
    .eq('ativo', true);
  
  // Cacheia por 1 hora
  await redis.setex(cacheKey, 3600, JSON.stringify(servicos));
  
  return servicos;
}
```

---