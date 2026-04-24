import { Router } from 'express';
import * as storeController from '../controllers/store.controller';
import { validate } from '../middleware/validate';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { createProductSchema, updateProductSchema, createOrderSchema } from '../validations/store.validation';
import { UserRole } from '../types';

const router = Router();

// Products (public read, admin write)
router.get('/products', storeController.getProducts);
router.get('/products/:id', storeController.getProductById);
router.post('/products', authenticate, authorize([UserRole.admin]), validate(createProductSchema), storeController.createProduct);
router.put('/products/:id', authenticate, authorize([UserRole.admin]), validate(updateProductSchema), storeController.updateProduct);
router.delete('/products/:id', authenticate, authorize([UserRole.admin]), storeController.deleteProduct);

// Orders (guest checkout supported for creation)
router.post('/orders', validate(createOrderSchema), storeController.createOrder);
router.get('/orders', authenticate, storeController.getOrders);
router.get('/orders/:id', authenticate, storeController.getOrderById);

export default router;

