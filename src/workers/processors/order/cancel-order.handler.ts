// src/workers/processors/order/cancel-order.handler.ts
import { Job } from 'bullmq';
import { CancelOrderPayload, JobNames } from '../../../infrastructure/jobs/job.types';
import logger from '../../../utils/logger';
import { PrismaClient } from '@prisma/client';

// Initialize Prisma client
const prisma = new PrismaClient();

/**
 * Cancel order job handler
 * 
 * This function contains the actual logic for canceling orders
 */
export const processCancelOrder = async (job: Job<CancelOrderPayload>): Promise<any> => {
    const { orderId, reason, userId, refund } = job.data;

    // Log job start
    logger.info(`[${JobNames.CANCEL_ORDER}] Processing order cancellation for order ${orderId}`);

    try {
        // Update job progress to show we've started
        await job.updateProgress(10);

        // 1. Find the order in the database
        const order = await prisma.order.findUnique({
            where: { id: Number(orderId) }
        });

        if (!order) {
            throw new Error(`Order ${orderId} not found`);
        }

        // 2. Check if order can be canceled (not already delivered, etc.)
        if (order.status === 'DELIVERED' || order.status === 'COMPLETED') {
            throw new Error(`Cannot cancel order ${orderId} with status ${order.status}`);
        }

        // Update progress
        await job.updateProgress(30);

        // 3. Update order status to CANCELLED in database
        const updatedOrder = await prisma.order.update({
            where: { id: Number(orderId) },
            data: {
                status: 'CANCELLED'
            }
        });

        // Update progress
        await job.updateProgress(60);

        // 4. Process refund if needed
        if (refund) {
            // This would include logic to initiate a refund
            logger.info(`[${JobNames.CANCEL_ORDER}] Initiating refund for order ${orderId}`);

            // Example: Call payment gateway API to process refund
            // const refundResult = await paymentGateway.refund(order.paymentId);

            // Update order with refund information
            await prisma.order.update({
                where: { id: Number(orderId) },
                data: {
                    status: 'REFUNDED'
                    // refundedAt: new Date()
                }
            });
        }

        // Update progress
        await job.updateProgress(80);

        // 5. Return inventory items to stock (if applicable)

        // Update progress
        await job.updateProgress(100);

        // Log success
        logger.info(`[${JobNames.CANCEL_ORDER}] Successfully cancelled order ${orderId}`);

        return {
            success: true,
            order: updatedOrder
        };
    } catch (error: any) {
        // Log error
        logger.error(`[${JobNames.CANCEL_ORDER}] Error cancelling order ${orderId}:`, error.message);

        // Rethrow to trigger job failure
        throw error;
    }
};

