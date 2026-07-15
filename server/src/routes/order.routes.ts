import { Router } from 'express';

export const orderRouter = Router();

orderRouter.post('/', (_req, res) => res.status(201).json({ orderNumber: 'ORD-DEMO', status: 'Processing' }));
