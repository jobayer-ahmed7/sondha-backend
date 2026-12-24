import { Types } from 'mongoose';

export type TPaymentStatus = 'unpaid' | 'paid' | 'failed';

export type TOrderStatus =
  | 'Pending'
  | 'Paid'
  | 'Approved'
  | 'Completed'
  | 'Cancelled';

export interface IOrderItem {
  sareeId: Types.ObjectId;
  title: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface IShippingAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
}

export interface IOrder {
  userId: Types.ObjectId;
  items: IOrderItem[];
  totalAmount: number;
  paymentStatus: TPaymentStatus;
  transactionId?: string | undefined;
  orderStatus: TOrderStatus;
  shippingAddress: IShippingAddress;
  createdAt?: Date | undefined;
  updatedAt?: Date | undefined;
}
