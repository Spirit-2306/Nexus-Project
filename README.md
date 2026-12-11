# NEXUS

**Enterprise IT Operations & Service Management Platform**

> One Platform. Complete IT Control.

NEXUS is a centralised IT operations management system that helps companies manage their internal IT department. It brings IT support, asset management, employee onboarding, SLA monitoring, AI-powered assistance, and operational analytics into one unified platform.

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** ≥ 18.0.0
- **npm** ≥ 9.0.0

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd nexus

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Generate Prisma client & push schema
npm run db:generate
npm run db:push

# Seed the database with demo data
npm run db:seed

# Start development servers
npm run dev:api   # Backend on http://localhost:3001
npm run dev:web   # Frontend on http://localhost:5173
```

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| IT Admin | admin@acme.com | nexus123 |
| IT Support | support@acme.com | nexus123 |
| Management | manager@acme.com | nexus123 |
| Employee | rahul@acme.com | nexus123 |
| Employee | neha@acme.com | nexus123 |

---

## 🏗️ Architecture

```
nexus/
├── apps/
│   ├── api/          # Express + TypeScript backend
│   └── web/          # React + TypeScript frontend
├── packages/
│   └── shared/       # Shared types & constants
└── package.json      # Workspace root
```

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React + TypeScript + Vite | User interface |
| Backend | Express + TypeScript | REST API |
| Database | SQLite (dev) / PostgreSQL (prod) | Data storage |
| ORM | Prisma | Type-safe database access |
| Styling | Tailwind CSS + shadcn/ui | Enterprise UI |
| Auth | JWT + bcrypt | Secure authentication |

---

## 📦 Modules

1. **Smart IT Helpdesk & Ticket Management** — Raise, assign, track, and resolve IT support tickets
2. **IT Asset Management** — Track company devices, assignments, warranty, and maintenance
3. **Employee Onboarding & Offboarding** — IT setup and teardown checklists for joining/leaving employees
4. **SLA & Escalation Management** — Configurable service level agreements with breach tracking
5. **AI-Powered IT Support Assistant** — Intelligent troubleshooting before ticket creation
6. **Management Analytics & Reporting** — Dashboards with KPIs, charts, and performance metrics

---

## 🔐 Security

- JWT authentication with refresh tokens
- Role-Based Access Control (RBAC) — Employee, IT Support, IT Admin, Management
- Multi-tenancy — data isolation between organisations
- Password hashing with bcrypt
- Input validation with Zod
- Audit logging for administrative actions
- Security headers with Helmet

---

## 👥 User Roles

| Role | Access Level |
|------|-------------|
| **Employee** | Create tickets, view own assets, use AI assistant |
| **IT Support** | Manage assigned tickets, update assets, record solutions |
| **IT Admin** | Full system access — users, tickets, assets, SLA, settings |
| **Management** | View analytics, monitor performance, review reports |

---

## 📄 License

This project is developed as an enterprise field project.
