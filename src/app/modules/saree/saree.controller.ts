import type { Request, Response } from 'express';
import { SareeService } from './saree.service';
import {
  sareeQueryValidationSchema,
  type TCreateSareeInput,
  type TUpdateSareeInput,
} from './saree.validation';

const getAllSarees = async (req: Request, res: Response): Promise<void> => {
  const query = await sareeQueryValidationSchema.parseAsync(req.query);
  const result = await SareeService.getAllSarees(query);

  res.status(200).json({
    success: true,
    message: 'Sarees retrieved successfully',
    meta: result.meta,
    data: result.data,
  });
};

const getSareeById = async (req: Request, res: Response): Promise<void> => {
  const id = String(req.params.id);
  const result = await SareeService.getSareeById(id);

  res.status(200).json({
    success: true,
    message: 'Saree retrieved successfully',
    data: result,
  });
};

const createSaree = async (req: Request, res: Response): Promise<void> => {
  const result = await SareeService.createSaree(req.body as TCreateSareeInput);

  res.status(201).json({
    success: true,
    message: 'Saree created successfully',
    data: result,
  });
};

const updateSaree = async (req: Request, res: Response): Promise<void> => {
  const id = String(req.params.id);
  const result = await SareeService.updateSaree(id, req.body as TUpdateSareeInput);

  res.status(200).json({
    success: true,
    message: 'Saree updated successfully',
    data: result,
  });
};

const deleteSaree = async (req: Request, res: Response): Promise<void> => {
  const id = String(req.params.id);
  const result = await SareeService.deleteSaree(id);

  res.status(200).json({
    success: true,
    message: 'Saree deleted successfully',
    data: result,
  });
};

export const SareeController = {
  getAllSarees,
  getSareeById,
  createSaree,
  updateSaree,
  deleteSaree,
};
