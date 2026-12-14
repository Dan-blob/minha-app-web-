# Minha App — Despesas Partilhadas

Sistema web full-stack para registar despesas e controlar quanto cada pessoa deve de cada uma.

## Tema e entidades

| Entidade | Tabela | Descrição |
|---|---|---|
| Utilizador | `users` | Conta com username, email e password (guardada com hash bcrypt). |
| Despesa (principal) | `expenses` | Descrição, valor e data. Cada despesa pertence a um utilizador. |
| Partilha (relacionada, 1:N) | `expense_shares` | Quanto cada pessoa deve de uma despesa e se já pagou. |

Relações: `users 1 — N expenses 1 — N expense_shares` (chaves estrangeiras com `ON DELETE CASCADE`).

## Tecnologias

- **Backend:** Node.js, Express, MySQL (`mysql2`), `bcryptjs`, `jsonwebtoken`, `dotenv`.
- **Frontend:** React 19, Vite, TypeScript, `react-router-dom`.

Escolhi a stack Express + MySQL + React para seguir a mesma arquitetura das aulas (Partes 1 a 3): API REST por ficheiros de rotas, pool de ligações, JWT com middleware, `AuthContext`, rotas privadas e um helper `apiFetch`.

## Estrutura

```
backend/
  server.js            arranque do Express e registo das rotas
  db.js                pool de ligações MySQL
  middleware/auth.js   validação do token JWT
  routes/auth.js       registo e login
  routes/expenses.js   CRUD de despesas + partilhas
  sql/schema.sql       criação da BD, tabelas e dados de exemplo
  .env.example
frontend/
  src/lib/api.ts              helper apiFetch (anexa o token, trata 401)
  src/context/AuthContext.tsx sessão em localStorage
  src/components/PrivateRoute.tsx
  src/pages/                  Welcome, Signup, Login, Dashboard, MyExpenses, CreateExpense, ExpenseDetails
  src/services/expenses.ts    chamadas à API
```

## Instalação e execução

Requisitos: Node.js 18+ e MySQL 8 (ou MariaDB).

### 1. Base de dados

```bash
mysql -u root -p < backend/sql/schema.sql
```

Cria a base `minha_app`, as 3 tabelas e dados de exemplo (apaga e recria as tabelas se já existirem).

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env     # no Windows: copy .env.example .env
```

Edita o `.env` com o teu utilizador/password do MySQL e define um `JWT_SECRET`. Depois:

```bash
npm start                # API em http://localhost:3001
```

### 3. Frontend

Noutro terminal:

```bash
cd frontend
npm install
npm run dev              # abre http://localhost:5173
```

O Vite reencaminha os pedidos `/api` para o backend (ver `vite.config.ts`), por isso o backend tem de estar a correr.

## Utilizador de teste

- **Email:** `test@test.com`
- **Password:** `test1234`

Também podes criar uma conta nova no ecrã de Signup.

## Rotas da API (resumo)

| Método | Caminho | Autenticação |
|---|---|---|
| GET | `/api/ping` | não |
| POST | `/api/auth/register` | não |
| POST | `/api/auth/login` | não |
| GET / POST | `/api/expenses` | sim |
| GET / PUT / DELETE | `/api/expenses/:id` | sim |
| GET / POST | `/api/expenses/:id/shares` | sim |
| PATCH | `/api/expenses/:id/shares/:shareId` | sim |

Cada utilizador só vê e altera as suas próprias despesas.

## Notas

- A interface está em inglês (herdada do design original).
- Se o servidor responder 401 (token expirado), o frontend termina a sessão e volta ao login.
