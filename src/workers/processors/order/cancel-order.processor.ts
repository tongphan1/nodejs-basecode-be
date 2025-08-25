// src/workers/processors/order/cancel-order.processor.ts
import { JobProcessorConfig, CancelOrderPayload, JobNames } from '../../../infrastructure/jobs/job.types';
import { processCancelOrder } from './cancel-order.handler';

/**
 * Cancel Order processor configuration
 * - name: The job queue name
 * - processor: The function that processes jobs from the queue
 * - concurrency: Number of jobs this worker should process in parallel
 */
export const cancelOrderProcessorConfig: JobProcessorConfig<CancelOrderPayload> = {
    name: JobNames.CANCEL_ORDER,
    processor: processCancelOrder,
    concurrency: 3,
    description: 'Processes order cancellations and refunds'
};

export default cancelOrderProcessorConfig;

