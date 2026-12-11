import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';

export const userService = {
  async create(orgId: string, data: any) {
    const existing = await prisma.user.findFirst({
      where: { email: data.email },
    });
    if (existing) throw new Error('Email is already registered');

    const passwordHash = await bcrypt.hash(data.password, 12);

    return prisma.user.create({
      data: {
        orgId,
        email: data.email,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        title: data.title || null,
        role: data.role,
        departmentId: data.departmentId || null,
        phone: data.phone || null,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        title: true,
        role: true,
        phone: true,
        avatarUrl: true,
        isActive: true,
        department: { select: { id: true, name: true } },
        org: { select: { id: true, name: true, slug: true } },
      },
    });
  },

  async findAll(orgId: string, query: any) {
    const page = parseInt(query.page || '1', 10);
    const pageSize = parseInt(query.pageSize || '10', 10);
    const skip = (page - 1) * pageSize;

    const where: any = { orgId };
    if (query.role) where.role = query.role;
    if (query.departmentId) where.departmentId = query.departmentId;
    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search } },
        { lastName: { contains: query.search } },
        { email: { contains: query.search } },
        { title: { contains: query.search } },
      ];
    }

    const [total, data] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: [{ role: 'asc' }, { lastName: 'asc' }],
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          title: true,
          role: true,
          phone: true,
          avatarUrl: true,
          isActive: true,
          department: { select: { id: true, name: true } },
          org: { select: { id: true, name: true, slug: true } },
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
    const user = await prisma.user.findFirst({
      where: { orgId, id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        title: true,
        role: true,
        phone: true,
        avatarUrl: true,
        isActive: true,
        department: { select: { id: true, name: true } },
        org: { select: { id: true, name: true, slug: true } },
      },
    });
    if (!user) throw new Error('User not found');
    return user;
  },

  async update(orgId: string, id: string, data: any) {
    return prisma.user.update({
      where: { id },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        role: data.role,
        departmentId: data.departmentId,
        isActive: data.isActive,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        title: true,
        role: true,
        phone: true,
        avatarUrl: true,
        isActive: true,
        department: { select: { id: true, name: true } },
        org: { select: { id: true, name: true, slug: true } },
      },
    });
  },
};
