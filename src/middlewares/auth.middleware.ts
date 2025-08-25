import { Request, Response, NextFunction } from 'express';
import { UserPayload, verifyToken } from '../services/auth.service';
import { ErrorCode } from '../shared/enums/error-code.enum';
import { ErrorException } from '../exceptions';
import { responseError } from '../utils/api-response';
import { StatusCode } from '../shared/enums/status-code.enum';

// Extend Express Request interface to include user property
declare global {
    namespace Express {
        interface Request {
            user?: {
                id: number;
                email: string;
                [key: string]: any;
            };
        }
    }
}

export const authenticate = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new ErrorException({
                message: 'Access denied. No token provided or invalid format',
                statusCode: StatusCode.UNAUTHORIZED,
                code: ErrorCode.UNAUTHORIZED
            });
        }

        const token = authHeader.split(' ')[1];
        const decoded = verifyToken(token);
        const user = decoded.user;
        if (!user) {
            throw new ErrorException({
                message: 'Invalid token.',
                statusCode: StatusCode.UNAUTHORIZED,
                code: ErrorCode.UNAUTHORIZED
            });
        }

        req.user = {
            id: user.id,
            email: user.email
        } as UserPayload;
        next();
    } catch (error: unknown) {
        const errMessage = error instanceof Error ? error.message : 'An unexpected error occurred';
        return responseError(res, errMessage, ErrorCode.UNAUTHORIZED, StatusCode.UNAUTHORIZED);
    }
};