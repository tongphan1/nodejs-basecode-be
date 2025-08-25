import { Request, Response, NextFunction } from 'express';
import { responseError } from '../utils/api-response';
import logger from '../utils/logger';
import { ErrorCode } from '../shared/enums/error-code.enum';
import { ZodError } from 'zod';
import { BaseException } from './base.exception';
import { ValidationException } from './validation.exception';
import { DatabaseException } from './database.exception';
import { StatusCode } from '../shared/enums/status-code.enum';

/**
 * Global error handler middleware
 * Handles all types of errors and formats them into a consistent response
 */
export const errorHandler = (
    err: Error | BaseException | ZodError,
    req: Request,
    res: Response,
    _next: NextFunction
): void => {
    // Log all errors except validation errors (which are expected user errors)
    if (!(err instanceof ZodError) && !(err instanceof ValidationException)) {
        logger.error(`[${req.method} ${req.originalUrl}] ${err.message}`, {
            stack: err.stack,
            details: err
        });
    }

    // Handle Zod validation errors
    if (err instanceof ZodError) {
        const validationError = new ValidationException({ error: err });
        return sendErrorResponse(res, validationError);
    }

    // Handle custom base exceptions
    if (err instanceof BaseException) {
        return sendErrorResponse(res, err);
    }

    // Handle Prisma database errors
    if (err.name === 'PrismaClientKnownRequestError' ||
        err.name === 'PrismaClientValidationError') {
        const dbError = DatabaseException.fromPrismaError(err);
        return sendErrorResponse(res, dbError);
    }

    // Handle all other unexpected errors
    const fallbackError = new BaseException({
        message: process.env.NODE_ENV === 'production'
            ? 'Internal server error'
            : err.message || 'Something went wrong',
        statusCode: StatusCode.INTERNAL_SERVER_ERROR,
        code: ErrorCode.INTERNAL_SERVER_ERROR,
        details: process.env.NODE_ENV === 'development'
            ? { stack: err.stack }
            : undefined
    });

    return sendErrorResponse(res, fallbackError);
};

/**
 * Helper function to send a consistent error response
 */
function sendErrorResponse(res: Response, err: BaseException): void {
    responseError(
        res,
        err.message,
        err.code,
        err.statusCode,
        err.details
    );
}

/**
 * Wrapper for async route handlers to catch errors
 */
export const asyncHandler = (fn: Function) => (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    return Promise.resolve(fn(req, res, next)).catch(next);
}; 