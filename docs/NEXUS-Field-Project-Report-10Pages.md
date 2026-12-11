# NEXUS — Enterprise IT Operations, Service Management & Project Governance Platform
**10-Page Field Project Report (Simple Language Edition)**

> *Note: Bracketed fields like `[Student Name]`, `[College Name]`, and `[Visit Date]` are placeholders for your personal academic and field-visit details before printing/submission.*

---

## Page 1 — 1. Title Page

**A FIELD PROJECT REPORT ON**  
# NEXUS: Enterprise IT Operations, Service Management & Project Governance Platform

**Submitted in partial fulfillment of the requirements for the degree of**  
`[Degree / Course Name, e.g., B.Sc. IT / B.Tech CSE / MCA]`

**Submitted By:**  
- `[Student Name 1]` — `[Roll No. / Seat No.]`
- `[Student Name 2]` — `[Roll No. / Seat No.]`
- `[Student Name 3]` — `[Roll No. / Seat No.]`

**Under the Guidance of:**  
`[Project Guide Name & Designation]`

**Department of `[Department Name]`**  
`[College / University Name]`  
**Academic Year:** `2026–2027`

---

## Page 2 — 2. Certificate & 3. Declaration

### 2. Certificate
This is to certify that the Field Project entitled **"NEXUS — Enterprise IT Operations, Service Management & Project Governance Platform"** is a genuine work carried out by **`[Student Name(s)]`** (`[Roll No(s).]`) in partial fulfillment of the requirements for the **`[Degree / Semester]`** at **`[College / University Name]`** during the academic year `2026–2027`.

- **Project Guide:** _______________________ (`[Guide Name]`)
- **Head of Department:** _______________________ (`[HOD Name]`)
- **External Examiner:** _______________________
- **Date:** `[DD/MM/YYYY]` &nbsp;&nbsp;|&nbsp;&nbsp; **Place:** `[City]`

---

### 3. Declaration
We hereby declare that this Field Project report titled **"NEXUS — Enterprise IT Operations, Service Management & Project Governance Platform"** is our original work completed under the supervision of **`[Guide Name]`**. This work has not been submitted earlier to any other college or university for any degree or diploma. All software modules, database records, and test results described in this report reflect the actual system built and tested by our team.

- **Signature(s):** _______________________
- **Name(s):** `[Student Name(s)]`
- **Date:** `[DD/MM/YYYY]`

---

## Page 3 — 4. Acknowledgement & 5. Table of Contents

### 4. Acknowledgement
We sincerely thank our project guide, **`[Guide Name]`**, for continuous encouragement, clear guidance, and helpful reviews throughout this project. We are also thankful to **`[HOD Name]`**, Head of Department, and the Principal of **`[College Name]`** for giving us the opportunity and resources to complete this Field Project.

We thank **`[Organization / IT Mentor Name]`** for helping us understand real workplace IT problems during our field interaction. Finally, we thank our teammates, friends, and families for their constant support.

### 5. Table of Contents

| Sr. No. | Particulars | Page No. |
|---|---|---|
| 1 | Title Page | 1 |
| 2 | Certificate | 2 |
| 3 | Declaration | 2 |
| 4 | Acknowledgement | 3 |
| 5 | Table of Contents | 3 |
| 6 | Introduction | 4 |
| 7 | Organization Profile | 4 |
| 8 | Problem Statement | 4 |
| 9 | Objectives | 5 |
| 10 | Scope | 5 |
| 11 | Methodology | 5 |
| 12 | Field-Visit Details | 6 |
| 13 | Data Collection | 6 |
| 14 | Data Analysis | 6 |
| 15 | Proposed or Developed Solution | 7 |
| 16 | Tools and Technologies Used | 8 |
| 17 | Testing, Validation | 8 |
| 18 | User Feedback | 9 |
| 19 | Results and Findings | 9 |
| 20 | Recommendations | 9 |
| 21 | Learning Outcomes | 10 |
| 22 | Conclusion | 10 |
| 23 | References | 10 |
| 24 | Annexures | 10 |

---

## Page 4 — 6. Introduction, 7. Organization Profile & 8. Problem Statement

