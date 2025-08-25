import { Router } from 'express';
import authRoutes from './auth.route';
import userRoutes from './user.route';
import orderRoutes from './order.route';

const router = Router();

// API Routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/orders', orderRoutes);

export default router;
