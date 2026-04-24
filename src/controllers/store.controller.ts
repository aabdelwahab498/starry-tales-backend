import { Request, Response } from 'express';
import { AuthenticatedRequest } from '../types';
import * as storeService from '../services/store.service';
import { CreateProductInput, UpdateProductInput, CreateOrderInput } from '../validations/store.validation';

// Products
export async function createProduct(req: AuthenticatedRequest, res: Response) {
  const data = req.body as CreateProductInput;
  const product = await storeService.createProduct(data);
  res.status(201).json({ success: true, data: product });
}

export async function getProducts(_req: Request, res: Response) {
  const products = await storeService.getProducts();
  res.status(200).json({ success: true, data: products });
}

export async function getProductById(req: Request, res: Response) {
  const { id } = req.params;
  const product = await storeService.getProductById(id);
  res.status(200).json({ success: true, data: product });
}

export async function updateProduct(req: Request, res: Response) {
  const { id } = req.params;
  const data = req.body as UpdateProductInput;
  const product = await storeService.updateProduct(id, data);
  res.status(200).json({ success: true, data: product });
}

export async function deleteProduct(req: Request, res: Response) {
  const { id } = req.params;
  const result = await storeService.deleteProduct(id);
  res.status(200).json({ success: true, data: result });
}

// Orders
export async function createOrder(req: Request, res: Response) {
  const data = req.body as CreateOrderInput;
  const order = await storeService.createOrder(data);
  res.status(201).json({ success: true, data: order });
}

export async function getOrders(req: AuthenticatedRequest, res: Response) {
  const userId = req.user?.id;
  const orders = await storeService.getOrders(userId);
  res.status(200).json({ success: true, data: orders });
}

export async function getOrderById(req: Request, res: Response) {
  const { id } = req.params;
  const order = await storeService.getOrderById(id);
  res.status(200).json({ success: true, data: order });
}

