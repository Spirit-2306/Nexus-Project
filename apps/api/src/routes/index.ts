import { Router } from 'express';
import authRoutes from './auth.routes';
import ticketRoutes from './ticket.routes';
import assetRoutes from './asset.routes';
import projectRoutes from './project.routes';
import {
  userRouter,
  departmentRouter,
  onboardingRouter,
  slaRouter,
  aiRouter,
  analyticsRouter,
  notificationRouter,
  categoryRouter,
} from './other.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/tickets', ticketRoutes);
router.use('/assets', assetRoutes);
router.use('/projects', projectRoutes);
router.use('/users', userRouter);
router.use('/departments', departmentRouter);
router.use('/onboarding', onboardingRouter);
router.use('/sla', slaRouter);
router.use('/ai', aiRouter);
router.use('/analytics', analyticsRouter);
router.use('/notifications', notificationRouter);
router.use('/categories', categoryRouter);

export default router;
