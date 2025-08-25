import { ErrorCode } from "../../shared/enums/error-code.enum";
import { StatusCode } from "../../shared/enums/status-code.enum";

export interface BaseReturn<T = unknown> {
    success: boolean;
    data: T | null;
    message: string;
    statusCode: StatusCode;
    code?: ErrorCode;
    error?: any;
    pagination?: any;
}

export const returnSuccess = <T>(
    data: T,
    message = 'Success',
    statusCode = StatusCode.OK
): BaseReturn<T> => ({
    success: true,
    data,
    message,
    statusCode,
});

export const returnError = (
    message = 'Something went wrong',
    statusCode = StatusCode.INTERNAL_SERVER_ERROR,
    code = ErrorCode.INTERNAL_SERVER_ERROR,
    details?: any
): BaseReturn<null> => ({
    success: false,
    data: null,
    message,
    statusCode,
    ...(code && { code }),
    ...(details && { error: details }),
});

export const returnPaginated = <T>(
    result: { data: T; pagination?: any } | null,
    message = 'Success',
    statusCode = StatusCode.OK
): BaseReturn<T> => {
    return {
        success: true,
        data: result?.data ?? ({} as T),
        statusCode,
        message,
        ...(result?.pagination && { pagination: result.pagination }),
    };
};

