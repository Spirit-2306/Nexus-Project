import { Router } from 'express';
import {
  userController,
  departmentController,
  onboardingController,
  slaController,
  aiController,
  analyticsController,
  notificationController,
  categoryController,
} from '../controllers';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { validate } from '../middleware/validate';
import { createUserSchema, updateUserSchema } from '../validators/user.validator';

export const userRouter = Router();
userRouter.use(authenticate);
userRouter.get('/', userController.findAll);
userRouter.post('/', authorize('IT_ADMIN'), validate(createUserSchema), userController.create);
userRouter.get('/:id', userController.findById);
userRouter.patch('/:id', authorize('IT_ADMIN'), validate(updateUserSchema), userController.update);

export const departmentRouter = Router();
departmentRouter.use(authenticate);
departmentRouter.get('/', departmentController.findAll);
departmentRouter.post('/', authorize('IT_ADMIN'), departmentController.create);

export const onboardingRouter = Router();
onboardingRouter.use(authenticate);
onboardingRouter.get('/', onboardingController.findAll);
onboardingRouter.post('/', authorize('IT_ADMIN'), onboardingController.create);
onboardingRouter.get('/templates', onboardingController.getTemplates);
onboardingRouter.get('/:id', onboardingController.findById);
onboardingRouter.patch('/:id/tasks/:taskId', authorize('IT_ADMIN', 'IT_SUPPORT'), onboardingController.updateTask);

export const slaRouter = Router();
slaRouter.use(authenticate);
slaRouter.get('/policies', slaController.findAll);
slaRouter.post('/policies', authorize('IT_ADMIN'), slaController.create);
slaRouter.patch('/policies/:id', authorize('IT_ADMIN'), slaController.update);
slaRouter.get('/breaches', slaController.getBreaches);

export const aiRouter = Router();
aiRouter.use(authenticate);
aiRouter.post('/chat', aiController.chat);
aiRouter.get('/conversations', aiController.getConversations);
aiRouter.get('/conversations/:id', aiController.getConversation);
aiRouter.post('/conversations/:id/create-ticket', aiController.createTicketFromChat);

export const analyticsRouter = Router();
analyticsRouter.use(authenticate, authorize('IT_ADMIN', 'MANAGEMENT'));
analyticsRouter.get('/overview', analyticsController.getOverview);
analyticsRouter.get('/tickets', analyticsController.getTicketAnalytics);
analyticsRouter.get('/sla', analyticsController.getSlaCompliance);
analyticsRouter.get('/assets', analyticsController.getAssetUtilization);
analyticsRouter.get('/team', analyticsController.getTeamPerformance);

export const notificationRouter = Router();
notificationRouter.use(authenticate);
notificationRouter.get('/', notificationController.findAll);
notificationRouter.patch('/:id/read', notificationController.markRead);
notificationRouter.post('/read-all', notificationController.markAllRead);

export const categoryRouter = Router();
categoryRouter.use(authenticate);
categoryRouter.get('/', categoryController.findAll);
