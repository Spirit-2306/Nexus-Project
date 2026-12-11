import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import routes from './routes';
import { errorHandler } from './middleware/errorHandler';
import { config } from './config';
import { logger } from './utils/logger';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: '*',
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

// Rate limiting for authentication routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: 'Too many login attempts, please try again later' },
});
app.use('/api/v1/auth', authLimiter);

// Health check
app.get(['/health', '/api/v1/health'], (_req, res) => {
  res.json({ status: 'ok', service: 'nexus-api', timestamp: new Date().toISOString() });
});

// Main API routes
app.use('/api/v1', routes);

// Global Error Handler
app.use(errorHandler);

const PORT = config.port;

app.listen(PORT, () => {
  logger.info(`NEXUS API server running on port ${PORT} [${config.nodeEnv}]`);
});

export default app;
