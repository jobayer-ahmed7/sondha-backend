import { Schema, model } from 'mongoose';
import { IOrder, IOrderItem, IShippingAddress } from './order.interface';

const orderItemSchema = new Schema<IOrderItem>(
  {
    sareeId: {
      type: Schema.Types.ObjectId,
      ref: 'Saree',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false },
);

const shippingAddressSchema = new Schema<IShippingAddress>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    street: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      required: true,
      trim: true,
    }
  },
  { _id: false },
);

const orderSchema = new Schema<IOrder>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid', 'failed'],
      default: 'unpaid',
    },
    transactionId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },
    orderStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Approved', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    shippingAddress: {
      type: shippingAddressSchema,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1 });

export const Order = model<IOrder>('Order', orderSchema);
