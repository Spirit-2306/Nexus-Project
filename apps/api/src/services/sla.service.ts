import { prisma } from '../lib/prisma';

export const slaService = {
  async findAll(orgId: string) {
    return prisma.slaPolicy.findMany({
      where: { orgId },
      orderBy: { responseTimeMinutes: 'asc' },
    });
  },

  async create(orgId: string, data: any) {
    return prisma.slaPolicy.create({
      data: {
        orgId,
        name: data.name,
        priority: data.priority,
        responseTimeMinutes: data.responseTimeMinutes,
        resolutionTimeMinutes: data.resolutionTimeMinutes,
        businessHoursOnly: data.businessHoursOnly || false,
        isActive: data.isActive ?? true,
      },
    });
  },

  async update(orgId: string, id: string, data: any) {
    return prisma.slaPolicy.update({
      where: { id },
      data,
    });
  },

  async getBreaches(orgId: string, query: any) {
    const page = parseInt(query.page || '1', 10);
    const pageSize = parseInt(query.pageSize || '10', 10);
    const skip = (page - 1) * pageSize;

    const [total, data] = await Promise.all([
      prisma.slaBreach.count({ where: { ticket: { orgId } } }),
      prisma.slaBreach.findMany({
        where: { ticket: { orgId } },
        skip,
        take: pageSize,
        orderBy: { breachedAt: 'desc' },
        include: {
          ticket: { select: { id: true, ticketNumber: true, title: true } },
          slaPolicy: { select: { id: true, name: true, priority: true } },
          escalatedTo: { select: { id: true, firstName: true, lastName: true } },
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
};
