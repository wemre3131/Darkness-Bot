const levels = {
  info: '\x1b[36mINFO\x1b[0m',
  warn: '\x1b[33mWARN\x1b[0m',
  error: '\x1b[31mERROR\x1b[0m',
  success: '\x1b[32mOK\x1b[0m',
};

function stamp() {
  return new Date().toISOString();
}

export const logger = {
  info: (...args) => console.log(`[${stamp()}] [${levels.info}]`, ...args),
  warn: (...args) => console.warn(`[${stamp()}] [${levels.warn}]`, ...args),
  error: (...args) => console.error(`[${stamp()}] [${levels.error}]`, ...args),
  success: (...args) => console.log(`[${stamp()}] [${levels.success}]`, ...args),
};
