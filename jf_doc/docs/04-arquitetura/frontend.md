---
sidebar_position: 3
last_update:
  date: 2026-01-06
  author: Jenifer
---

# Arquitetura Frontend (Painel Web)

Detalhamento completo do painel administrativo web.

---

## Estrutura do Projeto Frontend
```
frontend/
├── src/
│   ├── components/          # Componentes reutilizáveis
│   │   ├── ui/              # Componentes base (shadcn/ui)
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── modal.tsx
│   │   │   └── ...
│   │   ├── layout/          # Layout components
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   └── Layout.tsx
│   │   ├── forms/           # Componentes de formulário
│   │   │   ├── AtendimentoForm.tsx
│   │   │   ├── FuncionarioForm.tsx
│   │   │   └── ValeForm.tsx
│   │   └── shared/          # Componentes compartilhados
│   │       ├── DataTable.tsx
│   │       ├── LoadingSpinner.tsx
│   │       └── EmptyState.tsx
│   ├── pages/               # Páginas da aplicação
│   │   ├── Dashboard.tsx
│   │   ├── ControleSemanal.tsx
│   │   ├── Atendimentos.tsx
│   │   ├── Funcionarios.tsx
│   │   ├── Relatorios.tsx
│   │   └── Login.tsx
│   ├── hooks/               # Custom hooks
│   │   ├── useAuth.ts
│   │   ├── useAtendimentos.ts
│   │   ├── useFuncionarios.ts
│   │   └── usePresencas.ts
│   ├── services/            # API services
│   │   ├── api.ts           # Axios instance
│   │   ├── atendimentoService.ts
│   │   ├── funcionarioService.ts
│   │   └── authService.ts
│   ├── store/               # Estado global (Zustand)
│   │   ├── authStore.ts
│   │   ├── atendimentoStore.ts
│   │   └── uiStore.ts
│   ├── utils/               # Utilitários
│   │   ├── formatters.ts
│   │   ├── validators.ts
│   │   └── constants.ts
│   ├── types/               # TypeScript types
│   │   └── index.ts
│   ├── styles/              # Estilos globais
│   │   └── globals.css
│   ├── App.tsx              # Componente raiz
│   ├── main.tsx             # Entry point
│   └── routes.tsx           # Definição de rotas
├── public/
│   ├── logo.svg
│   └── favicon.ico
├── index.html
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── vite.config.ts
└── .env.example
```

---

## Stack e Dependências
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.1",
    "zustand": "^4.4.7",
    "axios": "^1.6.2",
    "@supabase/supabase-js": "^2.39.0",
    "react-hook-form": "^7.49.2",
    "@hookform/resolvers": "^3.3.3",
    "zod": "^3.22.4",
    "date-fns": "^3.0.6",
    "recharts": "^2.10.3",
    "lucide-react": "^0.302.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.2.0",
    "sonner": "^1.3.1",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-dropdown-menu": "^2.0.6",
    "@radix-ui/react-select": "^2.0.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.45",
    "@types/react-dom": "^18.2.18",
    "@vitejs/plugin-react": "^4.2.1",
    "typescript": "^5.3.3",
    "vite": "^5.0.8",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "eslint": "^8.56.0",
    "@typescript-eslint/eslint-plugin": "^6.15.0",
    "@typescript-eslint/parser": "^6.15.0"
  }
}
```

---

## Arquitetura de Componentes

### Component Hierarchy
```mermaid
graph TD
    App[App.tsx] --> Router[React Router]
    Router --> Layout[Layout Component]
    Layout --> Sidebar[Sidebar]
    Layout --> Header[Header]
    Layout --> Content[Page Content]
    
    Content --> Dashboard[Dashboard Page]
    Content --> Controle[Controle Semanal]
    Content --> Atend[Atendimentos Page]
    
    Controle --> PresencaModal[Marcar Presença Modal]
    Controle --> ValeModal[Registrar Vale Modal]
    Controle --> CalendarioSemanal[Calendário Component]
    
    Atend --> DataTable[Data Table Component]
    Atend --> AtendForm[Atendimento Form]
