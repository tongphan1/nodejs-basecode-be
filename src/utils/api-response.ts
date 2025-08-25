import { Response } from 'express';
import { ErrorCode } from '../shared/enums/error-code.enum';
import { StatusCode } from '../shared/enums/status-code.enum';

// Standard API response interfaces
export interface ApiSuccessResponse<T = any> {
    success: true;
    message?: string;
    data: T;
    pagination?: any;
}

export interface ApiErrorResponse {
    success: false;
    message: string;
    error: {
        code: string;
        details?: any;
    };
}

// Helper function to send success response
export const responseSuccess = <T>(
    res: Response,
    data: T | null,
    message?: string,
    statusCode: number = StatusCode.OK
): Response => {
    const response: ApiSuccessResponse<T> = {
        success: true,
        data: data ?? ({} as T),
        ...(message && { message })
    };

    return res.status(statusCode).json(response);
};

export const baseResponse = (res: Response, data: any): void => {
    const response: ApiSuccessResponse<any> = {
        success: data?.success ?? false,
        message: data?.message ?? 'Something went wrong',
        data: data?.data ?? null,
        ...(data?.pagination && { pagination: data.pagination }),
        ...(data?.error && {
            error: {
                code: data.error.code ?? ErrorCode.INTERNAL_SERVER_ERROR,
                ...(data.error.details && { details: buildErrorDetails(data.error.details) })
            }
        })
    };
    res.status(data?.statusCode ?? StatusCode.BAD_REQUEST).json(response);
};

export const responsePaginated = <T>(
    res: Response,
    result: { data: T; meta?: any } | null,
    message = 'Success',
    statusCode = StatusCode.OK
): Response => {
    const response: ApiSuccessResponse<T> = {
        success: true,
        data: result?.data ?? ({} as T),
        ...(result?.meta && { meta: result.meta }),
        ...(message && { message }),
    };

    return res.status(statusCode).json(response);
};


// Helper function to send error response
export const responseError = (
    res: Response,
    message: string,
    code: ErrorCode,
    statusCode: number = StatusCode.BAD_REQUEST,
    details?: any
): Response => {
    const response: ApiErrorResponse = {
        success: false,
        message,
        error: {
            code,
            ...(details && { details: buildErrorDetails(details) })
        }
    };

    return res.status(statusCode ?? StatusCode.BAD_REQUEST).json(response);
};

export const buildOrderByMultiple = (orderStr?: string) => {
    if (!orderStr) return { id: 'desc' };

    const [key, direction] = orderStr.split(',');
    if (!key || (direction !== 'asc' && direction !== 'desc')) {
        return { id: 'desc' };
    }
    return { [key]: direction };
};

const buildErrorDetails = (details: any) => {
    if (Array.isArray(details)) {
        return details
    }
    return [details];
}

