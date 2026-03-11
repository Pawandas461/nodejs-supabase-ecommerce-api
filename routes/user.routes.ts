import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { verifyToken, isAdmin } from '../middlewares/auth';

const router = Router();

// Public routes
router.post('/', UserController.createUser);

// Protected routes (require authentication)
router.get('/', verifyToken, isAdmin, UserController.listUsers);
router.get('/:id', verifyToken, isAdmin, UserController.getUser);
router.patch('/:id', verifyToken, isAdmin, UserController.updateUser);
router.delete('/:id', verifyToken, isAdmin, UserController.deleteUser);

export default router;