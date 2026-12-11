import { prisma } from '../lib/prisma';

export const notificationService = {
  async create(orgId: string, userId: string, data: { title: string; message: string; type: string; link?: string }) {
    return prisma.notification.create({
      data: {
        orgId,
        userId,
        title: data.title,
        message: data.message,
        type: data.type,
        link: data.link || null,
      },
    });
  },

  async findByUser(orgId: string, userId: string) {
    return prisma.notification.findMany({
      where: { orgId, userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  },

  async markRead(id: string, userId: string) {
    return prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });
  },

  async markAllRead(orgId: string, userId: string) {
    return prisma.notification.updateMany({
      where: { orgId, userId, isRead: false },
      data: { isRead: true },
    });
  },
};
