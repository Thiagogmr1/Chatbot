const isLoggerEnabled = import.meta.env.VITE_ENABLE_LOGGER === 'true';

export const logger = {
  log: (...args: any[]) => {
    if (isLoggerEnabled) console.log(...args);
  },

  warn: (...args: any[]) => {
    if (isLoggerEnabled) console.warn(...args);
  },

  error: (...args: any[]) => {
    console.error(...args);
  }
};