### 6. Introduction
In every growing company, employees use laptops, Wi-Fi, company email, and business software every day. When something breaks or a new employee joins, staff contact the IT department for help. At the same time, companies also run multiple software and internal projects with deadlines, budgets, and assigned teams.

**NEXUS** is a single web-based platform built to manage all IT support and project operations in one place. Instead of using messy emails, phone calls, and separate spreadsheets, employees, IT technicians, administrators, and managers log into NEXUS to handle tickets, company devices, employee onboarding, service deadlines (SLAs), AI self-help, and project tracking together.

### 7. Organization Profile
- **Partner / Study Organization:** `[Insert Real Visited Company Name, Location & Industry, if applicable]`
- **Demo / Seeded Reference Organization in NEXUS:** **Acme Technologies Global Inc.** (`acme-tech`), modeled as a mid-to-large IT & software enterprise with **473 employees** across **7 departments** (Software Engineering & Tech, Customer Success & Global Support, Global Sales, Product Management & UX Design, IT Infrastructure & Cyber Security, People Operations & HR, and Executive Office & Board).

### 8. Problem Statement
During workplace IT study, five major day-to-day problems are commonly seen:
1. **Lost Complaints:** Employees send IT problems over chat, calls, or email, so requests get forgotten.
2. **No Device Tracking:** Management does not clearly know which employee has which laptop, serial number, or warranty date.
3. **Late Fixes (Missed SLAs):** Urgent issues do not have automatic countdown timers or escalation alerts.
4. **Slow Joining & Leaving Process:** New hires wait for laptops and access, while leaving staff may still keep system access.
5. **No Single Project View:** Managers lack one clear screen showing project progress, budget spent, team workload, and risks.

---

## Page 5 — 9. Objectives, 10. Scope & 11. Methodology

### 9. Objectives
1. Build one centralized IT helpdesk where every problem gets a unique tracking ID (`NEX-YYYY-NNN`).
2. Keep a complete digital list of company laptops and devices (`AST-NNN`) with assignment history.
3. Automate employee joining (onboarding) and leaving (offboarding) IT checklists.
4. Apply clear response and fix-time targets (SLA policies) based on ticket urgency.
5. Provide a simple AI Support Assistant so employees can try quick fixes before raising a ticket.
6. Track company projects, Kanban tasks, team workload percentages, risks, and audit logs.
7. Separate data safely by user role (`Employee`, `IT Support`, `IT Admin`, `Management`) and company (`orgId`).

### 10. Scope
- **Included in This Version:** Web application (`React`), REST backend (`Express`), relational database (`25 tables` via Prisma), 4 role-based dashboards, 7 integrated modules, and a seeded 473-member company dataset with 480 hardware assets.
- **Not Included Yet (Future Scope):** Native mobile apps, automatic laptop hardware scanning agent (currently assets are entered manually or seeded), live external LLM API billing, and automated background SLA breach email jobs.

### 11. Methodology
We followed a **step-by-step Agile / Iterative method**:
1. **Requirement Study:** Listed all daily needs of employees, IT staff, admins, and managers.
2. **Database Design:** Planned 25 connected tables in Prisma so tickets, devices, users, and projects link cleanly.
3. **Backend API Development:** Built secure Express routes with JWT login and role checks (`rbac.ts`).
4. **Frontend UI Development:** Built clean, friendly Indigo & Slate screens in React with Tailwind CSS and Recharts.
5. **Testing & Seeding:** Loaded realistic 473-employee company data and tested all screens and APIs.

---

## Page 6 — 12. Field-Visit Details, 13. Data Collection & 14. Data Analysis

### 12. Field-Visit Details *(Fill with your actual visit details)*
- **Visited Organization / Office:** `[Company Name & Address]`
- **Date & Time of Visit:** `[DD/MM/YYYY, HH:MM]`
- **Person(s) Met:** `[IT Manager / Team Lead Name & Role]`
- **Purpose of Visit:** To observe how IT helpdesk requests, laptop inventory, new-hire setup, and project status tracking are handled in a real office environment.

