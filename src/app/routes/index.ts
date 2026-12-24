import { Router } from 'express';
import { AuthRoutes } from '../modules/auth/auth.routes';
import { SareeRoutes } from '../modules/saree/saree.routes';

const router = Router();

const moduleRoutes = [
  {
    path: '/auth',
    route: AuthRoutes,
  },
  {
    path: '/sarees',
    route: SareeRoutes,
  },
];

moduleRoutes.forEach(({ path, route }) => {
  router.use(path, route);
});

export default router;
