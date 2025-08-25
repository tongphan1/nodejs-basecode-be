import { ZodError } from 'zod';
import { ErrorCode } from '../shared/enums/error-code.enum';
import { BaseException } from './base.exception';
import { StatusCode } from '../shared/enums/status-code.enum';

/**
 * Exception for handling Zod validation errors
 * Formats validation errors into a consistent structure
 */
export class ValidationException extends BaseException {
    constructor({ error }: { error: ZodError }) {
        super({
            message: 'Validation failed',
            statusCode: StatusCode.BAD_REQUEST,
            code: ErrorCode.VALIDATION_ERROR,
            details: formatZodErrors(error.issues)
        });
    }
}

/**
 * Format Zod validation issues into a standardized error format
 */
function formatZodErrors(issues: any[]): Array<{ field: string; message: string; code: string }> {
    return issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
        code: issue.code
    }));
} 