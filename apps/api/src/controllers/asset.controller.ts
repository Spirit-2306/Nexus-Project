import { Request, Response, NextFunction } from 'express';
import { assetService } from '../services/asset.service';

export const assetController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const asset = await assetService.create(req.user!.orgId, req.body);
      res.status(201).json(asset);
    } catch (err) {
      next(err);
    }
  },

  async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await assetService.findAll(req.user!.orgId, req.query);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const asset = await assetService.findById(req.user!.orgId, id);
      res.json(asset);
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const asset = await assetService.update(req.user!.orgId, id, req.body);
      res.json(asset);
    } catch (err) {
      next(err);
    }
  },

  async assign(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { userId, notes } = req.body;
      const result = await assetService.assign(req.user!.orgId, id, userId, req.user!.id, notes);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async returnAsset(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { returnCondition, notes } = req.body;
      const result = await assetService.returnAsset(req.user!.orgId, id, returnCondition, notes);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },
};
