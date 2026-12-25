import 'dotenv/config';
import mongoose from 'mongoose';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { hosted, missingConfiguration, parseOriginList } from './config/runtime.js';
import express from 'express';
import { configureCloudinary } from './config/cloudinary.js';
import { connectDB } from './config/db.js';
import analyticsRoutes from './routes/analytics.routes.js';
import authRoutes from './routes/auth.routes.js';
import cmsRoutes from './routes/cms.routes.js';
import financeRoutes from './routes/finance.routes.js';
import { seedInitialData } from './services/seed.service.js';

// Share one cold start across concurrent requests. Clear in-flight state
// once settled so a dropped or failed connection can recover cleanly.
let initializing = null;
export function ensureDatabase() {
  if (mongoose.connection.readyState === 1 && !initializing) {
    return Promise.resolve();
  }
  if (!initializing) {
    initializing = connectDB()
      .then(seedInitialData)
      .finally(() => {
        initializing = null;
      });
  }
  return initializing;
}

function buildCorsOriginChecker() {
  const rawOrigins = [
    ...parseOriginList(process.env.FRONTEND_URL),
    ...parseOriginList(process.env.ADMIN_URL),
  ];
  const allowedSet = new Set();

  for (const clean of rawOrigins) {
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

    if (!hosted) {
      const isDevLocalOrLan =
        /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/i.test(
          origin
        );
      if (isDevLocalOrLan) return callback(null, true);
    }

    return callback(Object.assign(new Error('Origin not allowed.'), { statusCode: 403 }));
  };
}

configureCloudinary();

const app = express();
export const corsOriginChecker = buildCorsOriginChecker();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'private, no-store');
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
if (!hosted) app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

const startupMissing = missingConfiguration();
if (startupMissing.length) {
  console.error('[ENV] Missing or invalid settings:', startupMissing.join(', '));
}

app.use((_req, res, next) => {
  if (missingConfiguration().length) {
    return res.status(503).json({ success: false, message: 'Backend configuration is incomplete.' });
  }
  return next();
});

app.use('/api/auth', authRoutes);
app.use(async (_req, res, next) => {
  try {
    await ensureDatabase();
  } catch (error) {
    console.error('[DB] Initialization failed:', error.name, error.code);
    return res.status(503).json({ success: false, message: 'Database unavailable. Please try again.' });
  }
  return next();
});

app.get(['/', '/health', '/api/health'], (_req, res) => {
  res.json({ success: true, message: 'Rehman Portfolio API healthy.' });
});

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
  const isProd = hosted;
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

export default app;
