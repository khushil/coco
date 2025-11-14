/**
 * Structured logger with JSON format
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  timestamp: string;
  event: string;
  data?: Record<string, unknown>;
  error?: Error;
}

class Logger {
  private isDevelopment = import.meta.env.MODE === 'development';

  private log(level: LogLevel, event: string, data?: Record<string, unknown>, error?: Error): void {
    const entry: LogEntry = {
      level,
      timestamp: new Date().toISOString(),
      event,
      data,
      error,
    };

    const jsonLog = JSON.stringify(entry);

    // In development, also log nicely formatted
    if (this.isDevelopment) {
      const prefix = `[${level.toUpperCase()}] ${event}`;
      if (error) {
        console.error(prefix, data, error);
      } else if (level === 'warn') {
        console.warn(prefix, data);
      } else if (level === 'error') {
        console.error(prefix, data);
      } else {
        console.log(prefix, data);
      }
    } else {
      // In production, log JSON only
      console.log(jsonLog);
    }
  }

  debug(event: string, data?: Record<string, unknown>): void {
    if (this.isDevelopment) {
      this.log('debug', event, data);
    }
  }

  info(event: string, data?: Record<string, unknown>): void {
    this.log('info', event, data);
  }

  warn(event: string, data?: Record<string, unknown>): void {
    this.log('warn', event, data);
  }

  error(event: string, data?: Record<string, unknown>, error?: Error): void {
    this.log('error', event, data, error);
  }
}

export const logger = new Logger();
