import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';
import { verifyToken, isAdmin } from '../middlewares/auth';

const router = Router();

// Public routes
router.get('/', ProductController.listProducts);
router.get('/:id', ProductController.getProduct);

// Protected routes (require authentication)
router.post('/', verifyToken, isAdmin, ProductController.createProduct);
router.patch('/:id', verifyToken, isAdmin, ProductController.updateProduct);
router.delete('/:id', verifyToken, isAdmin, ProductController.deleteProduct);
router.patch('/:product_id/categories', verifyToken, isAdmin, ProductController.updateProductCategories);

export default router;