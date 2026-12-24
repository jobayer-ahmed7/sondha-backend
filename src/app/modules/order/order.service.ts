import AppError from '../../errors/AppError';
import type { TOrderStatus } from './order.interface';
import { Order } from './order.model';
import type {
  TMyOrdersQueryInput,
  TOrderQueryInput,
  TUpdateOrderShippingInput,
} from './order.validation';

export const ALLOWED_STATUS_TRANSITIONS: Record<TOrderStatus, TOrderStatus[]> = {
  Pending: ['Paid', 'Cancelled'],
  Paid: ['Approved', 'Cancelled'],
  Approved: ['Completed', 'Cancelled'],
  Completed: [],
  Cancelled: [],
};

const getMyOrders = async (userId: string, query: TMyOrdersQueryInput) => {
  const { page, limit } = query;
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Order.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments({ userId }),
  ]);

  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

  return {
    meta: {
      page,
      limit,
      total,
      totalPages,
    },
    data,
  };
};

const getAllOrders = async (query: TOrderQueryInput) => {
  const { orderStatus, paymentStatus, page, limit } = query;
  const filter: Record<string, unknown> = {};

  if (orderStatus) {
    filter.orderStatus = orderStatus;
  }

  if (paymentStatus) {
    filter.paymentStatus = paymentStatus;
  }

  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Order.find(filter)
      .populate('userId', 'name email avatarUrl')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

  return {
    meta: {
      page,
      limit,
      total,
      totalPages,
    },
    data,
  };
};

const updateMyOrderShipping = async (
  orderId: string,
  userId: string,
  payload: TUpdateOrderShippingInput,
) => {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  if (order.userId.toString() !== userId) {
    throw new AppError(403, 'You are not authorized to modify this order');
  }

  if (order.orderStatus !== 'Pending') {
    throw new AppError(400, 'Only Pending orders can be updated');
  }

  const { fullName, phone, street, city } = payload.shippingAddress;
  if (fullName !== undefined) order.shippingAddress.fullName = fullName;
  if (phone !== undefined) order.shippingAddress.phone = phone;
  if (street !== undefined) order.shippingAddress.street = street;
  if (city !== undefined) order.shippingAddress.city = city;

  await order.save();
  return order;
};

const deleteMyOrder = async (orderId: string, userId: string) => {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  if (order.userId.toString() !== userId) {
    throw new AppError(403, 'You are not authorized to delete this order');
  }

  if (order.orderStatus !== 'Pending') {
    throw new AppError(400, 'Only Pending orders can be cancelled or deleted');
  }

  const deletedOrder = await Order.findByIdAndDelete(orderId);
  return deletedOrder;
};

const updateOrderStatus = async (orderId: string, nextStatus: TOrderStatus) => {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  const allowedNext = ALLOWED_STATUS_TRANSITIONS[order.orderStatus];
  if (!allowedNext.includes(nextStatus)) {
    throw new AppError(
      400,
      `Invalid order status transition from ${order.orderStatus} to ${nextStatus}`,
    );
  }

  order.orderStatus = nextStatus;
  await order.save();
  return order;
};

export const OrderService = {
  getMyOrders,
  getAllOrders,
  updateMyOrderShipping,
  deleteMyOrder,
  updateOrderStatus,
};
