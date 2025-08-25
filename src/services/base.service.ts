import { BaseReturn, returnError } from '../core/responses/base-return';
import { BaseException } from '../exceptions';
import { ErrorCode } from '../shared/enums/error-code.enum';
import { StatusCode } from '../shared/enums/status-code.enum';
import { channelLogger } from '../utils/logger';

/**
 * Base service class with common error handling functionality
 */
export abstract class BaseService {
    /**
     * Execute a service operation with standardized error handling
     * @param operation The async operation to execute
     * @param errorMessage The fallback error message if an unexpected error occurs
     */
    protected async executeOperation<T>(
        operation: () => Promise<BaseReturn<any>>,
        errorMessage: string = 'System error'
    ): Promise<BaseReturn<any>> {
        try {
            return await operation();
        } catch (error: any) {
            return this.handleServiceError(error, errorMessage);
        }
    }

    /**
     * Handle service errors in a standardized way
     * @param error The error to handle
     * @param fallbackMessage A fallback message for unexpected errors
     */
    protected handleServiceError(error: any, fallbackMessage: string): BaseReturn<null> {
        // If it's already a BaseException, use its properties
        if (error instanceof BaseException) {
            return returnError(
                error.message,
                error.statusCode,
                error.code,
                error.details
            );
        }

        // Log unexpected errors
        channelLogger('error').error(error.message, error);

        // Return a generic error response for unexpected errors
        return returnError(fallbackMessage, StatusCode.INTERNAL_SERVER_ERROR, ErrorCode.INTERNAL_SERVER_ERROR);
    }
} 