### 13. Data Collection
Information was gathered using two simple methods:
- **Primary Data *(from field visit / interviews)*:** Discussions with `[IT Staff / Employees]` about common daily IT complaints (Wi-Fi drops, VPN login, software access, laptop tracking) and `[insert survey/interview count if conducted]`.
- **Secondary Data & Application Dataset:** Studied standard ITSM workflows and built a realistic virtual dataset inside `apps/api/prisma/seed.ts` containing **473 employees** (6 hierarchy levels from C-Suite L1 to Associates L6), **7 departments**, **480 hardware assets**, **4 SLA policies**, **11 knowledge articles**, and **3 sample projects**.

### 14. Data Analysis
Analyzing both workplace needs and the seeded company structure showed clear patterns:
- **Large Engineering Share:** Nearly half of the company (**228 of 473 members, 48.2%**) works in Software Engineering, while **36 IT staff** support the whole organization—proving why self-service AI triage and clear SLA priority rules are essential.
- **Asset Concentration:** **447 laptops** are actively assigned and **33** remain in reserve, meaning manual Excel tracking easily causes errors during employee joining or leaving.
- **Overlapping Project Work:** Developers often split time across projects (e.g., 50% on CRM + 50% on Cloud Migration = 100%), making capacity visibility vital so managers do not overload key staff.

---

## Page 7 — 15. Proposed or Developed Solution

### 15. Proposed / Developed Solution (NEXUS Platform)
We developed **NEXUS** as one unified web application with **4 user roles** and **7 connected modules**:

1. **Smart IT Helpdesk & Tickets:** Employees raise tickets (`NEX-2026-001`) with priority (`Critical`, `High`, `Medium`, `Low`). IT Support updates status (`Open → Assigned → In Progress → Resolved → Closed`), adds public or internal notes, and every change is saved in `TicketHistory`.
2. **IT Hardware Asset Management:** Tracks **480 devices** (`AST-001` to `AST-480`) including MacBook Pro, Dell XPS, and ThinkPad models, along with serial numbers, warranty dates, and past/current employee assignments.
3. **Onboarding & Offboarding Logistics:** Generates a 6-step IT setup checklist when a person joins and a 6-step return/access-removal checklist when someone leaves, showing live `%` progress.
4. **SLA & Escalation Policies:** Automatically sets response and resolution deadlines based on priority (`Critical`: 15 min response / 2 hr fix; `High`: 30 min / 4 hr; `Medium`: 2 hr / 8 hr; `Low`: 4 hr / 24 hr).
5. **AI Support Assistant:** Answers common Wi-Fi, VPN, email, and hardware questions using **11 Knowledge Base articles** and lets the user escalate the chat into an IT ticket with one click.
6. **Project Portfolio, Kanban & Audit:** Tracks company projects (`PRJ-NEX-024`, `PRJ-NEX-025`, `PRJ-NEX-026`), budgets, 4-stage Kanban tasks (auto-updating project `%`), team allocation `%`, project risks, and un-editable `ProjectAuditLog` entries.
7. **Executive Analytics & 473-Member Directory:** Shows live ticket/asset charts, department filters, and hierarchy badges (`L1 C-Suite` to `L6 Associate`).

---

## Page 8 — 16. Tools and Technologies Used & 17. Testing, Validation

### 16. Tools and Technologies Used

| Area | Tool / Technology | Simple Purpose |
|---|---|---|
| **Frontend UI** | React 18, TypeScript, Vite 6 | Fast, responsive user screens in the browser |
| **Styling & Charts** | Tailwind CSS, Lucide Icons, Recharts | Clean Indigo/Navy theme, icons, and live bar/pie charts |
| **State & Forms** | Zustand, Axios, React Hook Form, Zod | Keeps login session safe and checks form inputs |
| **Backend API** | Node.js, Express 4, TypeScript | Receives requests, checks permissions, runs business rules |
| **Security** | JWT (15m / 7d), bcryptjs, Helmet, Rate Limit | Encrypts passwords and protects every API route |
| **Database & ORM** | Prisma ORM 6.1, SQLite (Dev) / PostgreSQL (Prod) | Safely stores and connects all 25 tables |

