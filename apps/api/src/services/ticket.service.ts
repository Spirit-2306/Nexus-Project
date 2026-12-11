import { prisma } from '../lib/prisma';
import { generateTicketNumber } from '../utils/ticket-number';

export interface CreateTicketDTO {
  title: string;
  description: string;
  categoryId?: string;
  priority: string;
}

export interface UpdateTicketDTO {
  title?: string;
  description?: string;
  categoryId?: string;
  priority?: string;
  status?: string;
  assigneeId?: string | null;
}

export const ticketService = {
  async create(orgId: string, requesterId: string, data: CreateTicketDTO) {
    const requester = await prisma.user.findUnique({
      where: { id: requesterId },
      select: { departmentId: true },
    });

    const count = await prisma.ticket.count({ where: { orgId } });
    const ticketNumber = generateTicketNumber(count + 1);

    const slaPolicy = await prisma.slaPolicy.findFirst({
      where: { orgId, priority: data.priority, isActive: true },
    });

    const now = new Date();
    const dueResponseAt = slaPolicy
      ? new Date(now.getTime() + slaPolicy.responseTimeMinutes * 60000)
      : null;
    const dueResolutionAt = slaPolicy
      ? new Date(now.getTime() + slaPolicy.resolutionTimeMinutes * 60000)
      : null;

    const ticket = await prisma.ticket.create({
      data: {
        orgId,
        ticketNumber,
        title: data.title,
        description: data.description,
        categoryId: data.categoryId || null,
        priority: data.priority,
        status: 'OPEN',
        requesterId,
        departmentId: requester?.departmentId || null,
        slaPolicyId: slaPolicy?.id || null,
        dueResponseAt,
        dueResolutionAt,
        history: {
          create: {
            changedBy: requesterId,
            field: 'status',
            oldValue: null,
            newValue: 'OPEN',
          },
        },
      },
      include: {
        category: { select: { id: true, name: true } },
        requester: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true } },
        assignee: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true } },
        department: { select: { id: true, name: true } },
        slaPolicy: { select: { id: true, name: true, responseTimeMinutes: true, resolutionTimeMinutes: true } },
        _count: { select: { comments: true } },
      },
    });

    return ticket;
  },

  async findAll(orgId: string, user: { id: string; role: string }, query: any) {
    const page = parseInt(query.page || '1', 10);
    const pageSize = parseInt(query.pageSize || '10', 10);
    const skip = (page - 1) * pageSize;

    const where: any = { orgId };

    if (user.role === 'EMPLOYEE') {
      where.requesterId = user.id;
    }

    if (query.status) {
      where.status = query.status;
    }
    if (query.priority) {
      where.priority = query.priority;
    }
    if (query.categoryId) {
      where.categoryId = query.categoryId;
    }
    if (query.assigneeId) {
      where.assigneeId = query.assigneeId;
    }
    if (query.search) {
      where.OR = [
        { title: { contains: query.search } },
        { description: { contains: query.search } },
        { ticketNumber: { contains: query.search } },
      ];
    }

    const [total, data] = await Promise.all([
      prisma.ticket.count({ where }),
      prisma.ticket.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          category: { select: { id: true, name: true } },
          requester: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true } },
          assignee: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true } },
          department: { select: { id: true, name: true } },
          slaPolicy: { select: { id: true, name: true, responseTimeMinutes: true, resolutionTimeMinutes: true } },
          _count: { select: { comments: true } },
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
    const ticket = await prisma.ticket.findFirst({
      where: { orgId, id },
      include: {
        category: { select: { id: true, name: true } },
        requester: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true } },
        assignee: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true } },
        department: { select: { id: true, name: true } },
        slaPolicy: { select: { id: true, name: true, responseTimeMinutes: true, resolutionTimeMinutes: true } },
        _count: { select: { comments: true } },
      },
    });

    if (!ticket) {
      throw new Error('Ticket not found');
    }

    return ticket;
  },

  async update(orgId: string, id: string, userId: string, data: UpdateTicketDTO) {
    const current = await this.findById(orgId, id);

    const historyEntries: { changedBy: string; field: string; oldValue: string | null; newValue: string | null }[] = [];

    if (data.status && data.status !== current.status) {
      historyEntries.push({ changedBy: userId, field: 'status', oldValue: current.status, newValue: data.status });
    }
    if (data.priority && data.priority !== current.priority) {
      historyEntries.push({ changedBy: userId, field: 'priority', oldValue: current.priority, newValue: data.priority });
    }
    if (data.assigneeId !== undefined && data.assigneeId !== current.assigneeId) {
      historyEntries.push({ changedBy: userId, field: 'assignee', oldValue: current.assigneeId, newValue: data.assigneeId });
    }

    const updateData: any = { ...data };
    if (data.status === 'RESOLVED' && !current.resolvedAt) {
      updateData.resolvedAt = new Date();
    }
    if (data.status === 'CLOSED' && !current.closedAt) {
      updateData.closedAt = new Date();
    }

    const updated = await prisma.ticket.update({
      where: { id },
      data: {
        ...updateData,
        history: {
          create: historyEntries,
        },
      },
      include: {
        category: { select: { id: true, name: true } },
        requester: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true } },
        assignee: { select: { id: true, firstName: true, lastName: true, email: true, avatarUrl: true } },
        department: { select: { id: true, name: true } },
        slaPolicy: { select: { id: true, name: true, responseTimeMinutes: true, resolutionTimeMinutes: true } },
        _count: { select: { comments: true } },
      },
    });

    return updated;
  },

  async assign(orgId: string, id: string, assigneeId: string, assignedBy: string) {
    return this.update(orgId, id, assignedBy, {
      assigneeId,
      status: 'ASSIGNED',
    });
  },

  async addComment(ticketId: string, authorId: string, content: string, isInternal = false) {
    const ticket = await prisma.ticket.findUnique({
      where: { id: ticketId },
      include: { assignee: true },
    });

    if (!ticket) throw new Error('Ticket not found');

    const comment = await prisma.ticketComment.create({
      data: {
        ticketId,
        authorId,
        content,
        isInternal,
      },
      include: {
        author: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
      },
    });

    // Mark firstResponseAt if support responded
    if (!ticket.firstResponseAt && !isInternal && authorId !== ticket.requesterId) {
      await prisma.ticket.update({
        where: { id: ticketId },
        data: { firstResponseAt: new Date(), status: ticket.status === 'OPEN' ? 'IN_PROGRESS' : ticket.status },
      });
    }

    return comment;
  },

  async getComments(ticketId: string, isEmployee = false) {
    return prisma.ticketComment.findMany({
      where: {
        ticketId,
        ...(isEmployee ? { isInternal: false } : {}),
      },
      orderBy: { createdAt: 'asc' },
      include: {
        author: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
      },
    });
  },

  async getHistory(ticketId: string) {
    return prisma.ticketHistory.findMany({
      where: { ticketId },
      orderBy: { createdAt: 'desc' },
      include: {
        actor: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  },

  async getStats(orgId: string) {
    const [open, assigned, inProgress, resolved, closed] = await Promise.all([
      prisma.ticket.count({ where: { orgId, status: 'OPEN' } }),
      prisma.ticket.count({ where: { orgId, status: 'ASSIGNED' } }),
      prisma.ticket.count({ where: { orgId, status: 'IN_PROGRESS' } }),
      prisma.ticket.count({ where: { orgId, status: 'RESOLVED' } }),
      prisma.ticket.count({ where: { orgId, status: 'CLOSED' } }),
    ]);

    return { open, assigned, inProgress, resolved, closed };
  },
};
