import { Request, Response, NextFunction } from 'express';
import { ticketService } from '../services/ticket.service';

export const ticketController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const ticket = await ticketService.create(req.user!.orgId, req.user!.id, req.body);
      res.status(201).json(ticket);
    } catch (err) {
      next(err);
    }
  },

  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await ticketService.findAll(req.user!.orgId, req.user!, req.query);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const ticket = await ticketService.findById(req.user!.orgId, id);
      res.json(ticket);
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const ticket = await ticketService.update(req.user!.orgId, id, req.user!.id, req.body);
      res.json(ticket);
    } catch (err) {
      next(err);
    }
  },

  async assign(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { assigneeId } = req.body;
      const ticket = await ticketService.assign(req.user!.orgId, id, assigneeId, req.user!.id);
      res.json(ticket);
    } catch (err) {
      next(err);
    }
  },

  async addComment(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { content, isInternal } = req.body;
      const comment = await ticketService.addComment(id, req.user!.id, content, isInternal);
      res.status(201).json(comment);
    } catch (err) {
      next(err);
    }
  },

  async getComments(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const isEmployee = req.user!.role === 'EMPLOYEE';
      const comments = await ticketService.getComments(id, isEmployee);
      res.json(comments);
    } catch (err) {
      next(err);
    }
  },

  async getHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const history = await ticketService.getHistory(id);
      res.json(history);
    } catch (err) {
      next(err);
    }
  },

  async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await ticketService.getStats(req.user!.orgId);
      res.json(stats);
    } catch (err) {
      next(err);
    }
  },
};
