import { Types } from 'mongoose';
import { Order } from '../order/order.model';
import { Saree } from '../saree/saree.model';
import type { TUserRole } from '../user/user.interface';
import { User } from '../user/user.model';

export const PAID_ORDER_MATCH = {
  $or: [
    { paymentStatus: 'paid' },
    { orderStatus: { $in: ['Paid', 'Approved', 'Completed'] } },
  ],
};

interface TAggregationTotal {
  _id: null;
  total: number;
}

const getUserDashboardStats = async (userId: string) => {
  const userObjectId = new Types.ObjectId(userId);

  const [totalOrders, pendingOrders, spentResult] = await Promise.all([
    Order.countDocuments({ userId }),
    Order.countDocuments({ userId, orderStatus: 'Pending' }),
    Order.aggregate<TAggregationTotal>([
      {
        $match: {
          userId: userObjectId,
          ...PAID_ORDER_MATCH,
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' },
        },
      },
    ]),
  ]);

  const totalSpent = spentResult[0]?.total ?? 0;

  return {
    role: 'user' as const,
    totalOrders,
    pendingOrders,
    totalSpent,
  };
};

const getAdminDashboardStats = async (role: 'admin' | 'super_admin') => {
  const [revenueResult, totalOrders, pendingOrders, totalSarees, totalUsers] =
    await Promise.all([
      Order.aggregate<TAggregationTotal>([
        { $match: PAID_ORDER_MATCH },
        {
          $group: {
            _id: null,
            total: { $sum: '$totalAmount' },
          },
        },
      ]),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: 'Pending' }),
      Saree.countDocuments(),
      User.countDocuments(),
    ]);

  const totalRevenue = revenueResult[0]?.total ?? 0;

  return {
    role,
    totalRevenue,
    totalOrders,
    pendingOrders,
    totalSarees,
    totalUsers,
  };
};

const getDashboardStats = async (userId: string, role: TUserRole) => {
  if (role === 'admin' || role === 'super_admin') {
    return getAdminDashboardStats(role);
  }
  return getUserDashboardStats(userId);
};

export const StatsService = {
  getDashboardStats,
};
