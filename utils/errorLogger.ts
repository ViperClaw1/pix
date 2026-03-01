
import Constants from "expo-constants";
import { Platform } from "react-native";

const MUTED_MESSAGES = [
  "Require cycle:",
  "VirtualizedLists should never be nested",
  "Non-serializable values were found in the navigation state",
];

const FLUSH_INTERVAL = 5000;
let logQueue: Array<{ level: string; message: string; source: string; timestamp: string }> = [];
let flushTimer: NodeJS.Timeout | null = null;

function clearLogAfterDelay(logKey: string) {
  setTimeout(() => {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.removeItem(logKey);
    }
  }, 30000);
}

function shouldMuteMessage(message: string): boolean {
  return MUTED_MESSAGES.some((muted) => message.includes(muted));
}

function getPlatformName(): string {
  return Platform.OS === "web" ? "web" : Platform.OS === "ios" ? "ios" : "android";
}

function getLogServerUrl(): string {
  const backendUrl = Constants.expoConfig?.extra?.backendUrl;
  if (!backendUrl) {
    return "";
  }
  return `${backendUrl}/api/logs`;
}

async function flushLogs() {
  if (logQueue.length === 0) return;

  const logsToSend = [...logQueue];
  logQueue = [];

  const logServerUrl = getLogServerUrl();
  if (!logServerUrl) {
    return;
  }

  try {
    await fetch(logServerUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ logs: logsToSend }),
    });
  } catch (error) {
    console.error("Failed to send logs to server:", error);
  }
}

function queueLog(level: string, message: string, source: string) {
  logQueue.push({
    level,
    message,
    source,
    timestamp: new Date().toISOString(),
  });

  if (flushTimer) {
    clearTimeout(flushTimer);
  }

  flushTimer = setTimeout(flushLogs, FLUSH_INTERVAL);
}

function sendErrorToParent(level: string, message: string, data: Record<string, unknown>) {
  if (typeof window !== "undefined" && window.parent !== window) {
    try {
      window.parent.postMessage(
        {
          type: "CONSOLE_LOG",
          level,
          message,
          data,
          timestamp: new Date().toISOString(),
          platform: getPlatformName(),
        },
        "*"
      );
    } catch (error) {
      console.error("Failed to send message to parent:", error);
    }
  }
}

function extractSourceLocation(stack: string): string {
  const lines = stack.split("\n");
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(/at\s+(.+?)\s+\((.+?):(\d+):(\d+)\)/);
    if (match) {
      const [, functionName, file, lineNum] = match;
      return `${functionName} (${file}:${lineNum})`;
    }
  }
  return "unknown";
}

function getCallerInfo(): string {
  try {
    const stack = new Error().stack || "";
    return extractSourceLocation(stack);
  } catch {
    return "unknown";
  }
}

function stringifyArgs(args: unknown[]): string {
  return args
    .map((arg) => {
      if (typeof arg === "object" && arg !== null) {
        try {
          return JSON.stringify(arg, null, 2);
        } catch {
          return String(arg);
        }
      }
      return String(arg);
    })
    .join(" ");
}

if (typeof window !== "undefined") {
  const originalConsole = {
    log: console.log,
    warn: console.warn,
    error: console.error,
    info: console.info,
    debug: console.debug,
  };

  console.log = (...args: unknown[]) => {
    const message = stringifyArgs(args);
    if (!shouldMuteMessage(message)) {
      const source = getCallerInfo();
      queueLog("log", message, source);
      sendErrorToParent("log", message, { args, source });
    }
    originalConsole.log(...args);
  };

  console.warn = (...args: unknown[]) => {
    const message = stringifyArgs(args);
    if (!shouldMuteMessage(message)) {
      const source = getCallerInfo();
      queueLog("warn", message, source);
      sendErrorToParent("warn", message, { args, source });
    }
    originalConsole.warn(...args);
  };

  console.error = (...args: unknown[]) => {
    const message = stringifyArgs(args);
    if (!shouldMuteMessage(message)) {
      const source = getCallerInfo();
      queueLog("error", message, source);
      sendErrorToParent("error", message, { args, source });
    }
    originalConsole.error(...args);
  };

  console.info = (...args: unknown[]) => {
    const message = stringifyArgs(args);
    if (!shouldMuteMessage(message)) {
      const source = getCallerInfo();
      queueLog("info", message, source);
      sendErrorToParent("info", message, { args, source });
    }
    originalConsole.info(...args);
  };

  console.debug = (...args: unknown[]) => {
    const message = stringifyArgs(args);
    if (!shouldMuteMessage(message)) {
      const source = getCallerInfo();
      queueLog("debug", message, source);
      sendErrorToParent("debug", message, { args, source });
    }
    originalConsole.debug(...args);
  };

  window.addEventListener("error", (event) => {
    const message = `${event.message} at ${event.filename}:${event.lineno}:${event.colno}`;
    queueLog("error", message, "window.onerror");
    sendErrorToParent("error", message, {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
    });
  });

  window.addEventListener("unhandledrejection", (event) => {
    const message = `Unhandled Promise Rejection: ${event.reason}`;
    queueLog("error", message, "unhandledrejection");
    sendErrorToParent("error", message, { reason: event.reason });
  });
}

export { clearLogAfterDelay, shouldMuteMessage, getPlatformName, getLogServerUrl, flushLogs, queueLog, sendErrorToParent, extractSourceLocation, getCallerInfo, stringifyArgs };
