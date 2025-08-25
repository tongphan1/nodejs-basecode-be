import { BaseReturn, returnSuccess, returnPaginated } from '../core/responses/base-return';
import { transformOrder } from '../transformers/order.transformer';
import { paginatedTransform } from '../transformers/paginated.transformer';
import { OrderRepository, orderRepository } from '../core/repositories/order.repository';
import { BaseService } from './base.service';
import { BaseException } from '../exceptions';
import { ErrorCode } from '../shared/enums/error-code.enum';
import { StatusCode } from '../shared/enums/status-code.enum';
import { injectable } from 'tsyringe';

/**
 * @description Order service
 * @class OrderService
 * @param {OrderRepository} repository - Order repository
 * @returns {Promise<{order: any, message: string, statusCode: number}>} - Order and message
 */
@injectable()
export class OrderService extends BaseService {
    private repository: OrderRepository;

    constructor(repository: OrderRepository = orderRepository) {
        super();
        this.repository = repository;
    }

    async createOrder(data: any): Promise<BaseReturn<any>> {
        return this.executeOperation(async () => {
            // Validate order data if needed
            if (!data.items || !Array.isArray(data.items) || data.items.length === 0) {
                throw new BaseException({
                    message: 'Order must contain at least one item',
                    statusCode: StatusCode.BAD_REQUEST,
                    code: ErrorCode.VALIDATION_ERROR
                });
            }

            const order = await this.repository.create(data);
            return returnSuccess(transformOrder(order), 'Order created successfully', 201);
        }, 'Failed to create order');
    }

    async getOrderById(id: number): Promise<BaseReturn<any>> {
        return this.executeOperation(async () => {
            const order = await this.repository.findOrFail(id);
            return returnSuccess(transformOrder(order), 'Order fetched successfully');
        }, 'Failed to fetch order');
    }

    async getOrdersWithPagination(params: any): Promise<BaseReturn<any>> {
        return this.executeOperation(async () => {
            const page = parseInt(params.page as string) || 1;
            const limit = parseInt(params.limit as string) || 10;

            const where = await this.repository.applyFilters(params);
            const results = await this.repository.paginate({
                page,
                limit,
                where,
                orderBy: params?.orderBy || null
            });

            return returnPaginated(paginatedTransform(results, transformOrder), 'Orders retrieved successfully');
        }, 'Failed to retrieve orders');
    }

    async updateOrder(id: number, data: any): Promise<BaseReturn<any>> {
        return this.executeOperation(async () => {
            // First check if order exists
            await this.repository.findOrFail(id);

            // Validate update data if needed
            if (data.status && !['pending', 'processing', 'completed', 'cancelled'].includes(data.status)) {
                throw new BaseException({
                    message: 'Invalid order status',
                    statusCode: StatusCode.BAD_REQUEST,
                    code: ErrorCode.VALIDATION_ERROR,
                    details: { field: 'status' }
                });
            }

            const order = await this.repository.update({ id }, data);
            return returnSuccess(transformOrder(order), 'Order updated successfully');
        }, 'Failed to update order');
    }

    async deleteOrder(id: number): Promise<BaseReturn<any>> {
        return this.executeOperation(async () => {
            await this.repository.deleteById(id);
            return returnSuccess(null, 'Order deleted successfully');
        }, 'Failed to delete order');
    }
}

export const orderService = new OrderService(); 