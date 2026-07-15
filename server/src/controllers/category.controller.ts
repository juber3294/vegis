import type { RequestHandler } from 'express';
import { prisma } from '../config/prisma.js';
import { categoryInputSchema } from '../validators/category.schema.js';

export const listCategories: RequestHandler = async (_req, res) => {
  const categories = await prisma.category.findMany({
    where: { status: 'VISIBLE' },
    orderBy: { sortOrder: 'asc' },
    include: { _count: { select: { products: true } } },
  });

  res.json({
    data: categories.map((category) => ({
      key: category.slug,
      name: category.name,
      count: category._count.products,
    })),
  });
};

export const createCategory: RequestHandler = async (req, res) => {
  const input = categoryInputSchema.parse(req.body);
  const created = await prisma.category.create({ data: input });
  res.status(201).json({ data: created });
};
