import { Request } from "express";

export const getClientIp = (req: Request): string => {
    const forwarded = req.headers['x-forwarded-for'];
    let ip = '';

    if (typeof forwarded === 'string') {
        ip = forwarded.split(',')[0].trim();
    } else {
        ip = req.socket.remoteAddress || '';
    }

    // Normalize
    if (ip === '::1' || ip === '::ffff:127.0.0.1') {
        ip = '127.0.0.1';
    }

    return ip;
};

export const getArg = (arg: string) => {
    const args = process.argv.slice(2);
    const argResult = args.find(arg => arg.startsWith(arg));
    return argResult ? argResult.split('=')[1] : null;
};

/**
 * Convert duration string like "1d", "2h", "30m", "45s" to total seconds
 * Supported units: d (days), h (hours), m (minutes), s (seconds)
 */
export function parseDurationToSeconds(duration: string): number {
    const regex = /^(\d+)([dhms])$/i;
    const match = duration.match(regex);

    if (!match) {
        throw new Error(`Invalid duration format: ${duration}`);
    }

    const value = parseInt(match[1], 10);
    const unit = match[2].toLowerCase();

    switch (unit) {
        case 'd': return value * 24 * 60 * 60;
        case 'h': return value * 60 * 60;
        case 'm': return value * 60;
        case 's': return value;
        default:
            throw new Error(`Unsupported time unit: ${unit}`);
    }
}
