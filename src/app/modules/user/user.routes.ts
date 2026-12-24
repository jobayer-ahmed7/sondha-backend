import { Router } from 'express';
import validateRequest from '../../middlewares/validateRequest';
import verifyAdmin from '../../middlewares/verifyAdmin';
import verifySuperAdmin from '../../middlewares/verifySuperAdmin';
import verifyToken from '../../middlewares/verifyToken';
import { UserController } from './user.controller';
import {
  updateUserBlockSchema,
  updateUserRoleSchema,
} from './user.validation';

const router = Router();

router.get('/', verifyToken, verifyAdmin, UserController.getAllUsers);

router.patch(
  '/:id/role',
  verifyToken,
  verifySuperAdmin,
  validateRequest(updateUserRoleSchema),
  UserController.updateUserRole,
);

router.patch(
  '/:id/block',
  verifyToken,
  verifySuperAdmin,
  validateRequest(updateUserBlockSchema),
  UserController.updateUserBlockStatus,
);

export const UserRoutes = router;
