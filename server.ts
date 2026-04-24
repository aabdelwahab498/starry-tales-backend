import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './src/config/env';
import { errorHandler } from './src/middleware/error-handler';
import { ApiError } from './src/middleware/error-handler';

// Routes
import authRoutes from './src/routes/auth.routes';
import storyRoutes from './src/routes/story.routes';
import aiStoryRoutes from './src/routes/ai-story.routes';
import paymentRoutes from './src/routes/payment.routes';
import subscriptionRoutes from './src/routes/subscription.routes';
import storeRoutes from './src/routes/store.routes';
import blogRoutes from './src/routes/blog.routes';
import drawingRoutes from './src/routes/drawing.routes';
import contactRoutes from './src/routes/contact.routes';
import healthRoutes from './src/routes/health.routes';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true,
}));

app.use('/api/health', healthRoutes);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests, please try again later.' },
});
app.use(limiter);

// Stricter rate limit for AI story generation
const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  message: { success: false, error: 'AI story generation limit reached. Please try again later.' },
});

// Logging
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Static files
app.use('/uploads', express.static('uploads'));

// Health check
app.get('/health', (_req, res) => {
  res.status(200).json({ success: true, message: 'Starry Tales API is running' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/ai/stories', aiLimiter, aiStoryRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/store', storeRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/drawings', drawingRoutes);
app.use('/api/contact', contactRoutes);

// 404 handler
app.use((_req, _res, next) => {
  const error = new Error('Route not found') as ApiError;
  error.statusCode = 404;
  next(error);
});

// Global error handler
app.use(errorHandler);

const PORT = parseInt(env.PORT, 10) || 5000;

app.listen(PORT, () => {
  console.log(`🌟 Starry Tales API running on port ${PORT} in ${env.NODE_ENV} mode`);
});

