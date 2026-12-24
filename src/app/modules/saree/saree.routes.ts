import { Router } from 'express';
import validateRequest from '../../middlewares/validateRequest';
import verifyAdmin from '../../middlewares/verifyAdmin';
import verifyToken from '../../middlewares/verifyToken';
import { SareeController } from './saree.controller';
import {
  createSareeValidationSchema,
  updateSareeValidationSchema,
} from './saree.validation';

const router = Router();

router.get('/', SareeController.getAllSarees);
router.get('/:id', SareeController.getSareeById);

router.post(
  '/',
  verifyToken,
  verifyAdmin,
  validateRequest(createSareeValidationSchema),
  SareeController.createSaree,
);

router.patch(
  '/:id',
  verifyToken,
  verifyAdmin,
  validateRequest(updateSareeValidationSchema),
  SareeController.updateSaree,
);

router.delete('/:id', verifyToken, verifyAdmin, SareeController.deleteSaree);

export const SareeRoutes = router;