```

---

## Exemplo: Página Completa

### `pages/ControleSemanal.tsx`
```typescript
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CalendarioSemanal } from '@/components/shared/CalendarioSemanal';
import { MarcarPresencaModal } from '@/components/forms/MarcarPresencaModal';
import { RegistrarValeModal } from '@/components/forms/RegistrarValeModal';
import { usePresencas } from '@/hooks/usePresencas';
import { useFuncionarios } from '@/hooks/useFuncionarios';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { Loader2, UserCheck, Banknote } from 'lucide-react';
import { toast } from 'sonner';

export function ControleSemanal() {
  const [presencaModalOpen, setPresencaModalOpen] = useState(false);
  const [valeModalOpen, setValeModalOpen] = useState(false);
  const [selectedFuncionario, setSelectedFuncionario] = useState<string | null>(null);
  
  const { 
    presencasSemana, 
    loading: loadingPresencas,
    marcarPresencas 
  } = usePresencas();
  
  const { 
    funcionarios, 
    loading: loadingFuncionarios 
  } = useFuncionarios();
  
  const loading = loadingPresencas || loadingFuncionarios;
  
  // Calcular resumo da semana
  const resumo = calcularResumo(funcionarios, presencasSemana);
  
  const handleMarcarPresencas = async (data: PresencaData[]) => {
    try {
      await marcarPresencas(data);
      toast.success('Presenças marcadas com sucesso!');
      setPresencaModalOpen(false);
    } catch (error) {
      toast.error('Erro ao marcar presenças');
    }
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Controle Semanal</h1>
          <p className="text-muted-foreground">
            Semana: {formatDate(resumo.semana.inicio)} a {formatDate(resumo.semana.fim)}
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button 
            onClick={() => setPresencaModalOpen(true)}
            className="gap-2"
          >
            <UserCheck className="w-4 h-4" />
            Marcar Presença
          </Button>
          
          <Button 
            variant="outline"
            onClick={() => setValeModalOpen(true)}
            className="gap-2"
          >
            <Banknote className="w-4 h-4" />
            Registrar Vale
          </Button>
        </div>
      </div>
      
      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-sm text-muted-foreground">Total a Pagar</div>
          <div className="text-2xl font-bold text-green-600">
            {formatCurrency(resumo.totalAPagar)}
          </div>
        </Card>
        
        <Card className="p-4">
          <div className="text-sm text-muted-foreground">Funcionários Ativos</div>
          <div className="text-2xl font-bold">{resumo.totalFuncionarios}</div>
        </Card>
        
        <Card className="p-4">
          <div className="text-sm text-muted-foreground">Dias Trabalhados (Média)</div>
          <div className="text-2xl font-bold">{resumo.mediaDias}</div>
        </Card>
        
        <Card className="p-4">
          <div className="text-sm text-muted-foreground">Total em Vales</div>
          <div className="text-2xl font-bold text-orange-600">
            {formatCurrency(resumo.totalVales)}
          </div>
        </Card>
      </div>
      
      {/* Tabela de Funcionários */}
      <Card className="p-6">
        <CalendarioSemanal 
          funcionarios={funcionarios}
          presencas={presencasSemana}
          onMarcarPresenca={() => setPresencaModalOpen(true)}
          onRegistrarVale={(funcId) => {
            setSelectedFuncionario(funcId);
            setValeModalOpen(true);
          }}
        />
      </Card>
      
      {/* Modals */}
      <MarcarPresencaModal
        open={presencaModalOpen}
        onClose={() => setPresencaModalOpen(false)}
        funcionarios={funcionarios}
        onSubmit={handleMarcarPresencas}
      />
      
      <RegistrarValeModal
        open={valeModalOpen}
        onClose={() => {
          setValeModalOpen(false);
          setSelectedFuncionario(null);
        }}
        funcionarioId={selectedFuncionario}
        funcionarios={funcionarios}
      />
    </div>
  );
}
```

---

## Custom Hooks

### `hooks/usePresencas.ts`
```typescript
import { useState, useEffect } from 'react';
import { presencaService } from '@/services/presencaService';
import { Presenca, MarcarPresencaDto } from '@/types';
import { getSemanAtual } from '@/utils/dateUtils';

