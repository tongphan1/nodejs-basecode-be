import { Router } from 'express';
import { loginUser, logoutUser, refreshToken, registerUser } from '../controllers/auth.controllers';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();
router.post('/login', loginUser);
router.post('/refresh-token', authenticate, refreshToken);
router.post('/logout', authenticate, logoutUser);
router.post('/register', registerUser);
export default router;
