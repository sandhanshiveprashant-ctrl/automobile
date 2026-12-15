import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import env from './config/env.js';
import routes from './routes/index.js';
import { globalLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFound } from './middleware/error.middleware.js';

const app = express();

app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(globalLimiter);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get('/api/health', (req, res) =>
  res.json({ success: true, message: 'API healthy', data: { uptime: process.uptime() } })
);

app.use('/api', routes);

// 404 + central error handler (always last)
app.use(notFound);
app.use(errorHandler);

export default app;