export function usePresencas() {
  const [presencasSemana, setPresencasSemana] = useState<Presenca[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  // Buscar presenças da semana atual
  useEffect(() => {
    async function fetchPresencas() {
      try {
        setLoading(true);
        const semana = getSemanAtual();
        const data = await presencaService.buscarPorSemana(
          semana.inicio,
          semana.fim
        );
        setPresencasSemana(data);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    }
    
    fetchPresencas();
  }, []);
  
  // Marcar presenças
  const marcarPresencas = async (dto: MarcarPresencaDto) => {
    try {
      setLoading(true);
      const novasPresencas = await presencaService.marcarBatch(dto);
      
      // Atualizar estado local
      setPresencasSemana(prev => [...prev, ...novasPresencas]);
      
      return novasPresencas;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };
  
  // Editar presença
  const editarPresenca = async (id: string, presente: boolean) => {
    try {
      const updated = await presencaService.editar(id, { presente });
      
      setPresencasSemana(prev =>
        prev.map(p => p.id === id ? updated : p)
      );
      
      return updated;
    } catch (err) {
      setError(err as Error);
      throw err;
    }
  };
  
  return {
    presencasSemana,
    loading,
    error,
    marcarPresencas,
    editarPresenca
  };
}
```

---

### `hooks/useAuth.ts`
```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '@/services/api';
import { User } from '@supabase/supabase-js';

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      loading: true,
      
      login: async (email: string, password: string) => {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });
        
        if (error) throw error;
        
        set({ user: data.user });
      },
      
      logout: async () => {
        await supabase.auth.signOut();
        set({ user: null });
      },
      
      checkAuth: async () => {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          set({ user, loading: false });
        } catch (error) {
          set({ user: null, loading: false });
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user })
    }
  )
);
```

---

## Services (API Client)

### `services/api.ts`
```typescript
import axios from 'axios';
import { supabase } from './supabase';

// Axios instance
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor (adiciona token)
api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession();
  
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  
  return config;
});

// Response interceptor (trata erros)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Erro de autenticação
    if (error.response?.status === 401) {
      // Redirecionar para login
      window.location.href = '/login';
    }
    
    // Erro de rede
    if (!error.response) {
      console.error('Erro de rede:', error);
    }
    
    return Promise.reject(error);
  }
);
```

---

### `services/atendimentoService.ts`
```typescript
import { api } from './api';
import { 
  Atendimento, 
  CreateAtendimentoDto, 
  UpdateAtendimentoDto 
} from '@/types';

export const atendimentoService = {
  // Listar
  async listar(params?: {
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: Atendimento[]; total: number }> {
    const response = await api.get('/atendimentos', { params });
    return response.data;
  },
  
  // Buscar por ID
  async buscarPorId(id: string): Promise<Atendimento> {
    const response = await api.get(`/atendimentos/${id}`);
    return response.data;
  },
  
  // Criar
  async criar(dto: CreateAtendimentoDto): Promise<Atendimento> {
    const response = await api.post('/atendimentos', dto);
    return response.data;
  },
  
  // Finalizar
  async finalizar(
    id: string, 
    dto: { foto_depois?: File; observacoes?: string }
  ): Promise<Atendimento> {
    const formData = new FormData();
    
    if (dto.foto_depois) {
      formData.append('foto_depois', dto.foto_depois);
    }
    
    if (dto.observacoes) {
      formData.append('observacoes', dto.observacoes);
    }
    
    const response = await api.patch(
      `/atendimentos/${id}/finalizar`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' }
      }
    );
    
    return response.data;
  },
  
  // Buscar por placa
  async buscarPorPlaca(placa: string): Promise<{
    cliente: any;
    atendimentos: Atendimento[];
    estatisticas: any;
  }> {
    const response = await api.get(`/clientes/buscar`, {
      params: { placa }
    });
    return response.data;
  }
};
```

---

## State Management (Zustand)

### `store/atendimentoStore.ts`
```typescript
import { create } from 'zustand';
import { Atendimento } from '@/types';
import { atendimentoService } from '@/services/atendimentoService';

