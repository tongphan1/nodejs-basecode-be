import { ErrorCode } from "../shared/enums/error-code.enum";
import { StatusCode } from "../shared/enums/status-code.enum";

/**
 * Base exception class that all custom exceptions should extend
 * Provides consistent error structure with status code, error code, and optional details
 */
export class BaseException extends Error {
    public statusCode: number;
    public code: ErrorCode;
    public details?: any;

    constructor({
        message,
        statusCode = StatusCode.BAD_REQUEST,
        code = ErrorCode.INTERNAL_SERVER_ERROR,
        details,
    }: {
        message: string;
        statusCode?: StatusCode;
        code?: ErrorCode;
        details?: any;
    }) {
        super(message);
        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
        Error.captureStackTrace(this, this.constructor);
    }
} 