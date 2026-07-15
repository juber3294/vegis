import { Router } from 'express';
import { createCategory, listCategories } from '../controllers/category.controller.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

export const categoryRouter = Router();

categoryRouter.get('/', asyncHandler(listCategories));
categoryRouter.post('/', requireAuth, requireRole('ADMIN', 'MANAGER'), asyncHandler(createCategory));
