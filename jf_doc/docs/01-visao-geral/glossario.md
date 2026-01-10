---
sidebar_position: 4
last_update:
  date: 2026-01-06
  author: Jenifer
---

# Glossário

Termos e conceitos utilizados no projeto.

---

## A

**Administrador (Admin)**  
Usuário com permissões totais no sistema (Jenifer e Filipe - proprietários do lava-rápido). Acessa painel web.

**API (Application Programming Interface)**  
Interface de comunicação entre frontend e backend. Nosso sistema usa REST API.

**Atendimento**  
Registro de um serviço prestado a um cliente/veículo. Inclui: serviços, valor, fotos, data/hora.

**Auditoria (Audit Log)**  
Registro de ações sensíveis para compliance LGPD (ex: exclusões, alterações de valores).

---

## B

**Banco de Dados**  
PostgreSQL hospedado no Supabase. Armazena todos os dados do sistema.

**Backup**  
Cópia de segurança dos dados. Feito automaticamente pelo Supabase (diário).

**Bruto (Total Bruto)**  
Valor calculado: dias_trabalhados × valor_diária. Antes de descontar vales.

---

## C

**Cardápio**  
Lista de serviços oferecidos pelo lava-rápido com seus respectivos preços.

**Cliente**  
Proprietário do veículo. Identificado principalmente pela **placa**.

**Compliance LGPD**  
Conformidade com a Lei Geral de Proteção de Dados (Brasil).

**CRUD**  
Create, Read, Update, Delete - operações básicas de banco de dados.

---

## D

**Dashboard**  
Painel principal com métricas e gráficos (faturamento, carros atendidos, etc).

**Diária**  
Valor pago por dia trabalhado a um funcionário. Ex: R$ 100/dia.

**Deploy**  
Processo de colocar o sistema no ar (produção).

---

## E

**Estética Automotiva**  
Serviços avançados: polimento, cristalização, higienização interna, etc.

**Estacionamento**  
Serviço adicional oferecido pelo JF (guardar veículos).

---

## F

**Fechamento Semanal**  
Processo de calcular e registrar folha de pagamento da semana (seg-dom).

**Folha de Pagamento**  
Documento com quanto cada funcionário deve receber. Calculado semanalmente.

**Funcionário**  
Pessoa que trabalha no lava-rápido. Registra atendimentos via app mobile.

---

## H

**Histórico de Cliente**  
Todos os atendimentos anteriores de um veículo (busca por placa).

---

## J

**JWT (JSON Web Token)**  
Token de autenticação usado para manter usuário logado.

---

## L

**LGPD**  
Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018).

**Líquido (Valor Líquido)**  
Valor que o funcionário realmente recebe: Bruto - Vales.

**Lavagem**  
Serviços básicos de limpeza externa e interna do veículo.

---

## M

**Migration**  
Script SQL que cria ou altera estrutura do banco de dados.

**MVP (Minimum Viable Product)**  
Produto Mínimo Viável - versão inicial com funcionalidades essenciais.

**Multi-tenancy**  
Arquitetura que permite múltiplos clientes (lava-rápidos) no mesmo sistema.

---

## N

**NoSQL**  
Tipo de banco de dados não relacional (ex: MongoDB). Não estamos usando.

---

## O

**Observação**  
Campo de texto livre para notas adicionais (atendimentos, vales, presenças).

---

## P

**Painel Web**  
Interface administrativa acessada por computador/notebook (React).

**Placa**  
Identificador único de veículo. Formato: ABC-1234 ou ABC1D234.

**Presença**  
Registro de que um funcionário trabalhou em determinado dia.

---

## Q

**Query**  
Consulta ao banco de dados (SQL).

---

## R

**Relatório**  
Documento gerado com dados filtrados (ex: faturamento mensal).

**REST API**  
Arquitetura de API baseada em HTTP (GET, POST, PUT, DELETE).

**RLS (Row Level Security)**  
Segurança a nível de linha no PostgreSQL. Controla quem vê o quê.

**Roadmap**  
Planejamento de features futuras do sistema.

---

## S

**SaaS (Software as a Service)**  
Modelo de negócio: sistema na nuvem vendido por assinatura.

**Seed**  
Dados iniciais inseridos no banco (ex: serviços padrão).

**Semana Fiscal**  
Segunda a domingo. Usada para cálculo de folha.

**Serverless**  
Arquitetura onde backend roda em funções na nuvem (Vercel, Supabase).

**SQL (Structured Query Language)**  
Linguagem para consultar bancos de dados relacionais.

**Status do Atendimento**  
Estado atual: aguardando, em andamento, concluído, cancelado.

**Supabase**  
Plataforma que fornece: banco PostgreSQL, autenticação, storage.

---

## T

**Ticket Médio**  
Valor médio por atendimento: Faturamento Total / Quantidade de Atendimentos.

---

## U

**Uptime**  
Tempo que o sistema fica no ar sem cair. Meta: 99%.

**UUID (Universally Unique Identifier)**  
Identificador único usado como chave primária no banco.

---

## V

**Vale (Adiantamento)**  
Dinheiro dado ao funcionário antes do pagamento semanal. Descontado depois.

**Vercel**  
Plataforma de deploy para frontend e serverless functions.

**Versionamento**  
Controle de versões do código (Git) e da documentação (Docusaurus).

---

## W

**White-label**  
Produto genérico que pode ser personalizado com marca do cliente.

**Wireframe**  
Esboço visual de telas (baixa/média fidelidade).

---

## Siglas Técnicas

| Sigla | Significado |
|-------|-------------|
| **API** | Application Programming Interface |
| **CI/CD** | Continuous Integration / Continuous Deployment |
| **CRUD** | Create, Read, Update, Delete |
| **ER** | Entidade-Relacionamento |
| **HTTP** | HyperText Transfer Protocol |
| **HTTPS** | HTTP Secure |
| **JSON** | JavaScript Object Notation |
| **JWT** | JSON Web Token |
| **LGPD** | Lei Geral de Proteção de Dados |
| **MVP** | Minimum Viable Product |
| **REST** | Representational State Transfer |
| **RLS** | Row Level Security |
| **SaaS** | Software as a Service |
| **SQL** | Structured Query Language |
| **UUID** | Universally Unique Identifier |

---

:::tip Adicionando Termos
Encontrou um termo não documentado? Abra uma issue no GitHub!
:::

---