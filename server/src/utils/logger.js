const timestamp = () => new Date().toISOString();

const log = (level, args) => {
  const fn = level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;
  fn(`[${timestamp()}] ${level.toUpperCase()}`, ...args);
};

/** Tiny dependency-free leveled logger. */
const logger = {
  info: (...args) => log('info', args),
  warn: (...args) => log('warn', args),
  error: (...args) => log('error', args),
  debug: (...args) => {
    if (process.env.NODE_ENV !== 'production') log('debug', args);
  },
};

export default logger;
