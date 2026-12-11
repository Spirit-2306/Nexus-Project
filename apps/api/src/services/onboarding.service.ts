import { prisma } from '../lib/prisma';

const DEFAULT_ONBOARDING_TASKS = [
  'Create employee IT profile & credentials',
  'Assign company laptop & peripherals',
  'Provision company email and calendar',
  'Configure VPN and standard software tools',
  'Grant authorised internal system access',
  'Schedule security compliance and IT orientation',
];

const DEFAULT_OFFBOARDING_TASKS = [
  'Revoke system access and multi-factor authentication',
  'Return assigned laptop and hardware assets',
  'Archive company mailbox and shared drive permissions',
  'Perform hardware condition inspection',
  'Reassign active tickets and administrative privileges',
  'Close offboarding process and log audit trail',
];

export const onboardingService = {
  async create(orgId: string, initiatedById: string, data: { userId: string; type: 'ONBOARDING' | 'OFFBOARDING' }) {
    const tasks = data.type === 'ONBOARDING' ? DEFAULT_ONBOARDING_TASKS : DEFAULT_OFFBOARDING_TASKS;

    return prisma.onboardingProcess.create({
      data: {
        orgId,
        userId: data.userId,
        type: data.type,
        status: 'IN_PROGRESS',
        initiatedById,
        tasks: {
          create: tasks.map((title, index) => ({
            title,
            sortOrder: index,
            status: 'PENDING',
          })),
        },
      },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        tasks: { orderBy: { sortOrder: 'asc' } },
      },
    });
  },

  async findAll(orgId: string, query: any) {
    const page = parseInt(query.page || '1', 10);
    const pageSize = parseInt(query.pageSize || '10', 10);
    const skip = (page - 1) * pageSize;

    const where: any = { orgId };
    if (query.type) where.type = query.type;
    if (query.status) where.status = query.status;

    const [total, data] = await Promise.all([
      prisma.onboardingProcess.count({ where }),
      prisma.onboardingProcess.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true } },
          tasks: { orderBy: { sortOrder: 'asc' } },
        },
      }),
    ]);

    const formatted = data.map((process) => {
      const completed = process.tasks.filter((t) => t.status === 'COMPLETED').length;
      const progress = process.tasks.length ? Math.round((completed / process.tasks.length) * 100) : 0;
      return {
        ...process,
        progress,
      };
    });

    return {
      data: formatted,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  },

  async findById(orgId: string, id: string) {
    const process = await prisma.onboardingProcess.findFirst({
      where: { orgId, id },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
        tasks: { orderBy: { sortOrder: 'asc' } },
      },
    });

    if (!process) throw new Error('Onboarding process not found');

    const completed = process.tasks.filter((t) => t.status === 'COMPLETED').length;
    const progress = process.tasks.length ? Math.round((completed / process.tasks.length) * 100) : 0;

    return { ...process, progress };
  },

  async updateTask(orgId: string, processId: string, taskId: string, status: string) {
    const task = await prisma.onboardingTask.update({
      where: { id: taskId },
      data: {
        status,
        completedAt: status === 'COMPLETED' ? new Date() : null,
      },
    });

    // Check if all tasks in process completed
    const allTasks = await prisma.onboardingTask.findMany({ where: { processId } });
    const allCompleted = allTasks.every((t) => t.status === 'COMPLETED');

    if (allCompleted) {
      await prisma.onboardingProcess.update({
        where: { id: processId },
        data: { status: 'COMPLETED', completedAt: new Date() },
      });
    }

    return task;
  },

  async getTemplates(orgId: string) {
    return [
      { id: '1', name: 'Standard IT Employee Onboarding', type: 'ONBOARDING', tasks: DEFAULT_ONBOARDING_TASKS },
      { id: '2', name: 'Standard IT Employee Offboarding', type: 'OFFBOARDING', tasks: DEFAULT_OFFBOARDING_TASKS },
    ];
  },
};
