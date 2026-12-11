import { Router } from 'express';
import { ticketController } from '../controllers/ticket.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { validate } from '../middleware/validate';
import { createTicketSchema, updateTicketSchema, createCommentSchema } from '../validators/ticket.validator';

const router = Router();

router.use(authenticate);

router.get('/', ticketController.findAll);
router.post('/', validate(createTicketSchema), ticketController.create);
router.get('/stats', ticketController.getStats);
router.get('/:id', ticketController.findById);
router.patch('/:id', validate(updateTicketSchema), ticketController.update);
router.post('/:id/assign', authorize('IT_ADMIN', 'IT_SUPPORT'), ticketController.assign);
router.get('/:id/comments', ticketController.getComments);
router.post('/:id/comments', validate(createCommentSchema), ticketController.addComment);
router.get('/:id/history', ticketController.getHistory);

export default router;
