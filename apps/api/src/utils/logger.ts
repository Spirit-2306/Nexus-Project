function formatTimestamp(): string {
  return new Date().toISOString();
}

export const logger = {
  info(message: string, ...args: unknown[]): void {
    console.log(`[${formatTimestamp()}] [INFO] ${message}`, ...args);
  },

  warn(message: string, ...args: unknown[]): void {
    console.warn(`[${formatTimestamp()}] [WARN] ${message}`, ...args);
  },

  error(message: string, ...args: unknown[]): void {
    console.error(`[${formatTimestamp()}] [ERROR] ${message}`, ...args);
  },
};
