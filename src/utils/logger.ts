import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import winston, { format, transports, Logger, transport } from 'winston';

dotenv.config();

const {
    LOG_TO_CONSOLE = 'true',
    LOG_TO_FILE = 'true',
    LOG_LEVEL = 'info',
    NODE_ENV = 'development',
} = process.env;

const isConsole = LOG_TO_CONSOLE === 'true';
const isFile = LOG_TO_FILE === 'true';

const logsDir = path.resolve('logs');
const today = new Date().toISOString().split('T')[0];

if (isFile && !fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

const baseFormat = format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.printf(({ timestamp, level, message, ...meta }) => {
        const extra = Object.keys(meta).length > 0 ? `\n${JSON.stringify(meta, null, 2)}` : '';
        return `${timestamp} [${level.toUpperCase()}]: ${message}${extra}`;
    })
);

/**
 * Create transports for a logger (file + console)
 */
function buildTransports(channel?: string): transport[] {
    const fileName = channel ? `${channel}-${today}.log` : `log-${today}.log`;
    const list: transport[] = [];

    if (isFile) {
        list.push(
            new transports.File({
                filename: path.join(logsDir, fileName),
                level: LOG_LEVEL,
            })
        );
    }

    if (isConsole) {
        list.push(
            new transports.Console({
                level: LOG_LEVEL,
                format: format.combine(format.colorize(), baseFormat),
            })
        );
    }

    return list;
}

/**
 * Default logger (no channel)
 */
const defaultLogger = winston.createLogger({
    level: LOG_LEVEL,
    format: baseFormat,
    transports: buildTransports(),
});

/**
 * Logger per channel (e.g. 'queue', 'auth', etc.)
 */
const channelLoggerCache = new Map<string, Logger>();

export function channelLogger(name: string): Logger {
    if (channelLoggerCache.has(name)) {
        return channelLoggerCache.get(name)!;
    }

    const logger = winston.createLogger({
        level: LOG_LEVEL,
        format: baseFormat,
        transports: buildTransports(name),
    });

    channelLoggerCache.set(name, logger);
    return logger;
}

export default defaultLogger;
