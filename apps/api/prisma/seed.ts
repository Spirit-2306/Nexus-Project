import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// First names pool
const firstNames = [
  'Aarav', 'Aditi', 'Advait', 'Aishwarya', 'Akash', 'Amit', 'Amrita', 'Ananya', 'Anil', 'Aniruddh',
  'Anjali', 'Ankush', 'Anushka', 'Arjun', 'Arun', 'Arya', 'Ashwin', 'Avani', 'Ayush', 'Bhavna',
  'Chetan', 'Deepa', 'Deepak', 'Dev', 'Dhruv', 'Divya', 'Gaurav', 'Gayatri', 'Geeta', 'Harsh',
  'Ishaan', 'Isha', 'Jatin', 'Jyoti', 'Kabir', 'Karan', 'Kavita', 'Kiran', 'Kunal', 'Lakshmi',
  'Madhav', 'Manish', 'Meera', 'Mohan', 'Mukesh', 'Naveen', 'Neha', 'Nikhil', 'Nisha', 'Nitish',
  'Pallavi', 'Pooja', 'Pradeep', 'Pranav', 'Prateek', 'Priya', 'Rahul', 'Rajesh', 'Rakesh', 'Rashi',
  'Rhea', 'Rishi', 'Rohan', 'Rohit', 'Roshni', 'Sachin', 'Sameer', 'Sandhya', 'Sanjay', 'Santosh',
  'Sanya', 'Saurabh', 'Shalini', 'Shashank', 'Shikha', 'Shivam', 'Shruti', 'Siddharth', 'Simran', 'Sneha',
  'Soham', 'Sonali', 'Sourav', 'Srikant', 'Suman', 'Sunil', 'Sunita', 'Suraj', 'Suresh', 'Swati',
  'Tanvi', 'Tarun', 'Tejas', 'Uday', 'Urvashi', 'Utkarsh', 'Vaibhav', 'Varun', 'Vidya', 'Vikram',
  'Vimal', 'Vinay', 'Vineet', 'Vipul', 'Vishal', 'Vivek', 'Yash', 'Zara', 'Alexander', 'Benjamin',
  'Catherine', 'Daniel', 'Elena', 'Felix', 'Grace', 'Henry', 'Isla', 'James', 'Lucas', 'Marcus',
  'Maya', 'Nathan', 'Olivia', 'Patrick', 'Rachel', 'Samuel', 'Sophia', 'Thomas', 'Victoria', 'William',
];

// Last names pool
const lastNames = [
  'Agarwal', 'Banerjee', 'Bhat', 'Bhattacharya', 'Chauhan', 'Chopra', 'Das', 'Deshmukh', 'Dutta', 'Gandhi',
  'Ghosh', 'Goyal', 'Gupta', 'Iyer', 'Jain', 'Jha', 'Joshi', 'Kapoor', 'Kaur', 'Khan',
  'Khanna', 'Kulkarni', 'Kumar', 'Mahajan', 'Malhotra', 'Mehta', 'Menon', 'Mishra', 'Mukherjee', 'Nair',
  'Nambiar', 'Pandey', 'Patel', 'Patil', 'Pillai', 'Prasad', 'Radhakrishnan', 'Rao', 'Reddy', 'Roy',
  'Saha', 'Saxena', 'Sen', 'Sengupta', 'Shah', 'Sharma', 'Shukla', 'Singh', 'Sinha', 'Srinivasan',
  'Subramanian', 'Talwar', 'Tandon', 'Trivedi', 'Upadhyay', 'Varma', 'Verma', 'Yadav', 'Anderson', 'Brown',
  'Clark', 'Davies', 'Evans', 'Foster', 'Green', 'Harrison', 'Jackson', 'Mitchell', 'Parker', 'Taylor',
];

interface HierarchyRole {
  title: string;
  count: number;
  role: 'EMPLOYEE' | 'IT_SUPPORT' | 'IT_ADMIN' | 'MANAGEMENT';
  level: number;
}

interface DeptConfig {
  name: string;
  description: string;
  headTitle: string;
  roles: HierarchyRole[];
}

