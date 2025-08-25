import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { userService } from '../services/user.service';
import { baseResponse, responseError, responseSuccess } from '../utils/api-response';
import { ErrorCode } from '../shared/enums/error-code.enum';
import { CreateUserSchema, LoginRequestSchema } from '../validation/user.validation';
import { ErrorException, asyncHandler } from '../exceptions';
import { StatusCode } from '../shared/enums/status-code.enum';

export const loginUser = asyncHandler(async (req: Request, res: Response) => {
    const params = LoginRequestSchema.parse(req.body);
    const data = await authService.login(params.email, params.password);
    baseResponse(res, data);
});

export const registerUser = asyncHandler(async (req: Request, res: Response) => {
    const params = CreateUserSchema.parse(req.body);
    const data = await userService.createUser(params);
    baseResponse(res, data);
});

export const logoutUser = asyncHandler(async (req: Request, res: Response) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            throw new ErrorException({
                message: 'No token provided',
                statusCode: StatusCode.BAD_REQUEST,
                code: ErrorCode.VALIDATION_ERROR
            });
        }

        return responseSuccess(res, null, 'Successfully logged out');
    } catch (error: any) {
        return responseError(res, error.message, error.code, error.statusCode, error?.details);
    }
});

export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
    const data = await authService.refreshToken(req);
    baseResponse(res, data);
});
