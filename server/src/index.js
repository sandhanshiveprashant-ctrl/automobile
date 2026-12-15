import app from './app.js';
import connectDB from './config/db.js';
import env from './config/env.js';
import logger from './utils/logger.js';

const start = async () => {
  try {
    await connectDB();

    const server = app.listen(env.PORT, () => {
      logger.info(`API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`);
    });

    // graceful shutdown
    const shutdown = (signal) => () => {
      logger.info(`${signal} received — shutting down`);
      server.close(() => process.exit(0));
    };
    process.on('SIGINT', shutdown('SIGINT'));
    process.on('SIGTERM', shutdown('SIGTERM'));
  } catch (error) {
    logger.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection:', reason);
});

start();