const departmentBlueprints: DeptConfig[] = [
  {
    name: 'Executive Office & Board',
    description: 'Corporate executive leadership and enterprise strategy',
    headTitle: 'Chief Executive Officer (CEO)',
    roles: [
      { title: 'Chief Executive Officer (CEO)', count: 1, role: 'MANAGEMENT', level: 1 },
      { title: 'Chief Technology Officer (CTO)', count: 1, role: 'MANAGEMENT', level: 1 },
      { title: 'Chief Operating Officer (COO)', count: 1, role: 'MANAGEMENT', level: 1 },
      { title: 'Chief Financial Officer (CFO)', count: 1, role: 'MANAGEMENT', level: 1 },
      { title: 'Chief Information Security Officer (CISO)', count: 1, role: 'MANAGEMENT', level: 1 },
      { title: 'Executive Chief of Staff', count: 1, role: 'MANAGEMENT', level: 2 },
      { title: 'Strategic Operations Director', count: 2, role: 'MANAGEMENT', level: 3 },
      { title: 'Executive Business Partner', count: 2, role: 'EMPLOYEE', level: 4 },
    ],
  },
  {
    name: 'Software Engineering & Tech',
    description: 'Core backend, frontend, cloud infrastructure, AI platform, and mobile systems',
    headTitle: 'VP of Engineering & Systems',
    roles: [
      { title: 'VP of Engineering & Systems', count: 1, role: 'IT_ADMIN', level: 2 }, // Vikram Patel
      { title: 'Director of Cloud & Platform Architecture', count: 1, role: 'MANAGEMENT', level: 3 },
      { title: 'Director of Web & Mobile Engineering', count: 1, role: 'MANAGEMENT', level: 3 },
      { title: 'Director of Data Science & AI', count: 1, role: 'MANAGEMENT', level: 3 },
      { title: 'Principal Staff Architect', count: 4, role: 'EMPLOYEE', level: 3 },
      { title: 'Engineering Manager - Backend Core', count: 4, role: 'MANAGEMENT', level: 4 },
      { title: 'Engineering Manager - Web Frontend', count: 4, role: 'MANAGEMENT', level: 4 },
      { title: 'Engineering Manager - Cloud Infrastructure', count: 3, role: 'MANAGEMENT', level: 4 },
      { title: 'Lead Full-Stack Software Engineer', count: 12, role: 'EMPLOYEE', level: 4 }, // Rahul Verma
      { title: 'Senior Backend Engineer (Go / Java / Node)', count: 45, role: 'EMPLOYEE', level: 4 },
      { title: 'Senior Frontend Engineer (React / TypeScript)', count: 35, role: 'EMPLOYEE', level: 4 },
      { title: 'Senior Cloud / SRE Engineer (Kubernetes, AWS)', count: 20, role: 'EMPLOYEE', level: 4 },
      { title: 'Senior Machine Learning & AI Engineer', count: 12, role: 'EMPLOYEE', level: 4 },
      { title: 'Mid-Level Full-Stack Software Engineer', count: 50, role: 'EMPLOYEE', level: 5 },
      { title: 'QA Automation Engineer', count: 20, role: 'EMPLOYEE', level: 5 },
      { title: 'Associate Software Engineer', count: 15, role: 'EMPLOYEE', level: 6 },
    ],
  },
  {
    name: 'Product Management & UX Design',
    description: 'Product roadmap, discovery, UI/UX systems, and customer experience research',
    headTitle: 'VP of Product Management',
    roles: [
      { title: 'VP of Product Management', count: 1, role: 'MANAGEMENT', level: 2 }, // Ananya Gupta
      { title: 'Director of Product Strategy', count: 1, role: 'MANAGEMENT', level: 3 },
      { title: 'Head of Product Design & Research', count: 1, role: 'MANAGEMENT', level: 3 },
      { title: 'Group Product Manager (Enterprise)', count: 3, role: 'MANAGEMENT', level: 4 },
      { title: 'Senior Product Manager - CRM & Core', count: 8, role: 'EMPLOYEE', level: 4 },
      { title: 'Lead UI/UX Product Designer', count: 6, role: 'EMPLOYEE', level: 4 },
      { title: 'Senior UX Researcher & Data Analyst', count: 5, role: 'EMPLOYEE', level: 4 },
      { title: 'Product Designer (Design Systems)', count: 12, role: 'EMPLOYEE', level: 5 },
      { title: 'Technical Writer & Documentation Lead', count: 5, role: 'EMPLOYEE', level: 5 },
      { title: 'Associate Product Manager', count: 3, role: 'EMPLOYEE', level: 6 },
    ],
  },
  {
    name: 'IT Infrastructure & Cyber Security',
    description: 'Enterprise IT service desk, zero-trust network operations, and device inventory',
    headTitle: 'Director of IT Operations & Security',
    roles: [
      { title: 'Director of IT Operations & Security', count: 1, role: 'IT_ADMIN', level: 2 },
      { title: 'Lead IT Operations Specialist', count: 1, role: 'IT_SUPPORT', level: 3 }, // Priya Sharma
      { title: 'Cybersecurity Threat & Incident Lead', count: 2, role: 'IT_SUPPORT', level: 3 },
      { title: 'Senior System Administrator (IAM & SSO)', count: 4, role: 'IT_SUPPORT', level: 4 },
      { title: 'Senior Network Operations Engineer', count: 4, role: 'IT_SUPPORT', level: 4 },
      { title: 'IT Support Executive L2 (Hardware & Workplace)', count: 10, role: 'IT_SUPPORT', level: 5 },
      { title: 'IT Service Desk Specialist L1', count: 12, role: 'IT_SUPPORT', level: 6 },
      { title: 'IT Compliance & Audit Specialist', count: 2, role: 'IT_ADMIN', level: 4 },
    ],
  },
  {
    name: 'Customer Success & Global Support',
    description: 'Enterprise account adoption, implementation engineering, and customer escalations',
    headTitle: 'VP of Customer Experience',
    roles: [
      { title: 'VP of Customer Experience', count: 1, role: 'MANAGEMENT', level: 2 },
      { title: 'Director of Enterprise Customer Success', count: 1, role: 'MANAGEMENT', level: 3 },
      { title: 'Principal Solutions Architect', count: 4, role: 'EMPLOYEE', level: 3 },
      { title: 'Senior Customer Success Manager', count: 10, role: 'EMPLOYEE', level: 4 },
      { title: 'Technical Account Specialist', count: 25, role: 'EMPLOYEE', level: 5 },
      { title: 'Implementation Engineer', count: 15, role: 'EMPLOYEE', level: 5 },
      { title: 'Customer Support Representative', count: 18, role: 'EMPLOYEE', level: 6 },
    ],
  },
  {
    name: 'Global Sales & Enterprise Accounts',
    description: 'Enterprise pipeline, B2B deal architecture, and client partnerships',
    headTitle: 'VP of Global Enterprise Sales',
    roles: [
      { title: 'VP of Global Enterprise Sales', count: 1, role: 'MANAGEMENT', level: 2 },
      { title: 'Director of Enterprise Sales (Americas & APAC)', count: 2, role: 'MANAGEMENT', level: 3 },
      { title: 'Senior Enterprise Account Executive', count: 12, role: 'EMPLOYEE', level: 4 },
      { title: 'Solutions Sales Engineer', count: 8, role: 'EMPLOYEE', level: 4 },
      { title: 'Commercial Account Executive', count: 12, role: 'EMPLOYEE', level: 5 },
      { title: 'Sales Development Representative (SDR)', count: 15, role: 'EMPLOYEE', level: 6 },
    ],
  },
  {
    name: 'People Operations & Human Resources',
    description: 'Talent acquisition, employee lifecycle onboarding, benefits, and workplace culture',
    headTitle: 'VP of People & Culture',
    roles: [
      { title: 'VP of People & Culture', count: 1, role: 'MANAGEMENT', level: 2 },
      { title: 'Director of Talent Acquisition', count: 1, role: 'MANAGEMENT', level: 3 },
      { title: 'Senior HR Business Partner (HRBP)', count: 4, role: 'EMPLOYEE', level: 4 },
      { title: 'Lead Technical Recruiter', count: 6, role: 'EMPLOYEE', level: 4 },
      { title: 'Senior Product Marketing & Culture Lead', count: 1, role: 'EMPLOYEE', level: 4 }, // Neha Singh
      { title: 'People Operations & Onboarding Specialist', count: 8, role: 'EMPLOYEE', level: 5 },
      { title: 'Talent Acquisition Coordinator', count: 6, role: 'EMPLOYEE', level: 6 },
      { title: 'Workplace & Facilities Manager', count: 3, role: 'EMPLOYEE', level: 5 },
    ],
  },
];

