import { prisma } from '../lib/prisma';

export const departmentService = {
  async create(orgId: string, data: { name: string; description?: string }) {
    return prisma.department.create({
      data: {
        orgId,
        name: data.name,
        description: data.description || null,
      },
    });
  },

  async findAll(orgId: string) {
    return prisma.department.findMany({
      where: { orgId },
      include: {
        _count: { select: { members: true } },
      },
      orderBy: { name: 'asc' },
    });
  },

  async update(orgId: string, id: string, data: any) {
    return prisma.department.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        headId: data.headId,
      },
    });
  },
};
