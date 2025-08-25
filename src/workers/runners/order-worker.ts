#!/usr/bin/env ts-node
// src/workers/runners/order-worker.ts
import { createWorker } from '../../infrastructure/jobs/bullmq.adapter';
import cancelOrderProcessorConfig from '../processors/order/cancel-order.processor';
import logger from '../../utils/logger';

/**
 * Standalone runner for order cancellation worker
 * 
 * This file can be run directly to process only order cancellation jobs
 * with specific concurrency settings.
 * 
 * Usage:
 * 1. npm run order-worker
 * 2. ts-node src/workers/runners/order-worker.ts
 */

// Get concurrency from environment variable or use default from config
const concurrency = parseInt(process.env.CANCEL_ORDER_WORKER_CONCURRENCY ||
    cancelOrderProcessorConfig.concurrency.toString(), 10);

logger.info(`🚀 Starting cancel order worker with concurrency: ${concurrency}`);

// Create cancel order worker with specific concurrency
const cancelOrderWorker = createWorker(
    cancelOrderProcessorConfig.name,
    cancelOrderProcessorConfig.processor,
    { concurrency }
);

// Event handlers
cancelOrderWorker.on('completed', job => {
    logger.info(`✅ Cancel order job ${job.id} completed successfully`);
});

cancelOrderWorker.on('failed', (job, err) => {
    logger.error(`❌ Cancel order job ${job?.id} failed:`, err.message);
});

cancelOrderWorker.on('progress', (job, progress) => {
    logger.info(`⏳ Cancel order job ${job.id} progress: ${progress}%`);
});

logger.info(`🚀 Cancel order worker is running... (${cancelOrderProcessorConfig.description})`);
logger.info('   Press Ctrl+C to stop');

// Handle graceful shutdown
process.on('SIGINT', async () => {
    logger.info('Shutting down cancel order worker...');
    await cancelOrderWorker.close();
    logger.info('Cancel order worker closed.');
    process.exit(0);
});

process.on('SIGTERM', async () => {
    logger.info('Shutting down cancel order worker...');
    await cancelOrderWorker.close();
    logger.info('Cancel order worker closed.');
    process.exit(0);
});