### 17. Testing, Validation
All core parts of the built system were compiled and verified:
- **Code Build Test (`npm run build`):** Passed with **0 errors** across shared types, backend API (`tsc`), and frontend bundle (`vite build`, 2,758 modules).
- **Database Seeding (`npm run db:seed`):** Verified **473 users**, **7 departments**, **480 assets**, **4 SLA policies**, **11 KB articles**, and **3 projects** in SQLite (`dev.db`).
- **Live Server & API Checks:** Verified Backend API (`http://localhost:3001/api/v1/health` → **HTTP 200**) and Frontend (`http://localhost:5173/` → **HTTP 200**).
- **Login & Role Validation:** Tested login (`admin@acme.com`) returning valid JWT tokens and paginated workforce records (`473` total), confirming employees cannot access admin-only pages.

---

## Page 9 — 18. User Feedback, 19. Results and Findings & 20. Recommendations

### 18. User Feedback *(Template for your actual pilot/reviewer feedback)*
During project review/demonstration, collect feedback from `[Examiners / Pilot Users / IT Staff]`:
- **Ease of Use:** `[e.g., Role-based left menu and Indigo theme made navigation clear and uncluttered.]`
- **Most Useful Features:** `[e.g., One-click AI-to-Ticket escalation and Employee Directory hierarchy filters.]`
- **Suggested Improvements:** `[Insert real comments received during demonstration or company visit.]`

### 19. Results and Findings
- **Unified Operations Achieved:** Successfully combined 7 IT & project modules over **25 linked database tables**, eliminating the need for separate ticketing and asset spreadsheets.
- **Realistic Scale Proven:** Verified smooth search, department filtering, and pagination across **473 employees** and **480 devices**.
- **Clear Accountability:** Every ticket change (`TicketHistory`), asset handover (`AssetAssignment`), and project budget/status edit (`ProjectAuditLog`) leaves a permanent record.

### 20. Recommendations
1. Switch Prisma from SQLite to **PostgreSQL** and deploy with **Docker** on cloud hosting (AWS/Azure) for multi-user office production use.
2. Add an automated background timer (cron job) to create `SlaBreach` alerts automatically when a ticket passes its due time.
3. Upgrade the AI Assistant to connect with a live LLM + vector search over company PDF manuals.
4. Connect optional **GitHub, GitLab, and Figma webhooks** so developer and design updates appear inside NEXUS projects automatically.

---

## Page 10 — 21. Learning Outcomes, 22. Conclusion, 23. References & 24. Annexures

### 21. Learning Outcomes
- Built a full-stack **TypeScript Monorepo** connecting React frontend, Express API, and Prisma database cleanly.
- Learned practical **enterprise security**: bcrypt password hashing, JWT tokens, Role-Based Access Control (RBAC), and multi-tenant `orgId` separation.
- Understood real ITIL/ITSM concepts such as **SLA targets, asset custody tracking, onboarding checklists, and project risk/capacity audits**.

### 22. Conclusion
**NEXUS** successfully solves the everyday confusion of disconnected IT support, untracked company laptops, and scattered project spreadsheets. By putting Helpdesk, Assets, Onboarding, SLA Rules, AI Self-Help, Project Governance, and Analytics into one simple, secure platform, organizations of 100 to 500+ employees gain complete visibility and faster IT service delivery.

### 23. References
1. React Documentation — https://react.dev
2. Express.js & Node.js Documentation — https://expressjs.com
3. Prisma ORM Documentation — https://www.prisma.io/docs
4. Tailwind CSS & Recharts Documentation — https://tailwindcss.com | https://recharts.org
5. ITIL / ITSM Service Level & Asset Management Concepts (Internal Field Study Notes)

### 24. Annexures
**Annexure A — Demo Login Credentials (Password for all: `nexus123`)**
- IT Admin: `admin@acme.com` (Vikram Patel)
- IT Support: `support@acme.com` (Priya Sharma)
- Management: `manager@acme.com` (Ananya Gupta)
- Employee: `rahul@acme.com` (Rahul Verma)

**Annexure B — Live System Access & Key Routes**
- Web App: `http://localhost:5173` (`/dashboard`, `/portfolio`, `/projects`, `/resources`, `/tickets`, `/assets`, `/onboarding`, `/ai-assistant`, `/sla`, `/analytics`, `/users`, `/settings`)
- REST API Base: `http://localhost:3001/api/v1` (`/auth`, `/tickets`, `/assets`, `/projects`, `/users`, `/departments`, `/onboarding`, `/sla`, `/ai`, `/analytics`)
