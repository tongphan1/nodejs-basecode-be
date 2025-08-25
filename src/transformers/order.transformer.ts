import { Order } from '@prisma/client';

export interface OrderResponse {
    id: number;
    originOrderId: string | null;
    shippingMethod: string | null;
    status: string;
    shippingFee: number;
    grandTotal: number;
    subTotal: number;
    createdAt: Date;
    updatedAt: Date;
}

export const transformOrder = (order: Order): OrderResponse => {
    return {
        id: order.id,
        originOrderId: order.originOrderId,
        shippingMethod: order.shippingMethod,
        status: order.status,
        shippingFee: order.shippingFee,
        grandTotal: order.grandTotal,
        subTotal: order.subTotal,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
    };
};