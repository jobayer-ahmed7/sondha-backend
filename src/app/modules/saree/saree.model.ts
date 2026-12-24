import { Schema, model } from 'mongoose';
import { ISaree } from './saree.interface';

const sareeSchema = new Schema<ISaree>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    fabric: {
      type: String,
      required: true,
      trim: true,
    },
    color: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
    },
    imageUrl: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

sareeSchema.index({ category: 1 });
sareeSchema.index({ fabric: 1 });
sareeSchema.index({ price: 1 });
sareeSchema.index({ createdAt: -1 });
sareeSchema.index({ title: 'text', description: 'text' });

export const Saree = model<ISaree>('Saree', sareeSchema);