interface AtendimentoState {
  atendimentos: Atendimento[];
  loading: boolean;
  error: Error | null;
  
  // Actions
  fetchAtendimentos: (params?: any) => Promise<void>;
  criarAtendimento: (dto: CreateAtendimentoDto) => Promise<Atendimento>;
  finalizarAtendimento: (id: string, dto: any) => Promise<Atendimento>;
  clearError: () => void;
}

export const useAtendimentoStore = create<AtendimentoState>((set, get) => ({
  atendimentos: [],
  loading: false,
  error: null,
  
  fetchAtendimentos: async (params) => {
    try {
      set({ loading: true, error: null });
      const { data } = await atendimentoService.listar(params);
      set({ atendimentos: data, loading: false });
    } catch (error) {
      set({ error: error as Error, loading: false });
    }
  },
  
  criarAtendimento: async (dto) => {
    try {
      set({ loading: true, error: null });
      const atendimento = await atendimentoService.criar(dto);
      
      // Adicionar ao estado
      set(state => ({
        atendimentos: [atendimento, ...state.atendimentos],
        loading: false
      }));
      
      return atendimento;
    } catch (error) {
      set({ error: error as Error, loading: false });
      throw error;
    }
  },
  
  finalizarAtendimento: async (id, dto) => {
    try {
      set({ loading: true, error: null });
      const updated = await atendimentoService.finalizar(id, dto);
      
      // Atualizar no estado
      set(state => ({
        atendimentos: state.atendimentos.map(a =>
          a.id === id ? updated : a
        ),
        loading: false
      }));
      
      return updated;
    } catch (error) {
      set({ error: error as Error, loading: false });
      throw error;
    }
  },
  
  clearError: () => set({ error: null })
}));
```

---

## Formulários com React Hook Form + Zod

### `components/forms/AtendimentoForm.tsx`
```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

// Schema de validação
const atendimentoSchema = z.object({
  placa: z.string()
    .regex(/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/, 'Placa inválida')
    .transform(p => p.toUpperCase()),
  cliente_nome: z.string().min(2, 'Nome muito curto').optional(),
  servicos: z.array(z.string().uuid()).min(1, 'Selecione ao menos 1 serviço'),
  valor_total: z.number().positive('Valor deve ser positivo'),
  forma_pagamento: z.enum(['dinheiro', 'pix', 'debito', 'credito']),
  observacoes: z.string().max(500).optional()
});

type AtendimentoFormData = z.infer<typeof atendimentoSchema>;

interface Props {
  onSubmit: (data: AtendimentoFormData) => Promise<void>;
  servicos: Servico[];
  loading?: boolean;
}

