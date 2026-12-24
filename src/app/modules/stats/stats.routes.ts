import { Router } from 'express';
import verifyToken from '../../middlewares/verifyToken';
import { StatsController } from './stats.controller';

const router = Router();

router.get('/dashboard', verifyToken, StatsController.getDashboardStats);

export const StatsRoutes = router;
