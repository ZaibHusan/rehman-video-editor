import http from 'node:http';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { configureCloudinary } from './config/cloudinary.js';
import { connectDB } from './config/db.js';
import { initSocket } from './config/socket.js';
import analyticsRoutes from './routes/analytics.routes.js';
import authRoutes from './routes/auth.routes.js';
import cmsRoutes from './routes/cms.routes.js';
import financeRoutes from './routes/finance.routes.js';
import { seedInitialData } from './services/seed.service.js';

dotenv.config();

function validateRequiredEnv() {
  const required = ['MONGO_URI', 'JWT_SECRET'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`[ENV] Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
}

function buildCorsOriginChecker() {
  const rawOrigins = [process.env.FRONTEND_URL, process.env.ADMIN_URL].filter(Boolean);
  const allowedSet = new Set();

  for (const origin of rawOrigins) {
    const clean = origin.replace(/\/+$/, '');
    allowedSet.add(clean);
    if (clean.includes('://www.')) {
      allowedSet.add(clean.replace('://www.', '://'));
    } else {
      allowedSet.add(clean.replace('://', '://www.'));
    }
  }

  return (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedSet.has(origin)) return callback(null, true);

    if (process.env.NODE_ENV !== 'production') {
      const isDevLocalOrLan =
        /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/i.test(
          origin
        );
      if (isDevLocalOrLan) return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS policy'));
  };
}

validateRequiredEnv();
configureCloudinary();

const app = express();
const corsOriginChecker = buildCorsOriginChecker();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(
  cors({
    origin: corsOriginChecker,
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
app.use(cookieParser());
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Rehman Portfolio API healthy.',
    data: { uptime: Math.round(process.uptime()) },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/cms', cmsRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/finance', financeRoutes);

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Requested API route not found.',
  });
});

// Global Production-Safe Error Handler
app.use((err, _req, res, _next) => {
  const isProd = process.env.NODE_ENV === 'production';
  const statusCode = err.statusCode || (err.name === 'MulterError' ? 400 : 500);
  if (!isProd) {
    console.error('[API Error]:', err.message);
  }
  res.status(statusCode).json({
    success: false,
    message:
      isProd && statusCode === 500
        ? 'An unexpected server error occurred.'
        : err.message || 'Server error.',
  });
});

async function bootstrap() {
  await connectDB();
  await seedInitialData();

  const port = Number(process.env.PORT) || 9000;
  const server = http.createServer(app);
  initSocket(server, corsOriginChecker);

  server.listen(port, () => {
    console.log(`[Server] Rehman Portfolio API listening on http://localhost:${port}`);
  });
}

bootstrap().catch((err) => {
  console.error('[Bootstrap Error]:', err);
  process.exit(1);
});
