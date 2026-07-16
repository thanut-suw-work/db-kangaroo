import { sanitizeLogData } from "./sanitize-log-data";

type LogLevel = "info" | "warn" | "error";

export class Logger {
  public info(message: string, data?: unknown): void {
    this.write("info", message, data);
  }

  public warn(message: string, data?: unknown): void {
    this.write("warn", message, data);
  }

  public error(message: string, data?: unknown): void {
    this.write("error", message, data);
  }

  private write(level: LogLevel, message: string, data?: unknown): void {
    const payload = {
      level,
      message,
      data: data === undefined ? undefined : sanitizeLogData(data),
      timestamp: new Date().toISOString(),
    };

    console[level](JSON.stringify(payload));
  }
}

export const logger = new Logger();