export function AtendimentoForm({ onSubmit, servicos, loading }: Props) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<AtendimentoFormData>({
    resolver: zodResolver(atendimentoSchema),
    defaultValues: {
      servicos: [],
      forma_pagamento: 'pix'
    }
  });
  
  // Watch seleção de serviços
  const servicosSelecionados = watch('servicos');
  
  // Calcular total automaticamente
  const total = servicosSelecionados.reduce((sum, id) => {
    const servico = servicos.find(s => s.id === id);
    return sum + (servico?.preco || 0);
  }, 0);
  
  // Atualizar valor_total quando mudar seleção
  useEffect(() => {
    setValue('valor_total', total);
  }, [total, setValue]);
  
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Placa */}
      <div>
        <label className="text-sm font-medium">Placa do Veículo</label>
        <Input
          {...register('placa')}
          placeholder="ABC-1234"
          className={errors.placa ? 'border-red-500' : ''}
        />
        {errors.placa && (
          <p className="text-sm text-red-500 mt-1">{errors.placa.message}</p>
        )}
      </div>
      
      {/* Nome do Cliente (opcional) */}
      <div>
        <label className="text-sm font-medium">Nome do Cliente (opcional)</label>
        <Input
          {...register('cliente_nome')}
          placeholder="João Silva"
        />
      </div>
      
      {/* Serviços */}
      <div>
        <label className="text-sm font-medium">Serviços</label>
        <div className="space-y-2 mt-2">
          {servicos.map(servico => (
            <div key={servico.id} className="flex items-center gap-2">
              <Checkbox
                id={servico.id}
                checked={servicosSelecionados.includes(servico.id)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setValue('servicos', [...servicosSelecionados, servico.id]);
                  } else {
                    setValue(
                      'servicos',
                      servicosSelecionados.filter(id => id !== servico.id)
                    );
                  }
                }}
              />
              <label htmlFor={servico.id} className="flex-1 cursor-pointer">
                {servico.nome}
              </label>
              <span className="text-muted-foreground">
                {formatCurrency(servico.preco)}
              </span>
            </div>
          ))}
        </div>
        {errors.servicos && (
          <p className="text-sm text-red-500 mt-1">{errors.servicos.message}</p>
        )}
      </div>
      
      {/* Total (calculado automaticamente) */}
      <div className="p-4 bg-muted rounded-lg">
        <div className="flex justify-between items-center">
          <span className="font-medium">Total:</span>
          <span className="text-2xl font-bold">
            {formatCurrency(total)}
          </span>
        </div>
      </div>
      
      {/* Forma de Pagamento */}
      <div>
        <label className="text-sm font-medium">Forma de Pagamento</label>
        <Select {...register('forma_pagamento')}>
          <option value="pix">PIX</option>
          <option value="dinheiro">Dinheiro</option>
          <option value="debito">Débito</option>
          <option value="credito">Crédito</option>
        </Select>
      </div>
      
      {/* Observações */}
      <div>
        <label className="text-sm font-medium">Observações (opcional)</label>
        <textarea
          {...register('observacoes')}
          className="w-full min-h-[100px] p-2 border rounded-md"
          placeholder="Alguma observação sobre o atendimento..."
        />
      </div>
      
      {/* Submit */}
      <Button 
        type="submit" 
        className="w-full"
        disabled={isSubmitting || loading}
      >
        {isSubmitting ? 'Salvando...' : 'Criar Atendimento'}
      </Button>
    </form>
  );
}
```

---

## UI Components (shadcn/ui)

### Exemplo: `components/ui/button.tsx`
```typescript
import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline'
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
```

---

## Roteamento

### `routes.tsx`
```typescript
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

// Lazy loading de páginas
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const ControleSemanal = lazy(() => import('@/pages/ControleSemanal'));
const Atendimentos = lazy(() => import('@/pages/Atendimentos'));
const Funcionarios = lazy(() => import('@/pages/Funcionarios'));
const Relatorios = lazy(() => import('@/pages/Relatorios'));
const Login = lazy(() => import('@/pages/Login'));

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />
      },
      {
        path: 'dashboard',
        element: <Dashboard />
      },
      {
        path: 'controle-semanal',
        element: <ControleSemanal />
      },
      {
        path: 'atendimentos',
        element: <Atendimentos />
      },
      {
        path: 'funcionarios',
        element: <Funcionarios />
      },
      {
        path: 'relatorios',
        element: <Relatorios />
      }
    ]
  },
  {
    path: '*',
    element: <Navigate to="/" replace />
  }
]);
```

---

## Utilities

### `utils/formatters.ts`
```typescript
// Formatação de moeda
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

// Formatação de data
export function formatDate(date: string | Date): string {
  return format(new Date(date), 'dd/MM/yyyy', { locale: ptBR });
}

