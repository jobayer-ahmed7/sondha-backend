import { Router } from 'express';
import validateRequest from '../../middlewares/validateRequest';
import verifyAdmin from '../../middlewares/verifyAdmin';
import verifyToken from '../../middlewares/verifyToken';
import { OrderController } from './order.controller';
import {
  updateOrderShippingSchema,
  updateOrderStatusSchema,
} from './order.validation';

const router = Router();

router.get('/my-orders', verifyToken, OrderController.getMyOrders);

router.get('/', verifyToken, verifyAdmin, OrderController.getAllOrders);

router.patch(
  '/:id/status',
  verifyToken,
  verifyAdmin,
  validateRequest(updateOrderStatusSchema),
  OrderController.updateOrderStatus,
);

router.patch(
  '/:id',
  verifyToken,
  validateRequest(updateOrderShippingSchema),
  OrderController.updateMyOrderShipping,
);

router.delete('/:id', verifyToken, OrderController.deleteMyOrder);

export const OrderRoutes = router;
