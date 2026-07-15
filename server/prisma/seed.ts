import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const categories = [
  { key: 'leafy', name: 'Leafy', sortOrder: 0 },
  { key: 'root', name: 'Root', sortOrder: 1 },
  { key: 'fruit', name: 'Fruit Veg', sortOrder: 2 },
  { key: 'potato', name: 'Potato', sortOrder: 3 },
  { key: 'onion', name: 'Onion', sortOrder: 4 },
  { key: 'garlic', name: 'Garlic', sortOrder: 5 },
  { key: 'seasonal', name: 'Seasonal', sortOrder: 6 },
  { key: 'organic', name: 'Organic', sortOrder: 7 },
] as const;

const products = [
  {
    slug: 'organic-spinach-bunch',
    name: 'Organic Spinach Bunch',
    category: 'leafy',
    images: [img('photo-1576045057995-568f588f82fb'), img('photo-1515543237350-b3eea1ec8082')],
    organic: true,
    seasonal: false,
    freshArrival: true,
    rating: 4.8,
    reviewsCount: 164,
    description: 'Tender spinach leaves harvested early morning and packed for same-day freshness.',
    nutrition: ['Iron rich', 'Vitamin K', 'Low calorie'],
    benefits: ['Great for soups and parathas', 'Naturally grown', 'Washed and sorted'],
    delivery: 'Delivery in 2-4 hours in serviceable areas.',
    variants: [
      { weight: '250 g', price: 32, oldPrice: 40, stock: 42 },
      { weight: '500 g', price: 58, oldPrice: 72, stock: 23 },
    ],
  },
  {
    slug: 'farm-fresh-tomatoes',
    name: 'Farm Fresh Tomatoes',
    category: 'fruit',
    images: [img('photo-1592841200221-a6898f307baa'), img('photo-1518977676601-b53f82aba655')],
    organic: false,
    seasonal: true,
    freshArrival: true,
    rating: 4.7,
    reviewsCount: 238,
    description: 'Juicy red tomatoes for curries, salads and sauces, sourced direct from partner farms.',
    nutrition: ['Lycopene', 'Vitamin C', 'Hydrating'],
    benefits: ['Naturally ripened', 'Firm texture', 'Daily market pricing'],
    delivery: 'Same-day delivery available before 8 PM.',
    variants: [
      { weight: '500 g', price: 35, oldPrice: 43, stock: 65 },
      { weight: '1 kg', price: 62, oldPrice: 76, stock: 51 },
    ],
  },
  {
    slug: 'premium-potatoes',
    name: 'Premium Potatoes',
    category: 'potato',
    images: [img('photo-1518977676601-b53f82aba655'), img('photo-1506806732259-39c2d0268443')],
    organic: false,
    seasonal: false,
    freshArrival: false,
    rating: 4.6,
    reviewsCount: 121,
    description: 'Clean graded potatoes with consistent size for daily cooking and bulk family needs.',
    nutrition: ['Potassium', 'Carbohydrates', 'Vitamin B6'],
    benefits: ['Long shelf life', 'Uniform grade', 'Value pack available'],
    delivery: 'Heavy bags delivered safely with reinforced packing.',
    variants: [
      { weight: '1 kg', price: 38, oldPrice: 43, stock: 90 },
      { weight: '5 kg', price: 178, oldPrice: 205, stock: 22 },
    ],
  },
  {
    slug: 'red-onion-basket',
    name: 'Red Onion Basket',
    category: 'onion',
    images: [img('photo-1618512496248-a07fe83aa8cb'), img('photo-1508747703725-719777637510')],
    organic: false,
    seasonal: false,
    freshArrival: false,
    rating: 4.5,
    reviewsCount: 98,
    description: 'Sharp, flavorful red onions for tadka, salads and everyday kitchen prep.',
    nutrition: ['Antioxidants', 'Fiber', 'Vitamin C'],
    benefits: ['Dry outer skin', 'Sorted bulbs', 'Budget friendly'],
    delivery: 'Available for morning and evening slots.',
    variants: [
      { weight: '1 kg', price: 44, oldPrice: 49, stock: 75 },
      { weight: '3 kg', price: 125, oldPrice: 140, stock: 30 },
    ],
  },
  {
    slug: 'baby-carrots',
    name: 'Baby Carrots',
    category: 'root',
    images: [img('photo-1445282768818-728615cc910a'), img('photo-1598170845058-32b9d6a5da37')],
    organic: true,
    seasonal: true,
    freshArrival: true,
    rating: 4.9,
    reviewsCount: 142,
    description: 'Sweet baby carrots with crisp bite, ideal for salads, snacks and lunch boxes.',
    nutrition: ['Beta carotene', 'Vitamin A', 'Fiber'],
    benefits: ['Kid friendly', 'Ready to cook', 'Organic lot'],
    delivery: 'Ships in breathable produce packs.',
    variants: [
      { weight: '250 g', price: 45, oldPrice: 58, stock: 28 },
      { weight: '500 g', price: 82, oldPrice: 104, stock: 16 },
    ],
  },
  {
    slug: 'garlic-pods',
    name: 'Garlic Pods',
    category: 'garlic',
    images: [img('photo-1540148426945-6cf22a6b2383'), img('photo-1508747703725-719777637510')],
    organic: false,
    seasonal: false,
    freshArrival: true,
    rating: 4.4,
    reviewsCount: 83,
    description: 'Strong aroma garlic pods, cleaned and packed for quick kitchen use.',
    nutrition: ['Allicin', 'Manganese', 'Vitamin B6'],
    benefits: ['Bold flavor', 'Hand sorted', 'Pantry staple'],
    delivery: 'Delivered in dry packs to protect shelf life.',
    variants: [
      { weight: '250 g', price: 55, oldPrice: 65, stock: 48 },
      { weight: '500 g', price: 104, oldPrice: 122, stock: 25 },
    ],
  },
  {
    slug: 'alphonso-mango-box',
    name: 'Alphonso Mango Box',
    category: 'fruit',
    images: [img('photo-1553279768-865429fa0078'), img('photo-1601493700631-2b16ec4b4716')],
    organic: false,
    seasonal: true,
    freshArrival: true,
    rating: 4.9,
    reviewsCount: 204,
    description: 'Sweet seasonal mangoes selected by size, aroma and ripeness for premium fruit orders.',
    nutrition: ['Vitamin A', 'Vitamin C', 'Natural sugars'],
    benefits: ['Seasonal lot', 'Gift-ready box', 'Ripeness graded'],
    delivery: 'Delivered in protective fruit boxes.',
    variants: [
      { weight: '3 pcs', price: 249, oldPrice: 299, stock: 34 },
      { weight: '6 pcs', price: 469, oldPrice: 559, stock: 18 },
    ],
  },
  {
    slug: 'banana-dozen',
    name: 'Banana Dozen',
    category: 'fruit',
    images: [img('photo-1603833665858-e61d17a86224'), img('photo-1528825871115-3581a5387919')],
    organic: false,
    seasonal: false,
    freshArrival: false,
    rating: 4.6,
    reviewsCount: 176,
    description: 'Everyday bananas sorted for consistent ripeness, ideal for breakfast and smoothies.',
    nutrition: ['Potassium', 'Vitamin B6', 'Fiber'],
    benefits: ['Ripeness controlled', 'Family pack', 'Budget friendly'],
    delivery: 'Packed separately from heavy vegetables.',
    variants: [
      { weight: '6 pcs', price: 48, oldPrice: 52, stock: 80 },
      { weight: '12 pcs', price: 92, oldPrice: 100, stock: 46 },
    ],
  },
  {
    slug: 'royal-gala-apples',
    name: 'Royal Gala Apples',
    category: 'fruit',
    images: [img('photo-1567306226416-28f0efdc88ce'), img('photo-1570913149827-d2ac84ab3f9a')],
    organic: true,
    seasonal: false,
    freshArrival: true,
    rating: 4.7,
    reviewsCount: 132,
    description: 'Crisp apples with bright color and balanced sweetness for premium fruit baskets.',
    nutrition: ['Fiber', 'Vitamin C', 'Antioxidants'],
    benefits: ['Wax-free batch', 'Crunchy texture', 'Premium grade'],
    delivery: 'Handled with soft-pack protection.',
    variants: [
      { weight: '500 g', price: 145, oldPrice: 169, stock: 39 },
      { weight: '1 kg', price: 275, oldPrice: 319, stock: 21 },
    ],
  },
];

