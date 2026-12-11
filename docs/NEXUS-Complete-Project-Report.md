# NEXUS — Enterprise IT Operations, Service Management & Project Governance Platform

**Complete Technical & Product Project Report**

> **Tagline:** *One Platform. Complete IT Control.*  
> **Organization Seeded:** Acme Technologies Global Inc. (`acme-tech`)  
> **Version:** 1.0.0  
> **Report Date:** December 10, 2026  

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement & Product Vision](#2-problem-statement--product-vision)
3. [User Personas & Role-Based Access Control (RBAC)](#3-user-personas--role-based-access-control-rbac)
4. [System Architecture & Technology Stack](#4-system-architecture--technology-stack)
5. [Core Business Modules (7 Integrated Modules)](#5-core-business-modules-7-integrated-modules)
6. [Database Architecture & Data Model (25 Prisma Models)](#6-database-architecture--data-model-25-prisma-models)
7. [REST API Reference](#7-rest-api-reference)
8. [UI/UX Design System ("Nexus Midnight & Friendly Indigo")](#8-uiux-design-system-nexus-midnight--friendly-indigo)
9. [Enterprise Workforce Hierarchy & Seeded Dataset (~500 Members)](#9-enterprise-workforce-hierarchy--seeded-dataset-500-members)
10. [Security & Multi-Tenancy Architecture](#10-security--multi-tenancy-architecture)
11. [Build, Deployment & Verification Results](#11-build-deployment--verification-results)
12. [Future Roadmap & Commercial SaaS Strategy](#12-future-roadmap--commercial-saas-strategy)

---

## 1. Executive Summary

**NEXUS** is an enterprise-grade, full-stack **IT Operations, Service Management (ITSM), and Project Governance Platform** engineered as a TypeScript monorepo (`@nexus/shared`, `@nexus/api`, `@nexus/web`). Rather than treating IT ticketing, hardware inventory, employee onboarding, SLA compliance, AI troubleshooting, and project portfolio delivery as disconnected silos, NEXUS unifies all seven operational domains over a single relational database and multi-tenant REST API.

### Key Platform Highlights (Verified from Live Codebase & Database)
- **Unified Monorepo Architecture:** 3 npm workspaces (`apps/api`, `apps/web`, `packages/shared`) with end-to-end TypeScript type safety.
- **25 Relational Database Models:** Designed in Prisma ORM covering multi-tenancy, helpdesk ticketing, SLA tracking, hardware asset lifecycles, employee onboarding, AI conversations, knowledge articles, project charters, Kanban tasks, milestones, risk registers, and immutable audit logs.
- **Realistic Enterprise Scale Seeded:** Populated with **Acme Technologies Global Inc.**, featuring **473 employees** across **7 corporate departments** and **6 organizational hierarchy tiers**, **480 hardware assets** (`447` assigned, `33` in reserve inventory), **4 SLA policies**, **11 knowledge base articles**, and **3 active enterprise projects** with tasks, milestones, risks, and audit logs.
- **Four Distinct RBAC Personas:** Strict backend and frontend enforcement for `EMPLOYEE`, `IT_SUPPORT`, `IT_ADMIN`, and `MANAGEMENT`.
- **Modern Design Language:** Built with the **Nexus Midnight & Friendly Indigo** visual system (`#0F172A` Midnight Navy, `#4F46E5` Vibrant Indigo, `#F8FAFC` Cloud White, `#10B981` Emerald, `#F59E0B` Amber, `#EF4444` Rose Red).

---

## 2. Problem Statement & Product Vision

### The Enterprise Fragmentation Problem
In growing organizations (100–500+ employees), internal IT and project operations frequently break down due to fragmented tooling:
1. **Unstructured Support Channels:** Employees report Wi-Fi drops, hardware defects, and software access requests across phone calls, emails, and chat apps—causing lost complaints and forgotten follow-ups.
2. **Asset Blindness:** IT teams lack an accurate ledger of which employee holds which laptop, its serial number, warranty expiry, or condition upon return.
3. **Missed Service Level Agreements (SLAs):** Without automated deadline tracking, critical incidents sit unacknowledged until leadership escalates manually.
4. **Disconnected Onboarding/Offboarding:** HR and IT lack synchronized checklists, leaving new hires without laptops on Day 1 or departed employees with active access.
5. **Project Governance Blind Spots:** Management lacks consolidated visibility into project budgets, employee capacity over-allocation across concurrent projects, milestone slips, and active delivery risks.

### The NEXUS Solution
NEXUS resolves these issues through one connected operational workflow:
1. **HR/Admin initiates Onboarding** → automated 6-step IT provisioning checklist is generated.
2. **IT assigns Hardware Assets** → laptop (`AST-NNN`) is linked to the employee with full assignment history.
3. **Employee faces an issue** → consults the **AI Support Assistant** first for guided self-service troubleshooting.
4. **If unresolved** → one-click escalation creates a numbered ticket (`NEX-2026-NNN`) with full chat context and automatic **SLA deadlines**.
5. **IT Support resolves & documents** → status changes and comments write automatically to an immutable `TicketHistory` audit log.
6. **Projects & Delivery** → engineering and IT initiatives track tasks on a 4-stage Kanban board, monitor capacity (`%` allocation per employee), log risks, and record every budget/timeline edit in `ProjectAuditLog`.
7. **Management Analytics** → leadership monitors real-time KPIs, SLA compliance, asset utilization, and portfolio health from a single executive view.

---

## 3. User Personas & Role-Based Access Control (RBAC)

NEXUS enforces access permissions at both the API middleware layer (`authorize(...roles)` in `apps/api/src/middleware/rbac.ts`) and UI navigation layer (`apps/web/src/layouts/Sidebar.tsx`, `packages/shared/src/constants/index.ts`).

| Role | Seeded Demo Account | Primary Responsibilities | API & Module Permissions |
|---|---|---|---|
| **Employee** (`EMPLOYEE`) | `rahul@acme.com` / `nexus123`<br>*(Rahul Sharma / Verma)* | Self-service IT support, device visibility, AI troubleshooting, project task participation | • Tickets: `create`, `read:own`<br>• Assets: `read:own`<br>• Onboarding: `read:own`<br>• AI Assistant: `use` |
| **IT Support** (`IT_SUPPORT`) | `support@acme.com` / `nexus123`<br>*(Priya Sharma — Lead IT Operations)* | Incident resolution, ticket triage, hardware diagnostics, onboarding task execution | • Tickets: `create`, `read:assigned`, `update:assigned`, `comment`<br>• Assets: `read`, `update`<br>• Onboarding: `read`, `update:task`<br>• Resources & SLA: `read` |
| **IT Admin** (`IT_ADMIN`) | `admin@acme.com` / `nexus123`<br>*(Vikram Patel — VP of Engineering)* | Full platform governance, user & role provisioning, ticket assignment, asset issuance, SLA configuration | • Full CRUD across Tickets, Assets, Users, SLA Policies, Onboarding, Projects, and Knowledge Base (`admin: ['full']`) |
| **Management** (`MANAGEMENT`) | `manager@acme.com` / `nexus123`<br>*(Ananya Gupta — VP of Product)* | Executive oversight, portfolio health, budget tracking, team capacity, SLA compliance analytics | • Projects: `create`, `read`, `update`, `assign members`<br>• Analytics, Workforce Directory, Tickets, Assets, SLA: `read` |

---

## 4. System Architecture & Technology Stack

NEXUS follows a **Modular Monolith** architecture organized as an npm workspace monorepo, designed for clear separation of concerns while remaining straightforward to deploy and maintain.

```mermaid
flowchart TB
    subgraph Client ["Presentation Layer — apps/web (Port 5173)"]
        UI["React 18 + TypeScript + Vite 6"]
        State["Zustand Auth Store + Axios Interceptors"]
        Viz["Tailwind CSS + Lucide Icons + Recharts"]
    end

    subgraph Shared ["Shared Contract Layer — packages/shared"]
        Types["TypeScript DTOs & Domain Types"]
        Consts["RBAC Matrix, Theme Tokens & SLA Defaults"]
    end

    subgraph API ["API & Security Layer — apps/api (Port 3001)"]
        Express["Express 4 REST Router (/api/v1/*)"]
        Sec["Helmet + CORS + Rate Limiter + JWT Auth + RBAC + Zod"]
        Svc["11 Modular Domain Services"]
    end

    subgraph DB ["Data Persistence Layer"]
        Prisma["Prisma ORM 6.1"]
        SQLite["SQLite (dev.db) / PostgreSQL (Prod-Ready)"]
    end

    UI --> State --> Express
    UI -.-> Shared
    Express --> Sec --> Svc --> Prisma --> SQLite
    Svc -.-> Shared
```

### Technology Stack Summary

| Layer | Technologies Used | Purpose |
|---|---|---|
| **Frontend (`apps/web`)** | React 18.3, TypeScript 5.7, Vite 6.0, React Router 6.28 | Lazy-loaded Single Page Application (14 protected & 2 public routes) |
| **Styling & Components** | Tailwind CSS 3.4, `class-variance-authority`, `clsx`, `tailwind-merge`, Lucide React | Custom "Nexus Midnight & Friendly Indigo" enterprise UI system |
| **State, Forms & Charts** | Zustand 5.0, React Hook Form + Zod, Axios 1.7, Recharts 2.15, Framer Motion | Token-persisted auth, validated forms, interactive charts |
| **Backend (`apps/api`)** | Node.js ≥ 18, Express 4.21, TypeScript 5.7, `tsx` | Modular REST API with controller → service separation |
| **Security & Validation** | `jsonwebtoken` (15m access / 7d refresh), `bcryptjs`, `helmet`, `express-rate-limit`, `zod` | Authentication, RBAC, rate-limited auth endpoints, schema validation |
| **Database & ORM** | Prisma 6.1, SQLite (Dev) / PostgreSQL (Prod switchable) | Type-safe relational queries across 25 normalized models |

---

## 5. Core Business Modules (7 Integrated Modules)

### Module 1: Smart IT Helpdesk & Ticket Management
- **Auto-Numbering:** Generates sequential corporate ticket IDs in `NEX-YYYY-NNN` format (e.g., `NEX-2026-001`, `NEX-2026-002`).
- **Lifecycle Workflow:** `OPEN` → `ASSIGNED` → `IN_PROGRESS` → `WAITING` → `RESOLVED` → `CLOSED`.
- **Collaboration & Auditability:** Supports public employee-facing replies alongside **internal technician notes** (`isInternal: true`), plus an automatic `TicketHistory` ledger tracking every status, priority, and assignee change.
- **Role-Scoped Visibility:** Standard `EMPLOYEE` accounts view only their own requests; IT Support and Admin view and manage the organizational queue.

### Module 2: IT Asset Lifecycle Management
- **Inventory & Tagging:** Automatic `AST-NNN` asset tags storing brand, model, serial number, purchase date, purchase cost, warranty expiry, condition (`NEW`, `GOOD`, `FAIR`, `POOR`), status (`AVAILABLE`, `ASSIGNED`, `MAINTENANCE`, `RETIRED`), and campus location.
- **Chain-of-Custody History:** `AssetAssignment` records preserve both active allocations (`returnedAt: null`) and historical returns (`returnCondition`, notes, timestamps).
- **Seeded Fleet:** **480 hardware assets** including MacBook Pro 16" M3 Max, MacBook Pro 14" M3 Pro, Dell XPS 15 OLED, and Lenovo ThinkPad X1 Carbon Gen 11 (`447` assigned to staff, `33` in the Floor 3 Secure IT Vault reserve pool).

### Module 3: Employee Onboarding & Offboarding Automation
- **Automated Checklists:** Launching an `ONBOARDING` or `OFFBOARDING` process automatically creates a structured 6-task checklist:
  - *Onboarding:* IT profile & credentials, laptop & peripherals, email/calendar, VPN/software setup, authorized system access, security orientation.
  - *Offboarding:* Revoke access & MFA, return laptop/assets, archive mailbox & drives, hardware inspection, reassign tickets/admin rights, close audit trail.
- **Live Progress Tracking:** Dynamically calculates completion percentage (`completed / totalTasks * 100`) and updates process status as tasks transition.

### Module 4: SLA & Escalation Management
- **Configurable Policies:** Organization-level `SlaPolicy` rules mapped by priority (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`):

| Priority | Policy Name | First Response Target | Resolution Target |
|---|---|---|---|
| **CRITICAL** | Critical (P1) SLA | 15 minutes | 2 hours (120 min) |
| **HIGH** | High (P2) SLA | 30 minutes | 4 hours (240 min) |
| **MEDIUM** | Medium (P3) SLA | 2 hours (120 min) | 8 hours (480 min) |
| **LOW** | Low (P4) SLA | 4 hours (240 min) | 24 hours (1,440 min) |

- **Automated Deadline Stamping:** Every created ticket automatically computes `dueResponseAt` and `dueResolutionAt` from the active SLA policy, with `SlaBreach` tracking and escalation assignment (`escalatedToId`).

### Module 5: AI-Powered IT Support Assistant
- **Guided Pre-Ticket Triage:** Employees troubleshoot Wi-Fi/network drops, corporate email/Outlook issues, GlobalProtect/Cisco AnyConnect VPN login, and hardware requests through a persistent conversational interface (`AiConversation`, `AiMessage`).
- **Authorized Knowledge Base:** Backed by `KnowledgeArticle` records (11 published corporate IT guides covering 802.1X Wi-Fi, VPN, Hardware Refresh, Okta/Duo MFA, and Developer Workstations).
- **One-Click Escalation:** If self-service fails, `POST /api/v1/ai/conversations/:id/create-ticket` converts the conversation into an official `MEDIUM` priority ticket containing the user's issue and troubleshooting history, marking the chat `TICKET_CREATED`.

### Module 6: Project Portfolio, Kanban & Audit Governance
- **Portfolio Hub (`/portfolio`) & Charters (`/projects`):** Tracks project code (`PRJ-NEX-024`, etc.), client/department, project manager, start/target dates, budget vs. spent (`₹`), overall status (`ON_TRACK`, `AT_RISK`, `DELAYED`, `COMPLETED`, `ON_HOLD`), and progress `%`.
- **Seeded Active Initiatives:**
  1. `PRJ-NEX-024` — **Enterprise CRM Development** (`ON_TRACK`, `HIGH`, `68%` progress, Budget `₹6,00,000` / Spent `₹4,20,000`).
  2. `PRJ-NEX-025` — **Cloud Kubernetes Infrastructure Migration** (`AT_RISK`, `CRITICAL`, `52%` progress, Budget `₹12,00,000` / Spent `₹9,80,000`).
  3. `PRJ-NEX-026` — **Global Customer Support Mobile App** (`ON_TRACK`, `MEDIUM`, `25%` progress, Budget `₹8,50,000` / Spent `₹2,10,000`).
- **Task Board & Auto-Progress:** 4-stage Kanban (`TODO`, `IN_PROGRESS`, `IN_REVIEW`, `COMPLETED`) with hour tracking (`estimatedHours`, `actualHours`) that automatically recalculates project completion `%` on task updates.
- **Milestones & Risk Register:** Tracks deliverable sign-off dates (`PENDING`, `ACHIEVED`, `MISSED`) and project risks (`severity`, `probability`, `owner`, `mitigationStrategy`).
- **Resource Capacity Planning (`/resources`):** Aggregates active `ProjectMember` `allocationPercentage` across concurrent non-completed projects to spot overloaded staff (e.g., Rahul Verma allocated 50% CRM + 50% Cloud Migration = 100%).
- **Immutable Project Audit Log:** Records every charter change, budget revision, deadline adjustment, member assignment, task transition, and risk update under categorized audit entries (`TIMELINE`, `BUDGET`, `RESOURCE`, `TASK`, `RISK`, `GENERAL`).

### Module 7: Executive Analytics & Reporting
- **Live Operational Overview (`/analytics` & `/dashboard`):** Calculates ticket resolution status, pending vs. resolved counts, SLA compliance rate, asset utilization breakdown (`ASSIGNED`, `AVAILABLE`, `MAINTENANCE`, `RETIRED`), category/priority distributions, and per-technician resolution metrics.

---

## 6. Database Architecture & Data Model (25 Prisma Models)

Defined in `apps/api/prisma/schema.prisma`, all domain tables link back to `Organization` (`orgId`) for strict multi-tenant separation.

```mermaid
erDiagram
    Organization ||--o{ Department : has
    Organization ||--o{ User : employs
    Organization ||--o{ Ticket : tracks
    Organization ||--o{ Asset : owns
    Organization ||--o{ Project : manages
    Organization ||--o{ SlaPolicy : defines
    Department ||--o{ User : contains
    User ||--o{ Ticket : requests_or_resolves
    User ||--o{ AssetAssignment : holds
    Asset ||--o{ AssetAssignment : history
    Ticket ||--o{ TicketComment : has
    Ticket ||--o{ TicketHistory : logs
    Ticket ||--o{ SlaBreach : records
    SlaPolicy ||--o{ Ticket : governs
    OnboardingProcess ||--o{ OnboardingTask : contains
    AiConversation ||--o{ AiMessage : stores
    Project ||--o{ ProjectMember : allocates
    Project ||--o{ ProjectTask : executes
    Project ||--o{ ProjectMilestone : tracks
    Project ||--o{ ProjectRisk : monitors
    Project ||--o{ ProjectAuditLog : audits
```

### Complete Table Inventory (25 Models)
1. **Tenancy & Org Structure (3):** `Organization`, `Department`, `User`
2. **Helpdesk & Ticketing (4):** `TicketCategory`, `Ticket`, `TicketComment`, `TicketHistory`
3. **Asset Management (2):** `Asset`, `AssetAssignment`
4. **Onboarding & Offboarding (3):** `OnboardingProcess`, `OnboardingTask`, `OnboardingTemplate`
5. **SLA Governance (2):** `SlaPolicy`, `SlaBreach`
6. **AI Support & Knowledge (3):** `KnowledgeArticle`, `AiConversation`, `AiMessage`
7. **Project Portfolio & Audit (6):** `Project`, `ProjectMember`, `ProjectTask`, `ProjectMilestone`, `ProjectRisk`, `ProjectAuditLog`
8. **Platform Telemetry (2):** `Notification`, `AuditLog`

---

## 7. REST API Reference

Base URL: `http://localhost:3001/api/v1` (Health endpoint also available at `/health` and `/api/v1/health`). All routes except `/auth/register`, `/auth/login`, and `/auth/refresh` require `Authorization: Bearer <accessToken>`.

| Route Group | Base Path | Key Endpoints |
|---|---|---|
| **Auth** | `/auth` | `POST /register`, `POST /login`, `GET /me`, `POST /refresh` |
| **Tickets** | `/tickets` | `GET /`, `POST /`, `GET /stats`, `GET /:id`, `PATCH /:id`, `POST /:id/assign`, `GET\|POST /:id/comments`, `GET /:id/history` |
| **Assets** | `/assets` | `GET /`, `POST /` (Admin), `GET /:id`, `PATCH /:id` (Admin), `POST /:id/assign`, `POST /:id/return` |
| **Projects** | `/projects` | `GET /portfolio/stats`, `GET /workloads`, `GET\|POST /`, `GET\|PATCH /:id`, `POST\|PATCH /:id/tasks`, `POST\|PATCH /:id/risks`, `POST /:id/members` |
| **Users & Depts** | `/users`, `/departments` | `GET\|POST /users`, `GET\|PATCH /users/:id`, `GET\|POST /departments` |
| **Onboarding** | `/onboarding` | `GET\|POST /`, `GET /templates`, `GET /:id`, `PATCH /:id/tasks/:taskId` |
| **SLA** | `/sla` | `GET\|POST /policies`, `PATCH /policies/:id`, `GET /breaches` |
| **AI Assistant** | `/ai` | `POST /chat`, `GET /conversations`, `GET /conversations/:id`, `POST /conversations/:id/create-ticket` |
| **Analytics** | `/analytics` | `GET /overview`, `GET /tickets`, `GET /sla`, `GET /assets`, `GET /team` (Admin & Management only) |
| **System** | `/notifications`, `/categories` | `GET /notifications`, `PATCH /notifications/:id/read`, `POST /notifications/read-all`, `GET /categories` |

---

## 8. UI/UX Design System ("Nexus Midnight & Friendly Indigo")

Configured in `apps/web/tailwind.config.ts` and `packages/shared/src/constants/index.ts`, the UI balances dark enterprise navigation with bright, friendly indigo/emerald workspace surfaces:

| Design Token | Hex Value | Tailwind / CSS Token | Usage |
|---|---|---|---|
| **Midnight Navy** | `#0F172A` | `nexus-navy` | Sidebar shell, primary headings, high-contrast labels |
| **Vibrant Indigo** | `#4F46E5` | `nexus-blue` | Primary CTAs, active nav pills, links, brand accents |
| **Indigo Hover / Tint** | `#4338CA` / `#EEF2FF` | `nexus-blue-hover` / `nexus-blue-light` | Interactive states, subtle card gradient tints |
| **Cloud White** | `#F8FAFC` | `nexus-cloud` | Application workspace canvas |
| **Cool Slate** | `#64748B` | `nexus-slate` | Metadata, helper copy, muted icons |
| **Emerald Green** | `#10B981` | `nexus-success` | Resolved tickets, healthy milestones, active status |
| **Warm Amber** | `#F59E0B` | `nexus-warning` | Approaching SLA, lead badges, at-risk indicators |
| **Soft Rose Red** | `#EF4444` | `nexus-danger` | Critical incidents, SLA breaches, Admin role tags |

- **Typography:** `Inter` (body, medium labels, bold headings) + `JetBrains Mono` (ticket numbers `NEX-2026-001`, asset tags `AST-001`, emails, serial numbers).
- **Layout Geometry:** `250px` dark sidebar, `64px` topbar, `12px` card radius, `8px` button/input radius, subtle layered shadows.
- **Navigation Structure (`Sidebar.tsx`):** 4 clean groups — *Executive Overview*, *Project Operations*, *IT Service Desk*, and *Governance & Admin* across 14 lazy-loaded workspace routes.

---

## 9. Enterprise Workforce Hierarchy & Seeded Dataset (~500 Members)

The database seed (`apps/api/prisma/seed.ts`) constructs **Acme Technologies Global Inc.**, verified at **473 active corporate members** across **7 departments** and **6 organizational hierarchy tiers** (`L1 C-Suite` through `L6 Associates`).

### Department Distribution (Verified Live Database Counts)

| Department | Headcount | Share | Key Roles & Leadership |
|---|---:|---:|---|
| **Software Engineering & Tech** | 228 | 48.2% | VP Engineering (Vikram Patel), 3 Directors, 4 Principal Architects, 11 EMs, Senior/Mid/QA/Associate Engineers |
| **Customer Success & Global Support** | 74 | 15.6% | VP Customer Experience, Director CS, Principal Solutions Architects, CSMs, Support Reps |
| **Global Sales & Enterprise Accounts** | 50 | 10.6% | VP Global Sales, 2 Directors, Senior Account Execs, Solutions Engineers, SDRs |
| **Product Management & UX Design** | 45 | 9.5% | VP Product (Ananya Gupta), Director Strategy, Head of Design, PMs, UX Researchers, Designers |
| **IT Infrastructure & Cyber Security** | 36 | 7.6% | Director IT Ops, Lead IT Specialist (Priya Sharma), SecOps, SysAdmins, L1/L2 Service Desk |
| **People Operations & Human Resources** | 30 | 6.3% | VP People & Culture, Director Talent Acquisition, HRBPs, Recruiters, Onboarding Specialists |
| **Executive Office & Board** | 10 | 2.1% | CEO, CTO, COO, CFO, CISO, Chief of Staff, Strategic Ops Directors |
| **Total Workforce** | **473** | **100%** | **Roles:** 401 Employees • 35 Management • 33 IT Support • 4 IT Admin |

The **Employee Directory (`/users`)** (`UsersPage.tsx`) supports instant search by name/email/title, department & role dropdown filters, configurable pagination (`15`, `25`, `50` per page), hierarchy tier badges (`C-Suite / L1` to `Associate / L6`), and an **Add Employee** modal.

---

## 10. Security & Multi-Tenancy Architecture

1. **Tenant Data Isolation:** Every core entity (`User`, `Department`, `Ticket`, `Asset`, `OnboardingProcess`, `SlaPolicy`, `KnowledgeArticle`, `Project`, `Notification`, `AuditLog`) carries a non-null `orgId` foreign key, and every service method filters explicitly by `req.user.orgId` derived from the verified JWT—never trusting client-supplied tenant or user IDs.
2. **Authentication & Token Lifecycle:** Passwords hashed via `bcryptjs` (cost factor 10–12). Short-lived JWT access tokens (`15m`) paired with refresh tokens (`7d`) via `/api/v1/auth/refresh`.
3. **Middleware Protections:** `helmet()` HTTP security headers, `cors()`, `express-rate-limit` on `/api/v1/auth` (100 req / 15 min window), and Zod request schema validation (`validate.ts`).
4. **Immutable Audit Trails:** Administrative actions, ticket status transitions (`TicketHistory`), and project budget/timeline/risk updates (`ProjectAuditLog`) are recorded automatically.

---

## 11. Build, Deployment & Verification Results

All compilation, database seeding, and runtime checks were executed and verified directly on the workspace:

- **Workspace Build (`npm run build`):** Zero TypeScript or bundler errors across `@nexus/api` (`tsc`) and `@nexus/web` (`tsc -b && vite build`, 2,758 modules bundled cleanly).
- **Database Seeding (`npm run db:seed`):** Verified **473 users**, **7 departments**, **480 assets** (`447` assigned, `33` available), **4 SLA policies**, **11 knowledge articles**, and **3 seeded projects** in `apps/api/prisma/dev.db`.
- **Live Server Verification:**
  - Backend API (`http://localhost:3001/api/v1/health`) → **HTTP 200 OK**
  - Frontend Web UI (`http://localhost:5173/`) → **HTTP 200 OK**
  - JWT Login (`admin@acme.com`) & Workforce API (`/api/v1/users`) → **HTTP 200 OK**, returning full paginated employee + title + department hierarchy records.

---

## 12. Future Roadmap & Commercial SaaS Strategy

1. **PostgreSQL Production Cutover:** Update `provider = "postgresql"` in `apps/api/prisma/schema.prisma` and supply a managed RDS connection string.
2. **Containerized Cloud Deployment:** Package `apps/api` and `apps/web` into multi-stage Docker images deployed via AWS ECS/Fargate with HTTPS ingress.
3. **LLM + Vector RAG Upgrade:** Replace keyword rule matching in `ai.service.ts` with embedding-based pgvector retrieval over `KnowledgeArticle` records and an LLM provider API.
4. **Real-Time WebSockets & Alerts:** Push live SLA warning countdowns and ticket assignment notifications via Socket.IO/WebSockets.
5. **Commercial B2B SaaS Packaging:** Enable organization self-onboarding, subscription tiers (Starter / Business / Enterprise), SSO/SAML (Okta, Azure AD), and automated PDF/Excel audit report exports.