async function main() {
  console.log('Seeding NEXUS Enterprise with ~500 corporate members and full organizational hierarchy...');

  // 1. Organization
  const org = await prisma.organization.upsert({
    where: { slug: 'acme-tech' },
    update: {
      name: 'Acme Technologies Global Inc.',
      settings: JSON.stringify({
        primaryColor: '#4F46E5',
        theme: 'nexus-indigo',
        allowSelfRegistration: false,
        enforceSlaAlerts: true,
      }),
    },
    create: {
      name: 'Acme Technologies Global Inc.',
      slug: 'acme-tech',
      settings: JSON.stringify({
        primaryColor: '#4F46E5',
        theme: 'nexus-indigo',
        allowSelfRegistration: false,
        enforceSlaAlerts: true,
      }),
    },
  });

  // 2. Departments
  const deptMap = new Map<string, string>();
  for (const blueprint of departmentBlueprints) {
    const dept = await prisma.department.upsert({
      where: { orgId_name: { orgId: org.id, name: blueprint.name } },
      update: { description: blueprint.description },
      create: { orgId: org.id, name: blueprint.name, description: blueprint.description },
    });
    deptMap.set(blueprint.name, dept.id);
  }

  // 3. Common Password Hash (nexus123)
  const passwordHash = await bcrypt.hash('nexus123', 10);

  // 4. Generate 500 members with proper hierarchy
  const usedEmails = new Set<string>();
  const allUsersToInsert: any[] = [];
  let nameIndex = 0;

  // Add the 5 pinned demo personas
  const pinnedEmployees = [
    {
      email: 'admin@acme.com',
      firstName: 'Vikram',
      lastName: 'Patel',
      title: 'VP of Engineering & Systems',
      role: 'IT_ADMIN',
      phone: '+91 98765 43210',
      deptName: 'Software Engineering & Tech',
    },
    {
      email: 'support@acme.com',
      firstName: 'Priya',
      lastName: 'Sharma',
      title: 'Lead IT Operations Specialist',
      role: 'IT_SUPPORT',
      phone: '+91 98765 43211',
      deptName: 'IT Infrastructure & Cyber Security',
    },
    {
      email: 'manager@acme.com',
      firstName: 'Ananya',
      lastName: 'Gupta',
      title: 'VP of Product Management',
      role: 'MANAGEMENT',
      phone: '+91 98765 43212',
      deptName: 'Product Management & UX Design',
    },
    {
      email: 'rahul@acme.com',
      firstName: 'Rahul',
      lastName: 'Verma',
      title: 'Lead Full-Stack Software Engineer',
      role: 'EMPLOYEE',
      phone: '+91 98765 43213',
      deptName: 'Software Engineering & Tech',
    },
    {
      email: 'neha@acme.com',
      firstName: 'Neha',
      lastName: 'Singh',
      title: 'Senior Product Marketing & Culture Lead',
      role: 'EMPLOYEE',
      phone: '+91 98765 43214',
      deptName: 'People Operations & Human Resources',
    },
  ];

  for (const pinned of pinnedEmployees) {
    usedEmails.add(pinned.email);
    allUsersToInsert.push({
      orgId: org.id,
      email: pinned.email,
      passwordHash,
      firstName: pinned.firstName,
      lastName: pinned.lastName,
      title: pinned.title,
      role: pinned.role,
      phone: pinned.phone,
      departmentId: deptMap.get(pinned.deptName)!,
      isActive: true,
    });
  }

  // Generate the rest to reach ~500 members according to organizational blueprints
  for (const blueprint of departmentBlueprints) {
    const deptId = deptMap.get(blueprint.name)!;

    for (const roleConfig of blueprint.roles) {
      let needed = roleConfig.count;

      if (pinnedEmployees.some((p) => p.title === roleConfig.title && p.deptName === blueprint.name)) {
        needed = Math.max(0, needed - 1);
      }

      for (let i = 0; i < needed; i++) {
        const fn = firstNames[nameIndex % firstNames.length];
        const ln = lastNames[(nameIndex + i * 3) % lastNames.length];
        nameIndex++;

        let emailBase = `${fn.toLowerCase()}.${ln.toLowerCase()}@acme.com`;
        let email = emailBase;
        let suffix = 1;
        while (usedEmails.has(email)) {
          email = `${fn.toLowerCase()}.${ln.toLowerCase()}${suffix}@acme.com`;
          suffix++;
        }
        usedEmails.add(email);

        const phone = `+91 98${String(10000000 + nameIndex).slice(0, 8)}`;

        allUsersToInsert.push({
          orgId: org.id,
          email,
          passwordHash,
          firstName: fn,
          lastName: ln,
          title: roleConfig.title,
          role: roleConfig.role,
          phone,
          departmentId: deptId,
          isActive: true,
        });
      }
    }
  }

  console.log(`Generated ${allUsersToInsert.length} corporate members across ${departmentBlueprints.length} departments.`);

  // Insert/Upsert users
  for (const u of allUsersToInsert) {
    await prisma.user.upsert({
      where: { orgId_email: { orgId: org.id, email: u.email } },
      update: {
        title: u.title,
        role: u.role,
        departmentId: u.departmentId,
        firstName: u.firstName,
        lastName: u.lastName,
      },
      create: u,
    });
  }

  // Update department heads
  const headUpdates = [
    { deptName: 'Software Engineering & Tech', headEmail: 'admin@acme.com' },
    { deptName: 'Product Management & UX Design', headEmail: 'manager@acme.com' },
    { deptName: 'IT Infrastructure & Cyber Security', headEmail: 'support@acme.com' },
  ];
  for (const h of headUpdates) {
    const deptId = deptMap.get(h.deptName);
    const user = await prisma.user.findFirst({ where: { orgId: org.id, email: h.headEmail } });
    if (deptId && user) {
      await prisma.department.update({
        where: { id: deptId },
        data: { headId: user.id },
      });
    }
  }

  // 5. Ticket Categories
  const categoriesData = [
    { name: 'Hardware & Workstations', description: 'Laptops, 4K displays, docks, keyboards, mice' },
    { name: 'Cloud Infrastructure & DevOps', description: 'AWS, Kubernetes, CI/CD pipelines, Docker' },
    { name: 'Network, Wi-Fi & VPN', description: 'Office 5GHz Wi-Fi, Cisco AnyConnect, GlobalProtect' },
    { name: 'Access, IAM & Security', description: 'Okta SSO, Duo MFA, GitHub, Jira, AWS IAM permissions' },
    { name: 'SaaS Software & Tooling', description: 'Figma licenses, Slack, Datadog, IDEs, Microsoft 365' },
    { name: 'Corporate Email & Calendar', description: 'Exchange routing, shared calendars, distribution lists' },
    { name: 'General IT Assistance', description: 'Miscellaneous corporate workplace requests' },
  ];

  const catMap = new Map<string, string>();
  for (const c of categoriesData) {
    const cat = await prisma.ticketCategory.upsert({
      where: { orgId_name: { orgId: org.id, name: c.name } },
      update: { description: c.description },
      create: { orgId: org.id, name: c.name, description: c.description },
    });
    catMap.set(c.name, cat.id);
  }

  // 6. SLA Policies
  const slaPoliciesData = [
    { priority: 'CRITICAL', name: 'Critical (P1) SLA', responseTimeMinutes: 15, resolutionTimeMinutes: 120 },
    { priority: 'HIGH', name: 'High (P2) SLA', responseTimeMinutes: 30, resolutionTimeMinutes: 240 },
    { priority: 'MEDIUM', name: 'Medium (P3) SLA', responseTimeMinutes: 120, resolutionTimeMinutes: 480 },
    { priority: 'LOW', name: 'Low (P4) SLA', responseTimeMinutes: 240, resolutionTimeMinutes: 1440 },
  ];

  const slaMap = new Map<string, string>();
  for (const s of slaPoliciesData) {
    const sla = await prisma.slaPolicy.upsert({
      where: { orgId_priority: { orgId: org.id, priority: s.priority } },
      update: {},
      create: {
        orgId: org.id,
        name: s.name,
        priority: s.priority,
        responseTimeMinutes: s.responseTimeMinutes,
        resolutionTimeMinutes: s.resolutionTimeMinutes,
      },
    });
    slaMap.set(s.priority, sla.id);
  }

  // 7. Seed ~450 Hardware Assets mapped to employees
  console.log('Provisioning 420+ hardware assets across the workforce...');
  const usersList = await prisma.user.findMany({ where: { orgId: org.id }, take: 450 });
  const adminUser = usersList.find((u) => u.email === 'admin@acme.com') || usersList[0];

  const laptopModels = [
    { name: 'MacBook Pro 16" M3 Max', brand: 'Apple', category: 'LAPTOP', cost: 2800 },
    { name: 'MacBook Pro 14" M3 Pro', brand: 'Apple', category: 'LAPTOP', cost: 2100 },
    { name: 'Dell XPS 15 9530 OLED', brand: 'Dell', category: 'LAPTOP', cost: 2200 },
    { name: 'Lenovo ThinkPad X1 Carbon Gen 11', brand: 'Lenovo', category: 'LAPTOP', cost: 1950 },
  ];

  let assetCount = 1;
  for (const emp of usersList) {
    const model = laptopModels[(assetCount * 7) % laptopModels.length];
    const assetTag = `AST-${String(assetCount).padStart(3, '0')}`;

    const existingAsset = await prisma.asset.findUnique({ where: { assetTag } });
    if (!existingAsset) {
      const asset = await prisma.asset.create({
        data: {
          orgId: org.id,
          assetTag,
          name: `${model.name} (${emp.firstName}'s Workstation)`,
          category: model.category,
          brand: model.brand,
          model: model.name,
          serialNumber: `SN-${model.brand.slice(0, 3).toUpperCase()}-${String(100000 + assetCount * 17)}`,
          purchaseCost: model.cost,
          status: 'ASSIGNED',
          condition: 'NEW',
          location: 'Bangalore Tech Park - Main Campus',
          purchaseDate: new Date('2025-06-01'),
          warrantyExpiry: new Date('2028-06-01'),
        },
      });

      await prisma.assetAssignment.create({
        data: {
          assetId: asset.id,
          userId: emp.id,
          assignedById: adminUser.id,
          notes: 'Standard enterprise laptop issuance',
        },
      });
    }
    assetCount++;
  }

  // Add 30 available reserve assets
  for (let i = 1; i <= 30; i++) {
    const assetTag = `AST-${String(assetCount).padStart(3, '0')}`;
    const model = laptopModels[i % laptopModels.length];
    const existing = await prisma.asset.findUnique({ where: { assetTag } });
    if (!existing) {
      await prisma.asset.create({
        data: {
          orgId: org.id,
          assetTag,
          name: `${model.name} (Reserve Pool)`,
          category: model.category,
          brand: model.brand,
          model: model.name,
          serialNumber: `SN-POOL-${String(800000 + i)}`,
          purchaseCost: model.cost,
          status: 'AVAILABLE',
          condition: 'NEW',
          location: 'Floor 3 Secure IT Vault',
          purchaseDate: new Date('2026-01-01'),
          warrantyExpiry: new Date('2029-01-01'),
        },
      });
    }
    assetCount++;
  }

  console.log(`Inventory seeded: ${assetCount - 1} total hardware assets.`);

  // 8. Projects, Tasks, Risks & Allocations
  console.log('Seeding enterprise projects & resource allocations...');

  const rahulUser = usersList.find((u) => u.email === 'rahul@acme.com') || usersList[0];
  const nehaUser = usersList.find((u) => u.email === 'neha@acme.com') || usersList[0];
  const supportUser = usersList.find((u) => u.email === 'support@acme.com') || usersList[0];
  const managerUser = usersList.find((u) => u.email === 'manager@acme.com') || usersList[0];

  const engDeptId = deptMap.get('Software Engineering & Tech')!;
  const itDeptId = deptMap.get('IT Infrastructure & Cyber Security')!;
  const productDeptId = deptMap.get('Product Management & UX Design')!;

  await prisma.project.upsert({
    where: { projectCode: 'PRJ-NEX-024' },
    update: {},
    create: {
      orgId: org.id,
      projectCode: 'PRJ-NEX-024',
      name: 'Enterprise CRM Development',
      description: 'Modern omni-channel customer relationship management portal with pipeline analytics and automated billing integration.',
      client: 'Apex Retailers Ltd',
      departmentId: engDeptId,
      managerId: adminUser.id,
      startDate: new Date('2026-09-01'),
      targetEndDate: new Date('2026-12-30'),
      budget: 600000,
      spent: 420000,
      status: 'ON_TRACK',
      priority: 'HIGH',
      progress: 68,
      members: {
        create: [
          { userId: rahulUser.id, role: 'Full-Stack Lead', allocationPercentage: 50 },
          { userId: nehaUser.id, role: 'Product Marketing & QA', allocationPercentage: 30 },
          { userId: supportUser.id, role: 'DevOps & Integration Specialist', allocationPercentage: 20 },
        ],
      },
      tasks: {
        create: [
          { title: 'UI/UX Design System & Wireframes', description: 'Figma tokens, customer journey maps', status: 'COMPLETED', priority: 'MEDIUM', estimatedHours: 40, actualHours: 38 },
          { title: 'Relational Database Schema & Migrations', description: 'Customer, Deals, and Invoices schema', status: 'COMPLETED', priority: 'HIGH', estimatedHours: 35, actualHours: 32 },
          { title: 'RBAC Authentication & Okta SAML Integration', description: 'SSO and token lifecycle handling', status: 'IN_PROGRESS', priority: 'CRITICAL', estimatedHours: 50, actualHours: 28, assigneeId: rahulUser.id },
          { title: 'REST & GraphQL API Engine for Customer Pipeline', description: 'CRUD endpoints with Zod validation', status: 'IN_PROGRESS', priority: 'HIGH', estimatedHours: 60, actualHours: 34, assigneeId: rahulUser.id },
          { title: 'End-to-End Playwright Automated Tests', description: 'Coverage for sales funnel and checkout', status: 'TODO', priority: 'MEDIUM', estimatedHours: 30, actualHours: 0, assigneeId: nehaUser.id },
          { title: 'AWS Elastic Container Service Production Deployment', description: 'Terraform scripts, ALB setup, multi-AZ RDS', status: 'TODO', priority: 'HIGH', estimatedHours: 25, actualHours: 0, assigneeId: supportUser.id },
        ],
      },
      milestones: {
        create: [
          { title: 'Milestone 1: Architecture Sign-Off & UX Approval', dueDate: new Date('2026-09-30'), status: 'ACHIEVED', achievedAt: new Date('2026-09-28') },
          { title: 'Milestone 2: Alpha Release with Core Deal Pipeline', dueDate: new Date('2026-11-15'), status: 'ACHIEVED', achievedAt: new Date('2026-11-14') },
          { title: 'Milestone 3: Beta Acceptance Testing with Client Staging', dueDate: new Date('2026-12-10'), status: 'PENDING' },
          { title: 'Milestone 4: General Availability Production Launch', dueDate: new Date('2026-12-30'), status: 'PENDING' },
        ],
      },
      risks: {
        create: [
          { title: 'Payment Gateway Sandbox Rate-Limiting', description: 'External API throttling causing webhook verification failures in staging', severity: 'HIGH', probability: 'MEDIUM', status: 'MONITORING', ownerId: rahulUser.id, mitigationStrategy: 'Implemented exponential backoff with Redis retry queue' },
          { title: 'Front-End Lead Part-Time Allocation', description: 'Rahul Verma allocated 50% on Cloud Migration simultaneously', severity: 'MEDIUM', probability: 'HIGH', status: 'OPEN', ownerId: adminUser.id, mitigationStrategy: 'Offload infrastructure migration tasks to DevOps specialists' },
        ],
      },
      auditLogs: {
        create: [
          { performedById: adminUser.id, action: 'Project Charter initialized', category: 'GENERAL', newValue: 'PRJ-NEX-024', note: 'Approved by Executive Management' },
          { performedById: adminUser.id, action: 'Team resource matrix approved', category: 'RESOURCE', newValue: '3 Members Assigned', note: 'Capacity budget locked' },
          { performedById: rahulUser.id, action: 'Milestone 1 marked Achieved', category: 'TIMELINE', oldValue: 'PENDING', newValue: 'ACHIEVED', note: 'Design system verified by Apex Retailers' },
          { performedById: adminUser.id, action: 'Budget expanded by ₹1.2L for cloud hosting', category: 'BUDGET', oldValue: '₹4.8L', newValue: '₹6.0L', note: 'Additional RDS read replicas required' },
        ],
      },
    },
  });

  await prisma.project.upsert({
    where: { projectCode: 'PRJ-NEX-025' },
    update: {},
    create: {
      orgId: org.id,
      projectCode: 'PRJ-NEX-025',
      name: 'Cloud Kubernetes Infrastructure Migration',
      description: 'Zero-downtime migration of legacy monolithic VMs to Amazon EKS cluster with Istio service mesh.',
      client: 'Internal Core Operations',
      departmentId: itDeptId,
      managerId: adminUser.id,
      startDate: new Date('2026-08-01'),
      targetEndDate: new Date('2026-11-30'),
      budget: 1200000,
      spent: 980000,
      status: 'AT_RISK',
      priority: 'CRITICAL',
      progress: 52,
      members: {
        create: [
          { userId: rahulUser.id, role: 'Cloud Engineer', allocationPercentage: 50 },
          { userId: supportUser.id, role: 'Site Reliability Technician', allocationPercentage: 40 },
          { userId: adminUser.id, role: 'Principal Architect', allocationPercentage: 30 },
        ],
      },
      tasks: {
        create: [
          { title: 'EKS Cluster Provisioning via Terraform', description: 'Control plane, VPC peering, worker node groups', status: 'COMPLETED', priority: 'HIGH', estimatedHours: 40, actualHours: 44 },
          { title: 'Istio Service Mesh & mTLS Security Policies', description: 'Zero-trust pod-to-pod encrypted communications', status: 'IN_PROGRESS', priority: 'CRITICAL', estimatedHours: 60, actualHours: 48, assigneeId: rahulUser.id },
          { title: 'Database Cutover Dry-Run Simulation', description: 'PostgreSQL logical replication failover rehearsal', status: 'TODO', priority: 'CRITICAL', estimatedHours: 30, actualHours: 0, assigneeId: supportUser.id },
        ],
      },
      risks: {
        create: [
          { title: 'Downtime Risk on Legacy Database Failover', description: 'Replication lag exceeds 120s under peak load', severity: 'CRITICAL', probability: 'HIGH', status: 'OPEN', ownerId: adminUser.id, mitigationStrategy: 'Schedule maintenance window on Sunday 2:00 AM UTC' },
        ],
      },
      auditLogs: {
        create: [
          { performedById: adminUser.id, action: 'Health status changed to AT_RISK', category: 'TIMELINE', oldValue: 'ON_TRACK', newValue: 'AT_RISK', note: 'Replication latency exceeding acceptable SLAs' },
        ],
      },
    },
  });

  // 9. Initial Sample Tickets
  const sampleTickets = [
    {
      ticketNumber: 'NEX-2026-001',
      title: 'Unable to connect to 5GHz Office Wi-Fi on 3rd Floor',
      description: 'Laptops in the engineering bay are repeatedly dropping from ACME-Corp-Secure with authentication timeout.',
      category: 'Network, Wi-Fi & VPN',
      priority: 'HIGH',
      status: 'IN_PROGRESS',
      requesterEmail: 'rahul@acme.com',
      assigneeEmail: 'support@acme.com',
    },
    {
      ticketNumber: 'NEX-2026-002',
      title: 'Production Docker registry authorization failure',
      description: 'CI/CD runner cannot push images to internal Artifactory due to 403 Forbidden token expiry.',
      category: 'Cloud Infrastructure & DevOps',
      priority: 'CRITICAL',
      status: 'ASSIGNED',
      requesterEmail: 'rahul@acme.com',
      assigneeEmail: 'admin@acme.com',
    },
    {
      ticketNumber: 'NEX-2026-003',
      title: 'Request Figma Enterprise seat and design system tokens access',
      description: 'Need editor seat license for quarterly product revamp release.',
      category: 'SaaS Software & Tooling',
      priority: 'MEDIUM',
      status: 'OPEN',
      requesterEmail: 'neha@acme.com',
    },
  ];

  for (const t of sampleTickets) {
    const existing = await prisma.ticket.findUnique({ where: { ticketNumber: t.ticketNumber } });
    if (!existing) {
      const req = usersList.find((u) => u.email === t.requesterEmail) || usersList[0];
      const ass = t.assigneeEmail ? usersList.find((u) => u.email === t.assigneeEmail) : null;
      const catId = catMap.get(t.category);
      const slaId = slaMap.get(t.priority);

      await prisma.ticket.create({
        data: {
          orgId: org.id,
          ticketNumber: t.ticketNumber,
          title: t.title,
          description: t.description,
          categoryId: catId,
          priority: t.priority,
          status: t.status,
          requesterId: req.id,
          assigneeId: ass ? ass.id : null,
          slaPolicyId: slaId,
          firstResponseAt: t.status !== 'OPEN' ? new Date() : null,
        },
      });
    }
  }

  // 10. Knowledge Articles
  const articles = [
    { title: 'Connecting to ACME-Corp-Secure 802.1X Wi-Fi', content: 'Follow these steps to authenticate via corporate certificate...', category: 'Network' },
    { title: 'GlobalProtect & Cisco AnyConnect VPN Setup', content: 'Download client from https://vpn.acme.com...', category: 'Network' },
    { title: 'Hardware Refresh & Loaner Equipment Policy', content: 'Laptops refreshed every 36 months...', category: 'Hardware' },
    { title: 'Okta SSO & Duo Multi-Factor Authentication Reset', content: 'Self-service password and biometric reset workflow...', category: 'Access' },
    { title: 'Developer Workstation Setup (Docker, SSH, Git)', content: 'Configuration guide for internal Artifactory and Git repositories...', category: 'DevOps' },
  ];

  for (const art of articles) {
    const existing = await prisma.knowledgeArticle.findFirst({ where: { orgId: org.id, title: art.title } });
    if (!existing) {
      await prisma.knowledgeArticle.create({
        data: {
          orgId: org.id,
          title: art.title,
          content: art.content,
          category: art.category,
          isPublished: true,
          createdById: adminUser.id,
        },
      });
    }
  }

  console.log('NEXUS 500-member corporate hierarchy seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
