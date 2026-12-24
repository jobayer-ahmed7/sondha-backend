import express, { type Application, type Request, type Response } from 'express';
import cors from 'cors';
import config from './app/config';
import globalErrorHandler from './app/middlewares/globalErrorHandler';
import notFound from './app/middlewares/notFound';
import router from './app/routes';

const app: Application = express();


const envOrigins = config.clientUrl
  ? config.clientUrl
      .split(',')
      .map((url) => url.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  : [];

const allowedOrigins = Array.from(new Set([ ...envOrigins]));

app.use(express.json());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS error: Origin ${origin} not allowed`));
    },
    credentials: true,
  }),
);

// Health check
app.get('/', (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'SondhaStore API is running',
  });
});

// API routes
app.use('/api', router);

// 404 handler
app.use(notFound);

// Global error handler
app.use(globalErrorHandler);

export default app;