async function main() {
  const categoryIdByKey = new Map<string, string>();

  for (const category of categories) {
    const record = await prisma.category.upsert({
      where: { slug: category.key },
      update: { name: category.name, sortOrder: category.sortOrder },
      create: { slug: category.key, name: category.name, sortOrder: category.sortOrder },
    });
    categoryIdByKey.set(category.key, record.id);
  }

  for (const product of products) {
    const categoryId = categoryIdByKey.get(product.category);
    if (!categoryId) throw new Error(`Unknown category key: ${product.category}`);

    const shared = {
      name: product.name,
      categoryId,
      organic: product.organic,
      seasonal: product.seasonal,
      freshArrival: product.freshArrival,
      rating: product.rating,
      reviewsCount: product.reviewsCount,
      description: product.description,
      nutrition: product.nutrition,
      benefits: product.benefits,
      delivery: product.delivery,
      status: 'ACTIVE' as const,
    };

    const record = await prisma.product.upsert({
      where: { slug: product.slug },
      update: shared,
      create: { slug: product.slug, ...shared },
    });

    await prisma.productImage.deleteMany({ where: { productId: record.id } });
    await prisma.productImage.createMany({
      data: product.images.map((url, index) => ({ productId: record.id, url, sortOrder: index })),
    });

    for (const variant of product.variants) {
      const variantRecord = await prisma.productVariant.upsert({
        where: { productId_weight: { productId: record.id, weight: variant.weight } },
        update: { price: variant.price, oldPrice: variant.oldPrice },
        create: {
          productId: record.id,
          weight: variant.weight,
          price: variant.price,
          oldPrice: variant.oldPrice,
        },
      });

      await prisma.inventory.upsert({
        where: { variantId: variantRecord.id },
        update: { stock: variant.stock },
        create: { variantId: variantRecord.id, stock: variant.stock, threshold: 10 },
      });
    }
  }

  const adminPassword = await bcrypt.hash('Admin@123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@vegis.local' },
    update: {},
    create: {
      name: 'Vegis Admin',
      email: 'admin@vegis.local',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  console.log(`Seeded ${categories.length} categories, ${products.length} products, and 1 admin user.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
