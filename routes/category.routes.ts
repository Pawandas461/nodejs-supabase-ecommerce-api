import { Router } from 'express';
import { CategoryController } from '../controllers/category.controller';
import { verifyToken , isAdmin } from '../middlewares/auth';
import { upload } from "../middlewares/upload";
const router = Router();

// Public routes
router.get('/', verifyToken, isAdmin, CategoryController.listCategories);
router.get('/:id', verifyToken, isAdmin ,CategoryController.getCategory);

// Protected routes (require authentication)
router.post("/:id/image", upload.single("img"), CategoryController.uploadCategoryImage);
router.post('/', verifyToken, isAdmin, CategoryController.createCategory);
router.patch('/:id', verifyToken, isAdmin, CategoryController.updateCategory);
router.delete('/:id', verifyToken, isAdmin, CategoryController.deleteCategory);

export default router;