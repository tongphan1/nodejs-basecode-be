import { Order, Prisma } from '@prisma/client';
import { prisma } from '../../infrastructure/config/db';
import { BaseRepository } from './base.repository';

interface FilterParams {
    id?: number;
    status?: string;
    search?: string;
    originOrderId?: string;
}

/**
 * @description Order repository
 * @class OrderRepository
 * @returns {Promise<Order | null>} - Order
 */
export class OrderRepository extends BaseRepository<
    Order,
    Prisma.OrderCreateInput,
    Prisma.OrderUpdateInput,
    Prisma.OrderWhereUniqueInput
> {
    constructor() {
        super(prisma, 'Order');
    }

    async applyFilters(params: FilterParams): Promise<Prisma.OrderWhereInput> {
        const filters: Prisma.OrderWhereInput = {};

        if (params.id) {
            const id = typeof params.id === 'string' ? parseInt(params.id) : params.id;
            filters.id = id;
        }

        if (params.status) {
            filters.status = params.status;
        }

        if (params.originOrderId) {
            filters.originOrderId = params.originOrderId;
        }

        if (params.search) {
            filters.OR = [
                { originOrderId: { contains: params.search } },
                { status: { contains: params.search } }
            ];
        }

        return filters;
    }
}

export const orderRepository = new OrderRepository(); 