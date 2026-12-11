import { Request, Response, NextFunction } from 'express';
import { userService } from '../services/user.service';
import { departmentService } from '../services/department.service';
import { onboardingService } from '../services/onboarding.service';
import { slaService } from '../services/sla.service';
import { aiService } from '../services/ai.service';
import { analyticsService } from '../services/analytics.service';
import { notificationService } from '../services/notification.service';
import { prisma } from '../lib/prisma';

export const userController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await userService.create(req.user!.orgId, req.body);
      res.status(201).json(user);
    } catch (err) {
      next(err);
    }
  },
  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await userService.findAll(req.user!.orgId, req.query);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const user = await userService.findById(req.user!.orgId, id);
      res.json(user);
    } catch (err) {
      next(err);
    }
  },
  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const user = await userService.update(req.user!.orgId, id, req.body);
      res.json(user);
    } catch (err) {
      next(err);
    }
  },
};

export const departmentController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const dept = await departmentService.create(req.user!.orgId, req.body);
      res.status(201).json(dept);
    } catch (err) {
      next(err);
    }
  },
  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const list = await departmentService.findAll(req.user!.orgId);
      res.json(list);
    } catch (err) {
      next(err);
    }
  },
};

export const onboardingController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const process = await onboardingService.create(req.user!.orgId, req.user!.id, req.body);
      res.status(201).json(process);
    } catch (err) {
      next(err);
    }
  },
  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await onboardingService.findAll(req.user!.orgId, req.query);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const process = await onboardingService.findById(req.user!.orgId, id);
      res.json(process);
    } catch (err) {
      next(err);
    }
  },
  async updateTask(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const taskId = Array.isArray(req.params.taskId) ? req.params.taskId[0] : req.params.taskId;
      const task = await onboardingService.updateTask(
        req.user!.orgId,
        id,
        taskId,
        req.body.status
      );
      res.json(task);
    } catch (err) {
      next(err);
    }
  },
  async getTemplates(req: Request, res: Response, next: NextFunction) {
    try {
      const templates = await onboardingService.getTemplates(req.user!.orgId);
      res.json(templates);
    } catch (err) {
      next(err);
    }
  },
};

export const slaController = {
  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const policies = await slaService.findAll(req.user!.orgId);
      res.json(policies);
    } catch (err) {
      next(err);
    }
  },
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const policy = await slaService.create(req.user!.orgId, req.body);
      res.status(201).json(policy);
    } catch (err) {
      next(err);
    }
  },
  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const policy = await slaService.update(req.user!.orgId, id, req.body);
      res.json(policy);
    } catch (err) {
      next(err);
    }
  },
  async getBreaches(req: Request, res: Response, next: NextFunction) {
    try {
      const breaches = await slaService.getBreaches(req.user!.orgId, req.query);
      res.json(breaches);
    } catch (err) {
      next(err);
    }
  },
};

export const aiController = {
  async chat(req: Request, res: Response, next: NextFunction) {
    try {
      const { message, conversationId } = req.body;
      const result = await aiService.chat(req.user!.orgId, req.user!.id, message, conversationId);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
  async getConversations(req: Request, res: Response, next: NextFunction) {
    try {
      const list = await aiService.getConversations(req.user!.orgId, req.user!.id);
      res.json(list);
    } catch (err) {
      next(err);
    }
  },
  async getConversation(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const conversation = await aiService.getConversation(req.user!.orgId, id);
      res.json(conversation);
    } catch (err) {
      next(err);
    }
  },
  async createTicketFromChat(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const ticket = await aiService.createTicketFromChat(req.user!.orgId, req.user!.id, id);
      res.status(201).json(ticket);
    } catch (err) {
      next(err);
    }
  },
};

export const analyticsController = {
  async getOverview(req: Request, res: Response, next: NextFunction) {
    try {
      const overview = await analyticsService.getOverview(req.user!.orgId);
      res.json(overview);
    } catch (err) {
      next(err);
    }
  },
  async getTicketAnalytics(req: Request, res: Response, next: NextFunction) {
    try {
      const analytics = await analyticsService.getTicketAnalytics(req.user!.orgId);
      res.json(analytics);
    } catch (err) {
      next(err);
    }
  },
  async getSlaCompliance(req: Request, res: Response, next: NextFunction) {
    try {
      const compliance = await analyticsService.getSlaCompliance(req.user!.orgId);
      res.json(compliance);
    } catch (err) {
      next(err);
    }
  },
  async getAssetUtilization(req: Request, res: Response, next: NextFunction) {
    try {
      const assets = await analyticsService.getAssetUtilization(req.user!.orgId);
      res.json(assets);
    } catch (err) {
      next(err);
    }
  },
  async getTeamPerformance(req: Request, res: Response, next: NextFunction) {
    try {
      const team = await analyticsService.getTeamPerformance(req.user!.orgId);
      res.json(team);
    } catch (err) {
      next(err);
    }
  },
};

export const notificationController = {
  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const list = await notificationService.findByUser(req.user!.orgId, req.user!.id);
      res.json(list);
    } catch (err) {
      next(err);
    }
  },
  async markRead(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      await notificationService.markRead(id, req.user!.id);
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  },
  async markAllRead(req: Request, res: Response, next: NextFunction) {
    try {
      await notificationService.markAllRead(req.user!.orgId, req.user!.id);
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  },
};

export const categoryController = {
  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await prisma.ticketCategory.findMany({
        where: { orgId: req.user!.orgId },
        orderBy: { name: 'asc' },
      });
      res.json(categories);
    } catch (err) {
      next(err);
    }
  },
};
