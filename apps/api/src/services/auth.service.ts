import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';

export interface RegisterDTO {
  organizationName: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export const authService = {
  async register(data: RegisterDTO) {
    const slug = data.organizationName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const existingUser = await prisma.user.findFirst({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error('Email is already registered');
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const result = await prisma.$transaction(async (tx) => {
      let uniqueSlug = slug;
      let counter = 1;
      while (await tx.organization.findUnique({ where: { slug: uniqueSlug } })) {
        uniqueSlug = `${slug}-${counter++}`;
      }

      const org = await tx.organization.create({
        data: {
          name: data.organizationName,
          slug: uniqueSlug,
        },
      });

      // Default departments
      const itDept = await tx.department.create({
        data: { orgId: org.id, name: 'IT Support', description: 'Internal IT helpdesk & infrastructure' },
      });
      await tx.department.createMany({
        data: [
          { orgId: org.id, name: 'Engineering', description: 'Product & software engineering' },
          { orgId: org.id, name: 'Human Resources', description: 'People operations & talent' },
          { orgId: org.id, name: 'Operations', description: 'Business operations' },
        ],
      });

      // Default categories
      await tx.ticketCategory.createMany({
        data: [
          { orgId: org.id, name: 'Hardware', description: 'Laptops, monitors, keyboards, peripherals' },
          { orgId: org.id, name: 'Software', description: 'OS, licenses, productivity apps' },
          { orgId: org.id, name: 'Network', description: 'Wi-Fi, VPN, switches, connectivity' },
          { orgId: org.id, name: 'Access & Security', description: 'Credentials, permissions, badges' },
          { orgId: org.id, name: 'Email & Communication', description: 'Outlook, Slack, Teams' },
          { orgId: org.id, name: 'Other', description: 'General IT inquiries' },
        ],
      });

      // Default SLA policies
      await tx.slaPolicy.createMany({
        data: [
          { orgId: org.id, name: 'Critical Priority SLA', priority: 'CRITICAL', responseTimeMinutes: 15, resolutionTimeMinutes: 120 },
          { orgId: org.id, name: 'High Priority SLA', priority: 'HIGH', responseTimeMinutes: 30, resolutionTimeMinutes: 240 },
          { orgId: org.id, name: 'Medium Priority SLA', priority: 'MEDIUM', responseTimeMinutes: 120, resolutionTimeMinutes: 480 },
          { orgId: org.id, name: 'Low Priority SLA', priority: 'LOW', responseTimeMinutes: 240, resolutionTimeMinutes: 1440 },
        ],
      });

      // Create Admin User
      const user = await tx.user.create({
        data: {
          orgId: org.id,
          email: data.email,
          passwordHash,
          firstName: data.firstName,
          lastName: data.lastName,
          role: 'IT_ADMIN',
          departmentId: itDept.id,
        },
        include: {
          org: { select: { id: true, name: true, slug: true } },
          department: { select: { id: true, name: true } },
        },
      });

      return user;
    });

    const tokenPayload = {
      id: result.id,
      orgId: result.orgId,
      role: result.role,
      email: result.email,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    return {
      user: {
        id: result.id,
        email: result.email,
        firstName: result.firstName,
        lastName: result.lastName,
        title: result.title,
        role: result.role as any,
        phone: result.phone,
        avatarUrl: result.avatarUrl,
        isActive: result.isActive,
        organization: result.org,
        department: result.department,
      },
      accessToken,
      refreshToken,
    };
  },

  async login(email: string, password: string) {
    const user = await prisma.user.findFirst({
      where: { email },
      include: {
        org: { select: { id: true, name: true, slug: true } },
        department: { select: { id: true, name: true } },
      },
    });

    if (!user || !user.isActive) {
      throw new Error('Invalid email or password');
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      throw new Error('Invalid email or password');
    }

    const tokenPayload = {
      id: user.id,
      orgId: user.orgId,
      role: user.role,
      email: user.email,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        title: user.title,
        role: user.role as any,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        isActive: user.isActive,
        organization: user.org,
        department: user.department,
      },
      accessToken,
      refreshToken,
    };
  },

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        org: { select: { id: true, name: true, slug: true } },
        department: { select: { id: true, name: true } },
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role as any,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      isActive: user.isActive,
      organization: user.org,
      department: user.department,
    };
  },

  async refreshToken(token: string) {
    const payload = verifyRefreshToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.id } });

    if (!user || !user.isActive) {
      throw new Error('Invalid refresh token');
    }

    const tokenPayload = {
      id: user.id,
      orgId: user.orgId,
      role: user.role,
      email: user.email,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    return { accessToken, refreshToken };
  },
};
