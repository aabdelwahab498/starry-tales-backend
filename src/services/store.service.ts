import { prisma } from '../config/database';
import { ApiError } from '../middleware/error-handler';
import { CreateProductInput, UpdateProductInput, CreateOrderInput } from '../validations/store.validation';

// Products
export async function createProduct(data: CreateProductInput) {
  return prisma.product.create({ data });
}

export async function getProducts() {
  return prisma.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getProductById(id: string) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    const error = new Error('Product not found') as ApiError;
    error.statusCode = 404;
    throw error;
  }
  return product;
}

export async function updateProduct(id: string, data: UpdateProductInput) {
  await getProductById(id);
  return prisma.product.update({ where: { id }, data });
}

export async function deleteProduct(id: string) {
  await getProductById(id);
  await prisma.product.update({ where: { id }, data: { isActive: false } });
  return { message: 'Product deleted successfully' };
}

// Orders
export async function createOrder(data: CreateOrderInput) {
  const products = await prisma.product.findMany({
    where: { id: { in: data.items.map((i) => i.productId) } },
  });

  if (products.length !== data.items.length) {
    const error = new Error('Some products not found') as ApiError;
    error.statusCode = 404;
    throw error;
  }

  let total = 0;
  const orderItems = [];

  for (const item of data.items) {
    const product = products.find((p: typeof products[0]) => p.id === item.productId)!;
    if (product.stock < item.quantity) {
      const error = new Error(`Insufficient stock for ${(product.name as Record<string, string>).en}`) as ApiError;
      error.statusCode = 400;
      throw error;
    }
    total += Number(product.price) * item.quantity;
    orderItems.push({
      productId: item.productId,
      quantity: item.quantity,
      price: product.price,
    });
  }

  const order = await prisma.order.create({
    data: {
      total,
      currency: data.currency || 'EGP',
      userId: data.userId || null,
      guestEmail: data.guestEmail || null,
      guestName: data.guestName || null,
      guestPhone: data.guestPhone || null,
      orderItems: {
        create: orderItems,
      },
    },
    include: { orderItems: true },
  });

  // Reduce stock
  for (const item of data.items) {
    await prisma.product.update({
      where: { id: item.productId },
      data: { stock: { decrement: item.quantity } },
    });
  }

  return order;
}

export async function getOrders(userId?: string) {
  const where = userId ? { userId } : {};
  return prisma.order.findMany({
    where,
    include: { orderItems: { include: { product: true } } },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getOrderById(id: string) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: { orderItems: { include: { product: true } } },
  });

  if (!order) {
    const error = new Error('Order not found') as ApiError;
    error.statusCode = 404;
    throw error;
  }

  return order;
}

