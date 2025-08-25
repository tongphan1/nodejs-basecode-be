import { Router } from 'express';
import { deleteUser, getCurrentUser, getUserById, getUsers } from '../controllers/user.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);
router.get('/me', getCurrentUser);
router.get('/:id', getUserById);
router.get('/', getUsers);
router.delete('/:id', deleteUser);

export default router;
