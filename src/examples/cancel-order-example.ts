// src/examples/cancel-order-example.ts
import { cancelOrderQueue } from '../infrastructure/jobs/queue-factory';
import { JobNames } from '../infrastructure/jobs/job.types';
import logger from '../utils/logger';

/**
 * Example of how to add a job to cancel an order
 * 
 * This is just an example and should be used as a reference.
 * In real applications, you would call this from a service.
 */
async function cancelOrderExample(orderId: string, userId: string, reason?: string, refund: boolean = false) {
    try {
        // Add the job to the queue
        const job = await cancelOrderQueue.add(JobNames.CANCEL_ORDER, {
            orderId,
            reason,
            userId,
            refund
        }, {
            attempts: 3,
            backoff: {
                type: 'exponential',
                delay: 1000
            },
            removeOnComplete: true,
            removeOnFail: false
        });

        logger.info(`Added cancel order job to queue: ${job.id}`);
        return job.id;
    } catch (error: any) {
        logger.error('Error adding cancel order job to queue:', error.message);
        throw error;
    }
}

// Example usage in a service method
// This would typically be part of your OrderService class
export class OrderService {
    async cancelOrder(orderId: string, userId: string, reason?: string, refund: boolean = false) {
        // Validate order existence and permissions
        // ...

        // Add job to queue for processing
        const jobId = await cancelOrderExample(orderId, userId, reason, refund);

        return {
            success: true,
            message: `Order cancellation is being processed (Job ID: ${jobId})`,
            jobId
        };
    }
}

// Only run this if called directly (not imported)
if (require.main === module) {
    // Example execution with test order ID
    cancelOrderExample(
        'order_123456789',
        'user_987654321',
        'Customer changed their mind',
        true
    ).then(jobId => {
        console.log(`Job queued with ID: ${jobId}`);
        process.exit(0);
    }).catch(error => {
        console.error('Error:', error);
        process.exit(1);
    });
}

