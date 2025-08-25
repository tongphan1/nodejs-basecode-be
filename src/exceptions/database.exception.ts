import { ErrorCode } from '../shared/enums/error-code.enum';
import { StatusCode } from '../shared/enums/status-code.enum';
import { BaseException } from './base.exception';

/**
 * Exception for database-related errors
 * Maps Prisma error codes to appropriate HTTP status codes and error messages
 */
export class DatabaseException extends BaseException {
    /**
     * Create a database exception from a Prisma error
     */
    static fromPrismaError(error: any): BaseException {
        // Handle known Prisma error codes
        if (error.code) {
            switch (error.code) {
                case 'P2002': // Unique constraint violation
                    return new DatabaseException({
                        message: 'A record with this data already exists',
                        statusCode: StatusCode.BAD_REQUEST,
                        code: ErrorCode.VALIDATION_ERROR,
                        details: { fields: error.meta?.target || [] }
                    });

                case 'P2025': // Record not found
                    return new DatabaseException({
                        message: 'Record not found',
                        statusCode: StatusCode.NOT_FOUND,
                        code: ErrorCode.NOT_FOUND,
                        details: { entity: error.meta?.modelName || 'Unknown' }
                    });

                case 'P2003': // Foreign key constraint failure
                    return new DatabaseException({
                        message: 'Related record not found',
                        statusCode: StatusCode.BAD_REQUEST,
                        code: ErrorCode.VALIDATION_ERROR,
                        details: { field: error.meta?.field_name || 'Unknown' }
                    });

                default:
                    return new DatabaseException({
                        message: 'Database operation failed',
                        statusCode: StatusCode.BAD_REQUEST,
                        code: ErrorCode.DATABASE_ERROR,
                        details: process.env.NODE_ENV === 'development' ? error : undefined
                    });
            }
        }

        // Generic database error
        return new DatabaseException({
            message: 'An unexpected database error occurred',
            statusCode: StatusCode.INTERNAL_SERVER_ERROR,
            code: ErrorCode.DATABASE_ERROR,
            details: process.env.NODE_ENV === 'development' ? error : undefined
        });
    }

    constructor(params: {
        message: string;
        statusCode?: StatusCode;
        code?: ErrorCode;
        details?: any;
    }) {
        super(params);
    }
} 