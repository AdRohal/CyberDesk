/**
 * Logger Utility
 *
 * Centralized logging for the application.
 * Logs are ephemeral and stored in session only.
 */

export type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  timestamp: Date;
  level: LogLevel;
  context: string;
  message: string;
  data?: unknown;
}

class Logger {
  private logs: LogEntry[] = [];
  private maxLogs = 100;

  /**
   * Log a debug message (development only)
   */
  debug(context: string, message: string, data?: unknown) {
    if (import.meta.env.DEV) {
      this.log("debug", context, message, data);
    }
  }

  /**
   * Log an info message
   */
  info(context: string, message: string, data?: unknown) {
    this.log("info", context, message, data);
  }

  /**
   * Log a warning message
   */
  warn(context: string, message: string, data?: unknown) {
    this.log("warn", context, message, data);
  }

  /**
   * Log an error message
   */
  error(context: string, message: string, data?: unknown) {
    this.log("error", context, message, data);
  }

  /**
   * Internal logging method
   */
  private log(level: LogLevel, context: string, message: string, data?: unknown) {
    const entry: LogEntry = {
      timestamp: new Date(),
      level,
      context,
      message,
      data,
    };

    // Add to logs
    this.logs.push(entry);

    // Trim if too many
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Console output
    const prefix = `[${context}]`;
    const styles = {
      debug: "color: #888; font-weight: normal;",
      info: "color: #0066cc; font-weight: normal;",
      warn: "color: #ff9900; font-weight: bold;",
      error: "color: #cc0000; font-weight: bold;",
    };

    if (import.meta.env.DEV) {
      console.log(`%c${prefix} ${message}`, styles[level], data);
    }
  }

  /**
   * Get all logs
   */
  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  /**
   * Get logs filtered by level
   */
  getLogsByLevel(level: LogLevel): LogEntry[] {
    return this.logs.filter((log) => log.level === level);
  }

  /**
   * Get logs filtered by context
   */
  getLogsByContext(context: string): LogEntry[] {
    return this.logs.filter((log) => log.context === context);
  }

  /**
   * Clear all logs
   */
  clear() {
    this.logs = [];
  }

  /**
   * Export logs as JSON
   */
  export(): string {
    return JSON.stringify(this.logs, null, 2);
  }
}

// Create singleton instance
export const logger = new Logger();

/**
 * Hook for logging in React components
 */
export function useLogger(context: string) {
  return {
    debug: (message: string, data?: unknown) => logger.debug(context, message, data),
    info: (message: string, data?: unknown) => logger.info(context, message, data),
    warn: (message: string, data?: unknown) => logger.warn(context, message, data),
    error: (message: string, data?: unknown) => logger.error(context, message, data),
  };
}
