import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  listProducts,
  readProduct,
  updateProduct,
} from '../controllers/product.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

export const productRouter = Router();

const requireAdmin = [requireAuth, requireRole('ADMIN', 'MANAGER')];

productRouter.get('/', asyncHandler(listProducts));
productRouter.get('/:slug', asyncHandler(readProduct));
productRouter.post('/', ...requireAdmin, asyncHandler(createProduct));
productRouter.patch('/:id', ...requireAdmin, asyncHandler(updateProduct));
productRouter.delete('/:id', ...requireAdmin, asyncHandler(deleteProduct));
