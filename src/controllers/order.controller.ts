import { Request, Response } from 'express';
import { baseResponse } from '../utils/api-response';
import { asyncHandler } from '../exceptions';
import { orderService } from '../services/order.service';

export const getOrders = asyncHandler(async (req: Request, res: Response) => {
    const result = await orderService.getOrdersWithPagination(req.query);
    baseResponse(res, result);
});

export const getOrderById = asyncHandler(async (req: Request, res: Response) => {
    const orderId = Number(req.params.id);
    const data = await orderService.getOrderById(orderId);
    baseResponse(res, data);
});

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
    const data = await orderService.createOrder(req.body);
    baseResponse(res, data);
});

export const updateOrder = asyncHandler(async (req: Request, res: Response) => {
    const orderId = Number(req.params.id);
    const data = await orderService.updateOrder(orderId, req.body);
    baseResponse(res, data);
});

export const deleteOrder = asyncHandler(async (req: Request, res: Response) => {
    const orderId = Number(req.params.id);
    const data = await orderService.deleteOrder(orderId);
    baseResponse(res, data);
}); 