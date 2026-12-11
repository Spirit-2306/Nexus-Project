import { prisma } from '../lib/prisma';

export const assetService = {
  async create(orgId: string, data: any) {
    const count = await prisma.asset.count({ where: { orgId } });
    const assetTag = `AST-${String(count + 1).padStart(3, '0')}`;

    return prisma.asset.create({
      data: {
        orgId,
        assetTag,
        name: data.name,
        category: data.category,
        brand: data.brand || null,
        model: data.model || null,
        serialNumber: data.serialNumber || null,
        purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : null,
        purchaseCost: data.purchaseCost || null,
        warrantyExpiry: data.warrantyExpiry ? new Date(data.warrantyExpiry) : null,
        status: 'AVAILABLE',
        condition: 'GOOD',
        location: data.location || null,
        notes: data.notes || null,
      },
    });
  },

  async findAll(orgId: string, query: any) {
    const page = parseInt(query.page || '1', 10);
    const pageSize = parseInt(query.pageSize || '10', 10);
    const skip = (page - 1) * pageSize;

    const where: any = { orgId };
    if (query.status) where.status = query.status;
    if (query.category) where.category = query.category;
    if (query.search) {
      where.OR = [
        { name: { contains: query.search } },
        { assetTag: { contains: query.search } },
        { serialNumber: { contains: query.search } },
      ];
    }

    const [total, data] = await Promise.all([
      prisma.asset.count({ where }),
      prisma.asset.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          assignments: {
            where: { returnedAt: null },
            take: 1,
            include: {
              user: { select: { id: true, firstName: true, lastName: true, email: true } },
            },
          },
        },
      }),
    ]);

    const formatted = data.map((asset) => {
      const active = asset.assignments[0];
      return {
        ...asset,
        currentAssignment: active
          ? {
              user: active.user,
              assignedAt: active.assignedAt.toISOString(),
            }
          : null,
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
    const asset = await prisma.asset.findFirst({
      where: { orgId, id },
      include: {
        assignments: {
          orderBy: { assignedAt: 'desc' },
          include: {
            user: { select: { id: true, firstName: true, lastName: true, email: true } },
            assignedBy: { select: { id: true, firstName: true, lastName: true } },
          },
        },
      },
    });

    if (!asset) throw new Error('Asset not found');

    const active = asset.assignments.find((a) => !a.returnedAt);

    return {
      ...asset,
      currentAssignment: active
        ? {
            user: active.user,
            assignedAt: active.assignedAt.toISOString(),
          }
        : null,
    };
  },

  async update(orgId: string, id: string, data: any) {
    return prisma.asset.update({
      where: { id },
      data: {
        ...data,
        purchaseDate: data.purchaseDate ? new Date(data.purchaseDate) : undefined,
        warrantyExpiry: data.warrantyExpiry ? new Date(data.warrantyExpiry) : undefined,
      },
    });
  },

  async assign(orgId: string, assetId: string, userId: string, assignedById: string, notes?: string) {
    const asset = await this.findById(orgId, assetId);
    if (asset.status === 'ASSIGNED') {
      throw new Error('Asset is already assigned');
    }

    return prisma.$transaction(async (tx) => {
      const assignment = await tx.assetAssignment.create({
        data: {
          assetId,
          userId,
          assignedById,
          notes: notes || null,
        },
      });

      const updatedAsset = await tx.asset.update({
        where: { id: assetId },
        data: { status: 'ASSIGNED' },
      });

      return { assignment, asset: updatedAsset };
    });
  },

  async returnAsset(orgId: string, assetId: string, returnCondition = 'GOOD', notes?: string) {
    const activeAssignment = await prisma.assetAssignment.findFirst({
      where: { assetId, returnedAt: null },
    });

    if (!activeAssignment) {
      throw new Error('No active assignment found for this asset');
    }

    return prisma.$transaction(async (tx) => {
      await tx.assetAssignment.update({
        where: { id: activeAssignment.id },
        data: {
          returnedAt: new Date(),
          returnCondition,
          notes: notes ? `${activeAssignment.notes || ''}\nReturn Note: ${notes}`.trim() : activeAssignment.notes,
        },
      });

      return tx.asset.update({
        where: { id: assetId },
        data: { status: 'AVAILABLE', condition: returnCondition },
      });
    });
  },
};
