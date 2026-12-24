import type { Request, Response } from 'express';
import AppError from '../../errors/AppError';
import { OrderService } from './order.service';
import {
  myOrdersQueryValidationSchema,
  orderQueryValidationSchema,
  type TUpdateOrderShippingInput,
  type TUpdateOrderStatusInput,
} from './order.validation';

const getAuthenticatedUserId = (req: Request): string => {
  const userId = req.user?.userId;
  if (!userId) {
    throw new AppError(401, 'Unauthorized access');
  }
  return userId;
};

const getMyOrders = async (req: Request, res: Response): Promise<void> => {
  const userId = getAuthenticatedUserId(req);
  const query = await myOrdersQueryValidationSchema.parseAsync(req.query);
  const result = await OrderService.getMyOrders(userId, query);

  res.status(200).json({
    success: true,
    message: 'Orders retrieved successfully',
    meta: result.meta,
    data: result.data,
  });
};

const getAllOrders = async (req: Request, res: Response): Promise<void> => {
  const query = await orderQueryValidationSchema.parseAsync(req.query);
  const result = await OrderService.getAllOrders(query);

  res.status(200).json({
    success: true,
    message: 'Orders retrieved successfully',
    meta: result.meta,
    data: result.data,
  });
};

const updateMyOrderShipping = async (req: Request, res: Response): Promise<void> => {
  const userId = getAuthenticatedUserId(req);
  const orderId = String(req.params.id);
  const result = await OrderService.updateMyOrderShipping(
    orderId,
    userId,
    req.body as TUpdateOrderShippingInput,
  );

  res.status(200).json({
    success: true,
    message: 'Order shipping address updated successfully',
    data: result,
  });
};

const deleteMyOrder = async (req: Request, res: Response): Promise<void> => {
  const userId = getAuthenticatedUserId(req);
  const orderId = String(req.params.id);
  const result = await OrderService.deleteMyOrder(orderId, userId);

  res.status(200).json({
    success: true,
    message: 'Order deleted successfully',
    data: result,
  });
};

const updateOrderStatus = async (req: Request, res: Response): Promise<void> => {
  const orderId = String(req.params.id);
  const { orderStatus } = req.body as TUpdateOrderStatusInput;
  const result = await OrderService.updateOrderStatus(orderId, orderStatus);

  res.status(200).json({
    success: true,
    message: 'Order status updated successfully',
    data: result,
  });
};

export const OrderController = {
  getMyOrders,
  getAllOrders,
  updateMyOrderShipping,
  deleteMyOrder,
  updateOrderStatus,
};
