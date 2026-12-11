import { prisma } from '../lib/prisma';

export const projectService = {
  async findAll(orgId: string, query: any) {
    const page = parseInt(query.page || '1', 10);
    const pageSize = parseInt(query.pageSize || '20', 10);
    const skip = (page - 1) * pageSize;

    const where: any = { orgId };
    if (query.status) where.status = query.status;
    if (query.priority) where.priority = query.priority;
    if (query.departmentId) where.departmentId = query.departmentId;
    if (query.managerId) where.managerId = query.managerId;
    if (query.search) {
      where.OR = [
        { name: { contains: query.search } },
        { projectCode: { contains: query.search } },
        { client: { contains: query.search } },
      ];
    }

    const [total, data] = await Promise.all([
      prisma.project.count({ where }),
      prisma.project.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { updatedAt: 'desc' },
        include: {
          department: { select: { id: true, name: true } },
          manager: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true } },
          members: {
            include: {
              user: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true, role: true } },
            },
          },
          _count: { select: { tasks: true, milestones: true, risks: true } },
        },
      }),
    ]);

    return {
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  },

  async findById(orgId: string, id: string) {
    const project = await prisma.project.findFirst({
      where: { orgId, id },
      include: {
        department: { select: { id: true, name: true } },
        manager: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true } },
        members: {
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true, role: true } },
          },
        },
        tasks: {
          orderBy: { sortOrder: 'asc' },
          include: {
            assignee: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true } },
          },
        },
        milestones: {
          orderBy: { dueDate: 'asc' },
        },
        risks: {
          orderBy: { createdAt: 'desc' },
          include: {
            owner: { select: { id: true, firstName: true, lastName: true, email: true } },
          },
        },
        auditLogs: {
          orderBy: { createdAt: 'desc' },
          include: {
            performedBy: { select: { id: true, firstName: true, lastName: true } },
          },
        },
        _count: { select: { tasks: true, milestones: true, risks: true } },
      },
    });

    if (!project) throw new Error('Project not found');
    return project;
  },

  async create(orgId: string, userId: string, data: any) {
    const count = await prisma.project.count({ where: { orgId } });
    const projectCode = `PRJ-NEX-${String(count + 1).padStart(3, '0')}`;

    const project = await prisma.project.create({
      data: {
        orgId,
        projectCode,
        name: data.name,
        description: data.description || null,
        client: data.client || null,
        departmentId: data.departmentId || null,
        managerId: data.managerId || userId,
        startDate: new Date(data.startDate || Date.now()),
        targetEndDate: new Date(data.targetEndDate || Date.now() + 90 * 86400000),
        budget: data.budget ? parseFloat(data.budget) : 0,
        spent: data.spent ? parseFloat(data.spent) : 0,
        status: data.status || 'ON_TRACK',
        priority: data.priority || 'MEDIUM',
        progress: 0,
        auditLogs: {
          create: {
            performedById: userId,
            action: 'Project initialized',
            category: 'GENERAL',
            newValue: `Code ${projectCode}`,
            note: 'Initial project charter established',
          },
        },
      },
    });

    return project;
  },

  async update(orgId: string, id: string, userId: string, data: any) {
    const current = await this.findById(orgId, id);
    const auditLogs: any[] = [];

    if (data.status && data.status !== current.status) {
      auditLogs.push({
        performedById: userId,
        action: 'Project status changed',
        category: 'TIMELINE',
        oldValue: current.status,
        newValue: data.status,
      });
    }

    if (data.budget !== undefined && parseFloat(data.budget) !== current.budget) {
      auditLogs.push({
        performedById: userId,
        action: 'Budget revised',
        category: 'BUDGET',
        oldValue: `₹${current.budget}`,
        newValue: `₹${data.budget}`,
      });
    }

    if (data.targetEndDate && new Date(data.targetEndDate).getTime() !== new Date(current.targetEndDate).getTime()) {
      auditLogs.push({
        performedById: userId,
        action: 'Target delivery deadline updated',
        category: 'TIMELINE',
        oldValue: current.targetEndDate.toISOString().split('T')[0],
        newValue: new Date(data.targetEndDate).toISOString().split('T')[0],
      });
    }

    return prisma.project.update({
      where: { id },
      data: {
        ...data,
        budget: data.budget !== undefined ? parseFloat(data.budget) : undefined,
        spent: data.spent !== undefined ? parseFloat(data.spent) : undefined,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        targetEndDate: data.targetEndDate ? new Date(data.targetEndDate) : undefined,
        auditLogs: auditLogs.length ? { create: auditLogs } : undefined,
      },
      include: {
        department: { select: { id: true, name: true } },
        manager: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true } },
      },
    });
  },

  async addTask(projectId: string, userId: string, data: any) {
    const task = await prisma.projectTask.create({
      data: {
        projectId,
        title: data.title,
        description: data.description || null,
        assigneeId: data.assigneeId || null,
        status: data.status || 'TODO',
        priority: data.priority || 'MEDIUM',
        estimatedHours: data.estimatedHours ? parseFloat(data.estimatedHours) : 0,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
      },
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true } },
      },
    });

    await this.recalculateProgress(projectId);

    await prisma.projectAuditLog.create({
      data: {
        projectId,
        performedById: userId,
        action: `Task created: "${task.title}"`,
        category: 'TASK',
        newValue: task.status,
      },
    });

    return task;
  },

  async updateTask(projectId: string, taskId: string, userId: string, data: any) {
    const updated = await prisma.projectTask.update({
      where: { id: taskId },
      data: {
        ...data,
        completedAt: data.status === 'COMPLETED' ? new Date() : undefined,
      },
      include: {
        assignee: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true } },
      },
    });

    await this.recalculateProgress(projectId);

    await prisma.projectAuditLog.create({
      data: {
        projectId,
        performedById: userId,
        action: `Task updated: "${updated.title}"`,
        category: 'TASK',
        newValue: data.status || 'Updated details',
      },
    });

    return updated;
  },

  async recalculateProgress(projectId: string) {
    const tasks = await prisma.projectTask.findMany({ where: { projectId } });
    if (!tasks.length) return;

    const completed = tasks.filter((t) => t.status === 'COMPLETED').length;
    const progress = Math.round((completed / tasks.length) * 100);

    await prisma.project.update({
      where: { id: projectId },
      data: { progress },
    });
  },

  async addRisk(projectId: string, userId: string, data: any) {
    const risk = await prisma.projectRisk.create({
      data: {
        projectId,
        title: data.title,
        description: data.description || null,
        severity: data.severity || 'MEDIUM',
        probability: data.probability || 'MEDIUM',
        status: data.status || 'OPEN',
        ownerId: data.ownerId || userId,
        mitigationStrategy: data.mitigationStrategy || null,
      },
      include: {
        owner: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    await prisma.projectAuditLog.create({
      data: {
        projectId,
        performedById: userId,
        action: `Risk identified: "${risk.title}" [${risk.severity}]`,
        category: 'RISK',
        newValue: risk.severity,
      },
    });

    return risk;
  },

  async updateRisk(projectId: string, riskId: string, userId: string, data: any) {
    const updated = await prisma.projectRisk.update({
      where: { id: riskId },
      data,
      include: {
        owner: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    await prisma.projectAuditLog.create({
      data: {
        projectId,
        performedById: userId,
        action: `Risk status modified: "${updated.title}"`,
        category: 'RISK',
        newValue: updated.status,
      },
    });

    return updated;
  },

  async addMember(projectId: string, userId: string, data: any) {
    const member = await prisma.projectMember.create({
      data: {
        projectId,
        userId: data.userId,
        role: data.role || 'Contributor',
        allocationPercentage: data.allocationPercentage ? parseInt(data.allocationPercentage, 10) : 50,
      },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, email: true, role: true } },
      },
    });

    await prisma.projectAuditLog.create({
      data: {
        projectId,
        performedById: userId,
        action: `Team member assigned: ${member.user.firstName} ${member.user.lastName} (${member.allocationPercentage}% capacity)`,
        category: 'RESOURCE',
        newValue: `${member.allocationPercentage}%`,
      },
    });

    return member;
  },

  async getWorkloads(orgId: string) {
    const users = await prisma.user.findMany({
      where: { orgId, isActive: true },
      include: {
        department: { select: { name: true } },
        projectMemberships: {
          include: {
            project: { select: { id: true, name: true, projectCode: true, status: true } },
          },
        },
      },
    });

    return users.map((u) => {
      const activeMemberships = u.projectMemberships.filter(
        (m) => m.project.status !== 'COMPLETED'
      );
      const totalAllocationPercentage = activeMemberships.reduce(
        (acc, m) => acc + m.allocationPercentage,
        0
      );

      return {
        userId: u.id,
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        departmentName: u.department?.name || null,
        totalAllocationPercentage,
        projects: activeMemberships.map((m) => ({
          projectId: m.project.id,
          projectName: m.project.name,
          projectCode: m.project.projectCode,
          role: m.role,
          allocationPercentage: m.allocationPercentage,
        })),
      };
    });
  },

  async getPortfolioStats(orgId: string) {
    const projects = await prisma.project.findMany({ where: { orgId } });

    const totalProjects = projects.length;
    const activeProjects = projects.filter((p) => p.status === 'ON_TRACK' || p.status === 'AT_RISK' || p.status === 'DELAYED').length;
    const completedProjects = projects.filter((p) => p.status === 'COMPLETED').length;
    const delayedProjects = projects.filter((p) => p.status === 'DELAYED').length;
    const atRiskProjects = projects.filter((p) => p.status === 'AT_RISK').length;

    const totalBudget = projects.reduce((acc, p) => acc + p.budget, 0);
    const totalSpent = projects.reduce((acc, p) => acc + p.spent, 0);
    const averageProgress = totalProjects ? Math.round(projects.reduce((acc, p) => acc + p.progress, 0) / totalProjects) : 0;

    return {
      totalProjects,
      activeProjects,
      completedProjects,
      delayedProjects,
      atRiskProjects,
      totalBudget,
      totalSpent,
      averageProgress,
    };
  },
};
