import { Router } from 'express';

export const cartRouter = Router();

cartRouter.get('/', (_req, res) => res.json({ items: [] }));
cartRouter.post('/', (_req, res) => res.status(201).json({ message: 'Cart item saved' }));
