import { Request, Response, NextFunction } from 'express';
import { projectService } from '../services/project.service';

export const projectController = {
  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await projectService.findAll(req.user!.orgId, req.query);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const project = await projectService.findById(req.user!.orgId, id);
      res.json(project);
    } catch (err) {
      next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const project = await projectService.create(req.user!.orgId, req.user!.id, req.body);
      res.status(201).json(project);
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const project = await projectService.update(req.user!.orgId, id, req.user!.id, req.body);
      res.json(project);
    } catch (err) {
      next(err);
    }
  },

  async addTask(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const task = await projectService.addTask(id, req.user!.id, req.body);
      res.status(201).json(task);
    } catch (err) {
      next(err);
    }
  },

  async updateTask(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const taskId = Array.isArray(req.params.taskId) ? req.params.taskId[0] : req.params.taskId;
      const task = await projectService.updateTask(id, taskId, req.user!.id, req.body);
      res.json(task);
    } catch (err) {
      next(err);
    }
  },

  async addRisk(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const risk = await projectService.addRisk(id, req.user!.id, req.body);
      res.status(201).json(risk);
    } catch (err) {
      next(err);
    }
  },

  async updateRisk(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const riskId = Array.isArray(req.params.riskId) ? req.params.riskId[0] : req.params.riskId;
      const risk = await projectService.updateRisk(id, riskId, req.user!.id, req.body);
      res.json(risk);
    } catch (err) {
      next(err);
    }
  },

  async addMember(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const member = await projectService.addMember(id, req.user!.id, req.body);
      res.status(201).json(member);
    } catch (err) {
      next(err);
    }
  },

  async getWorkloads(req: Request, res: Response, next: NextFunction) {
    try {
      const workloads = await projectService.getWorkloads(req.user!.orgId);
      res.json(workloads);
    } catch (err) {
      next(err);
    }
  },

  async getPortfolioStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await projectService.getPortfolioStats(req.user!.orgId);
      res.json(stats);
    } catch (err) {
      next(err);
    }
  },
};
