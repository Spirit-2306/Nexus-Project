import { Router } from 'express';
import { projectController } from '../controllers/project.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';

const router = Router();

router.use(authenticate);

// Portfolio overview & resource capacity workloads
router.get('/portfolio/stats', projectController.getPortfolioStats);
router.get('/workloads', projectController.getWorkloads);

// Project CRUD
router.get('/', projectController.findAll);
router.post('/', authorize('IT_ADMIN', 'MANAGEMENT'), projectController.create);
router.get('/:id', projectController.findById);
router.patch('/:id', authorize('IT_ADMIN', 'MANAGEMENT'), projectController.update);

// Project Tasks
router.post('/:id/tasks', projectController.addTask);
router.patch('/:id/tasks/:taskId', projectController.updateTask);

// Project Risks
router.post('/:id/risks', projectController.addRisk);
router.patch('/:id/risks/:riskId', projectController.updateRisk);

// Project Members & Resource Allocation
router.post('/:id/members', authorize('IT_ADMIN', 'MANAGEMENT'), projectController.addMember);

export default router;
