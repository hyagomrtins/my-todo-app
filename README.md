# 🚀 Todo Premium — Full-Stack Task Manager

> Aplicação completa de gerenciamento de tarefas com design premium, autenticação JWT, e API RESTful.

![Node.js](https://img.shields.io/badge/Node.js-20-green?logo=node.js)
![React](https://img.shields.io/badge/React-18-blue?logo=react)
![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker)

---

## 📋 Funcionalidades

### Backend (API RESTful)
- ✅ **Autenticação JWT** — Registro, login, verificação de email (placeholder)
- ✅ **CRUD de Tarefas** — Criar, ler, atualizar, deletar com filtros avançados
- ✅ **Categorias e Tags** — Organização flexível com cores customizáveis
- ✅ **Prioridades** — Baixa, Média, Alta com badges visuais
- ✅ **Paginação e Busca** — Listagem eficiente com query params
- ✅ **Dashboard Stats** — Métricas em tempo real (total, concluídas, atrasadas)
- ✅ **Rate Limiting** — 100 req/min por IP
- ✅ **Audit Log** — Registro de todas as ações (criar, editar, deletar)
- ✅ **Segurança** — Helmet, CORS, bcrypt, validação com Zod

### Frontend (React + Vite)
- ✅ **Design Premium** — Glassmorphism, gradientes, modo escuro
- ✅ **Tipografia Inter** — Google Fonts com escala tipográfica
- ✅ **Dashboard Interativo** — Cards de métricas com animações
- ✅ **Gerenciamento de Tarefas** — Lista, filtros, busca, paginação
- ✅ **Formulário Modal** — Criar/editar tarefas com validação
- ✅ **Tags e Categorias** — Chips coloridos, multi-seleção
- ✅ **Responsivo** — Layout adaptável a qualquer tela
- ✅ **Micro-animações** — Hover effects, transições suaves
- ✅ **Zustand** — Gerenciamento de estado leve e reativo

---

## 🛠️ Tech Stack

| Camada     | Tecnologia                              |
|------------|----------------------------------------|
| Frontend   | React 18, Vite 5, Zustand, Axios       |
| Backend    | Express.js, Node.js 20                 |
| Database   | SQLite (better-sqlite3)                |
| Auth       | JWT (jsonwebtoken), bcryptjs           |
| Validation | Zod                                    |
| Styling    | Vanilla CSS (Glassmorphism, Dark Mode) |
| CI/CD      | GitHub Actions                         |
| Deploy     | Docker + Docker Compose                |

---

## 🚀 Quick Start

### Pré-requisitos
- [Node.js 20+](https://nodejs.org/)
- [npm 9+](https://www.npmjs.com/)

### 1. Clonar o repositório
```bash
git clone <url-do-repositorio>
cd todo-premium
```

### 2. Backend
```bash
cd todo-backend
cp .env.example .env          # Configurar variáveis de ambiente
npm install                   # Instalar dependências
npm run dev                   # Iniciar em modo desenvolvimento (porta 5000)
```

### 3. Frontend
```bash
cd todo-frontend
npm install                   # Instalar dependências
npm run dev                   # Iniciar em modo desenvolvimento (porta 5173)
```

### 4. Acessar
Abra o navegador em **http://localhost:5173**

---

## 🐳 Docker

### Desenvolvimento com Docker Compose
```bash
docker compose up --build
```

Isso inicia:
- **Backend** em `http://localhost:5000`
- **Frontend** em `http://localhost:80`

### Produção
```bash
docker compose -f docker-compose.yml up -d
```

---

## 📡 API Endpoints

### Autenticação
| Método | Endpoint              | Descrição                    |
|--------|-----------------------|------------------------------|
| POST   | `/api/auth/register`  | Registrar novo usuário       |
| POST   | `/api/auth/login`     | Login (retorna JWT)          |
| GET    | `/api/auth/me`        | Dados do usuário autenticado |

### Tarefas
| Método | Endpoint              | Descrição                               |
|--------|-----------------------|-----------------------------------------|
| GET    | `/api/tasks`          | Listar tarefas (com filtros/paginação)  |
| GET    | `/api/tasks/stats`    | Estatísticas do dashboard               |
| GET    | `/api/tasks/:id`      | Detalhes de uma tarefa                  |
| POST   | `/api/tasks`          | Criar nova tarefa                       |
| PUT    | `/api/tasks/:id`      | Atualizar tarefa                        |
| DELETE | `/api/tasks/:id`      | Deletar tarefa                          |

### Categorias
| Método | Endpoint                 | Descrição              |
|--------|--------------------------|------------------------|
| GET    | `/api/categories`        | Listar categorias      |
| POST   | `/api/categories`        | Criar categoria        |
| PUT    | `/api/categories/:id`    | Atualizar categoria    |
| DELETE | `/api/categories/:id`    | Deletar categoria      |

### Tags
| Método | Endpoint          | Descrição        |
|--------|-------------------|------------------|
| GET    | `/api/tags`       | Listar tags      |
| POST   | `/api/tags`       | Criar tag        |
| PUT    | `/api/tags/:id`   | Atualizar tag    |
| DELETE | `/api/tags/:id`   | Deletar tag      |

### Query Params (GET /api/tasks)
| Param      | Tipo    | Descrição                                    |
|------------|---------|----------------------------------------------|
| `status`   | string  | `pending`, `in_progress`, `completed`        |
| `priority` | string  | `low`, `medium`, `high`                      |
| `categoryId` | string | Filtrar por categoria                      |
| `tag`      | string  | Filtrar por nome de tag                      |
| `search`   | string  | Buscar no título (LIKE)                      |
| `page`     | number  | Página (default: 1)                          |
| `limit`    | number  | Itens por página (default: 20)               |
| `sort`     | string  | `dueDate`, `createdAt`, `priority`           |
| `order`    | string  | `asc`, `desc`                                |

---

## 🧪 Testes

### Backend
```bash
cd todo-backend
npm test
```

### Frontend
```bash
cd todo-frontend
npm test
```

---

## 📁 Estrutura do Projeto

```
todo-premium/
├── todo-backend/
│   ├── src/
│   │   ├── server.js           # Express app + middleware
│   │   ├── db.js               # SQLite init + migrations
│   │   ├── routes/
│   │   │   ├── auth.js         # Autenticação (register, login, me)
│   │   │   ├── tasks.js        # CRUD tarefas + stats
│   │   │   ├── categories.js   # CRUD categorias
│   │   │   └── tags.js         # CRUD tags
│   │   └── middleware/
│   │       ├── auth.js         # JWT verification
│   │       ├── validate.js     # Zod validation
│   │       └── audit.js        # Audit logging
│   ├── data/                   # SQLite database (auto-created)
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
│
├── todo-frontend/
│   ├── src/
│   │   ├── main.jsx            # React entry point
│   │   ├── App.jsx             # Router + Layout
│   │   ├── services/
│   │   │   └── api.js          # Axios wrapper
│   │   ├── store/
│   │   │   ├── useAuthStore.js # Auth state (Zustand)
│   │   │   └── useTaskStore.js # Task state (Zustand)
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── TaskFormModal.jsx
│   │   │   ├── TagChip.jsx
│   │   │   ├── PriorityBadge.jsx
│   │   │   ├── StatusToggle.jsx
│   │   │   └── Toast.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Tasks.jsx
│   │   │   ├── Categories.jsx
│   │   │   └── Tags.jsx
│   │   └── styles/
│   │       └── index.css       # Premium CSS (Glassmorphism)
│   ├── index.html
│   ├── vite.config.js
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml
├── .github/workflows/ci.yml
└── README.md
```

---

## 🔒 Variáveis de Ambiente

Copie `.env.example` para `.env` e configure:

```env
JWT_SECRET=sua-chave-secreta-aqui    # Troque por uma chave forte
PORT=5000                             # Porta do backend
NODE_ENV=development                  # development | production
```

---

## 📄 Licença

MIT © 2026

---

Feito com ❤️ usando React, Express e SQLite.
