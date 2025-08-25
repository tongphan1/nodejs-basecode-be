import { Request, Response } from 'express';
import { baseResponse } from '../utils/api-response';
import { userService } from '../services/user.service';
import { asyncHandler } from '../exceptions';

export const getUsers = asyncHandler(async (req: Request, res: Response) => {
    const result = await userService.getUsersWithPagination(req.query);
    baseResponse(res, result);
});

export const getCurrentUser = asyncHandler(async (req: Request, res: Response) => {
    const userId = Number(req.user?.id);
    const data = await userService.getUserById(userId);
    baseResponse(res, data);
});

export const getUserById = asyncHandler(async (req: Request, res: Response) => {
    const userId = Number(req.params.id);
    const data = await userService.getUserById(userId);
    baseResponse(res, data);
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
    const userId = Number(req.params.id);
    const data = await userService.deleteUser(userId);
    baseResponse(res, data);
});