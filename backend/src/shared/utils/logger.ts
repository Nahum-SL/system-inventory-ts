type LogLevel = "debug" | "info" | "warn" | "error";
type LogContext = Record<string, unknown>;

/**
 * Serializes one entry as a single JSON line. Reserved keys (`time`, `level`,
 * `message`) are written last so a caller-provided context can never overwrite them.
 */
function serialize(level: LogLevel, message: string, context: LogContext): string {
  const entry = { ...context, time: new Date().toISOString(), level, message };

  try {
    return JSON.stringify(entry);
  } catch {
    // Circular references, BigInt, etc. Logging must never take the request down.
    return JSON.stringify({
      time: entry.time,
      level,
      message,
      note: "context could not be serialized",
    });
  }
}

function write(level: LogLevel, message: string, context: LogContext = {}): void {
  const line = serialize(level, message, context);

  // warn/error go to stderr (NSSM -> logs/error.log); debug/info to stdout.
  if (level === "warn" || level === "error") console.error(line);
  else console.log(line);
}

/** Minimal structured logger (one JSON object per line). Replaceable by pino later. */
export const logger = {
  debug: (message: string, context?: LogContext) => write("debug", message, context),
  info: (message: string, context?: LogContext) => write("info", message, context),
  warn: (message: string, context?: LogContext) => write("warn", message, context),
  error: (message: string, context?: LogContext) => write("error", message, context),
};