import AppError from '../../errors/AppError';
import { Saree } from './saree.model';
import type {
  TCreateSareeInput,
  TSareeQueryInput,
  TUpdateSareeInput,
} from './saree.validation';

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORT_MAP: Record<TSareeQueryInput['sort'], Record<string, 1 | -1>> = {
  newest: { createdAt: -1 },
  price_asc: { price: 1, createdAt: -1 },
  price_desc: { price: -1, createdAt: -1 },
};

const getAllSarees = async (query: TSareeQueryInput) => {
  const { search, category, fabric, minPrice, maxPrice, sort, page, limit } = query;

  const filter: Record<string, unknown> = {};

  if (search) {
    const searchRegex = { $regex: escapeRegex(search), $options: 'i' };
    filter.$or = [
      { title: searchRegex },
      { description: searchRegex },
      { category: searchRegex },
      { fabric: searchRegex },
      { color: searchRegex },
    ];
  }

  if (category) {
    filter.category = { $regex: `^${escapeRegex(category)}$`, $options: 'i' };
  }

  if (fabric) {
    filter.fabric = { $regex: `^${escapeRegex(fabric)}$`, $options: 'i' };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (minPrice !== undefined) priceFilter.$gte = minPrice;
    if (maxPrice !== undefined) priceFilter.$lte = maxPrice;
    filter.price = priceFilter;
  }

  const sortOption = SORT_MAP[sort];
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Saree.find(filter).sort(sortOption).skip(skip).limit(limit),
    Saree.countDocuments(filter),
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

const getSareeById = async (id: string) => {
  const saree = await Saree.findById(id);
  if (!saree) {
    throw new AppError(404, 'Saree not found');
  }
  return saree;
};

const createSaree = async (payload: TCreateSareeInput) => {
  const saree = await Saree.create(payload);
  return saree;
};

const updateSaree = async (id: string, payload: TUpdateSareeInput) => {
  const saree = await Saree.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });
  if (!saree) {
    throw new AppError(404, 'Saree not found');
  }
  return saree;
};

const deleteSaree = async (id: string) => {
  const saree = await Saree.findByIdAndDelete(id);
  if (!saree) {
    throw new AppError(404, 'Saree not found');
  }
  return saree;
};

export const SareeService = {
  getAllSarees,
  getSareeById,
  createSaree,
  updateSaree,
  deleteSaree,
};
