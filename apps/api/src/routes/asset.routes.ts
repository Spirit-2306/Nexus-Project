import { Router } from 'express';
import { assetController } from '../controllers/asset.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { validate } from '../middleware/validate';
import { createAssetSchema, assignAssetSchema, returnAssetSchema } from '../validators/asset.validator';

const router = Router();

router.use(authenticate);

router.get('/', assetController.findAll);
router.post('/', authorize('IT_ADMIN'), validate(createAssetSchema), assetController.create);
router.get('/:id', assetController.findById);
router.patch('/:id', authorize('IT_ADMIN'), assetController.update);
router.post('/:id/assign', authorize('IT_ADMIN'), validate(assignAssetSchema), assetController.assign);
router.post('/:id/return', authorize('IT_ADMIN'), validate(returnAssetSchema), assetController.returnAsset);

export default router;
