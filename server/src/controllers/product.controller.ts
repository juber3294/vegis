import type { RequestHandler } from 'express';
import { prisma } from '../config/prisma.js';
import { productInputSchema, productQuerySchema } from '../validators/product.schema.js';
import { toApiProduct } from '../services/productMapper.js';

const productInclude = {
  category: true,
  images: true,
  variants: { include: { inventory: true } },
} as const;

export const listProducts: RequestHandler = async (req, res) => {
  const query = productQuerySchema.parse(req.query);

  const where = {
    status: 'ACTIVE' as const,
    ...(query.category && query.category !== 'all'
      ? {
          OR: [
            { category: { slug: query.category } },
            ...(query.category === 'organic' ? [{ organic: true }] : []),
          ],
        }
      : {}),
    ...(query.organic ? { organic: true } : {}),
    ...(query.seasonal ? { seasonal: true } : {}),
  };

  const records = await prisma.product.findMany({ where, include: productInclude });
  let mapped = records.map(toApiProduct);

  if (query.available) {
    mapped = mapped.filter((product) => product.variants.some((variant) => variant.stock > 0));
  }

  if (query.sort === 'price-low') mapped = [...mapped].sort((a, b) => a.variants[0].price - b.variants[0].price);
  if (query.sort === 'price-high') mapped = [...mapped].sort((a, b) => b.variants[0].price - a.variants[0].price);
  if (query.sort === 'discount') mapped = [...mapped].sort((a, b) => b.discount - a.discount);

  const total = mapped.length;
  const start = (query.page - 1) * query.pageSize;
  const page = mapped.slice(start, start + query.pageSize);

  res.json({ data: page, meta: { page: query.page, pageSize: query.pageSize, total, totalPages: Math.ceil(total / query.pageSize) } });
};

export const readProduct: RequestHandler<{ slug: string }> = async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { slug: req.params.slug },
    include: productInclude,
  });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  return res.json({ data: toApiProduct(product) });
};

export const createProduct: RequestHandler = async (req, res) => {
  const input = productInputSchema.parse(req.body);

  const created = await prisma.product.create({
    data: {
      name: input.name,
      slug: input.slug,
      categoryId: input.categoryId,
      description: input.description,
      organic: input.organic,
      seasonal: input.seasonal,
      freshArrival: input.freshArrival,
      status: input.status,
      nutrition: input.nutrition,
      benefits: input.benefits,
      delivery: input.delivery,
      images: { create: input.images.map((url, index) => ({ url, sortOrder: index })) },
      variants: {
        create: input.variants.map((variant) => ({
          weight: variant.weight,
          price: variant.price,
          oldPrice: variant.oldPrice,
          inventory: { create: { stock: variant.stock } },
        })),
      },
    },
    include: productInclude,
  });

  res.status(201).json({ data: toApiProduct(created) });
};

export const updateProduct: RequestHandler<{ id: string }> = async (req, res) => {
  const input = productInputSchema.partial().parse(req.body);
  const { variants, images, ...productFields } = input;

  const updated = await prisma.$transaction(async (tx) => {
    await tx.product.update({ where: { id: req.params.id }, data: productFields });

    if (images) {
      await tx.productImage.deleteMany({ where: { productId: req.params.id } });
      await tx.productImage.createMany({
        data: images.map((url, index) => ({ productId: req.params.id, url, sortOrder: index })),
      });
    }

    if (variants) {
      for (const variant of variants) {
        const variantRecord = await tx.productVariant.upsert({
          where: { productId_weight: { productId: req.params.id, weight: variant.weight } },
          update: { price: variant.price, oldPrice: variant.oldPrice },
          create: {
            productId: req.params.id,
            weight: variant.weight,
            price: variant.price,
            oldPrice: variant.oldPrice,
          },
        });
        await tx.inventory.upsert({
          where: { variantId: variantRecord.id },
          update: { stock: variant.stock },
          create: { variantId: variantRecord.id, stock: variant.stock },
        });
      }
    }

    return tx.product.findUniqueOrThrow({ where: { id: req.params.id }, include: productInclude });
  });

  res.json({ data: toApiProduct(updated) });
};

export const deleteProduct: RequestHandler<{ id: string }> = async (req, res) => {
  await prisma.product.update({ where: { id: req.params.id }, data: { status: 'DISABLED' } });
  res.status(204).send();
};