export function formatDateTime(date: string | Date): string {
  return format(new Date(date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
}

// Formatação de placa
export function formatPlaca(placa: string): string {
  const clean = placa.replace(/[^A-Z0-9]/g, '');
  if (clean.length === 7) {
    return `${clean.slice(0, 3)}-${clean.slice(3)}`;
  }
  return placa;
}

// Formatação de telefone
export function formatTelefone(tel: string): string {
  const clean = tel.replace(/\D/g, '');
  if (clean.length === 11) {
    return `(${clean.slice(0, 2)}) ${clean.slice(2, 7)}-${clean.slice(7)}`;
  }
  return tel;
}
```

---

## Performance Optimization

### Code Splitting
```typescript
// Lazy loading de componentes pesados
const RelatorioPDF = lazy(() => import('@/components/RelatorioPDF'));

function RelatoriosPage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <RelatorioPDF />
    </Suspense>
  );
}
```

### Memoization
```typescript
import { memo, useMemo } from 'react';

// Memo em componentes que recebem props que mudam pouco
export const CalendarioSemanal = memo(function CalendarioSemanal({
  funcionarios,
  presencas
}) {
  // Cálculos pesados apenas quando deps mudarem
  const resumo = useMemo(() => {
    return calcularResumoComplexo(funcionarios, presencas);
  }, [funcionarios, presencas]);
  
  return (
    <div>{/* render */}</div>
  );
});
```

### Virtual Scrolling
```typescript
import { useVirtualizer } from '@tanstack/react-virtual';

function LongList({ items }) {
  const parentRef = useRef();
  
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 60, // altura estimada de cada item
    overscan: 5
  });
  
  return (
    <div ref={parentRef} style={ { height: '500px', overflow: 'auto' } }>
      <div style={ { height: `${virtualizer.getTotalSize()}px` } }>
        {virtualizer.getVirtualItems().map(virtualItem => (
          <div
            key={virtualItem.key}
            style={ {
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualItem.size}px`,
              transform: `translateY(${virtualItem.start}px)`
            }}
          >
            {items[virtualItem.index].nome}
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## Testing

### Component Tests (Vitest + React Testing Library)
```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { AtendimentoForm } from '@/components/forms/AtendimentoForm';

describe('AtendimentoForm', () => {
  const mockServicos = [
    { id: '1', nome: 'Lavagem', preco: 50 },
    { id: '2', nome: 'Polimento', preco: 120 }
  ];
  
  it('deve renderizar todos os campos', () => {
    render(
      <AtendimentoForm 
        onSubmit={vi.fn()} 
        servicos={mockServicos} 
      />
    );
    
    expect(screen.getByPlaceholderText('ABC-1234')).toBeInTheDocument();
    expect(screen.getByText('Lavagem')).toBeInTheDocument();
    expect(screen.getByText('Polimento')).toBeInTheDocument();
  });
  
  it('deve calcular total automaticamente', async () => {
    render(
      <AtendimentoForm 
        onSubmit={vi.fn()} 
        servicos={mockServicos} 
      />
    );
    
    // Selecionar serviços
    fireEvent.click(screen.getByLabelText('Lavagem'));
    fireEvent.click(screen.getByLabelText('Polimento'));
    
    // Verificar total
    await waitFor(() => {
      expect(screen.getByText('R$ 170,00')).toBeInTheDocument();
    });
  });
  
  it('deve validar placa inválida', async () => {
    const onSubmit = vi.fn();
    render(
      <AtendimentoForm 
        onSubmit={onSubmit} 
        servicos={mockServicos} 
      />
    );
    
    const input = screen.getByPlaceholderText('ABC-1234');
    fireEvent.change(input, { target: { value: 'INVALIDO' } });
    
    const button = screen.getByText('Criar Atendimento');
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(screen.getByText('Placa inválida')).toBeInTheDocument();
      expect(onSubmit).not.toHaveBeenCalled();
    });
  });
});
```

---

## Build & Deploy

### Vite Config
```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['@radix-ui/react-dialog', '@radix-ui/react-select'],
          'charts': ['recharts']
        }
      }
    }
  }
});
```

### Deploy (Vercel)
```json
// vercel.json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

---