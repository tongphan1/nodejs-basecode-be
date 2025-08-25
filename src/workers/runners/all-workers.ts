#!/usr/bin/env ts-node
import { Worker } from 'bullmq';
import { createWorker } from '../../infrastructure/jobs/bullmq.adapter';
import { JobProcessorConfig } from '../../infrastructure/jobs/job.types';

// Import all processor configs
import emailProcessorConfig from '../processors/email/email.processor';
import cancelOrderProcessorConfig from '../processors/order/cancel-order.processor';
// Import other processor configs when you implement them
// import reportProcessorConfig from '../processors/report/report.processor';

/**
 * Main worker entry point that starts all registered job processors
 * 
 * This file can be run directly to start all workers at once
 * 
 * Usage:
 * 1. npm run workers
 * 2. ts-node src/workers/runners/all-workers.ts
 * 3. node dist/workers/runners/all-workers.js (production)
 */

// Register all processor configurations
const processorConfigs: JobProcessorConfig[] = [
    emailProcessorConfig,
    cancelOrderProcessorConfig,
    // Add other processor configs here
    // reportProcessorConfig,
];

// Create workers for each job type
const workers = processorConfigs.map(config => {
    // Get concurrency from environment or use default from config
    const envVarName = `${config.name.toUpperCase().replace(/-/g, '_')}_WORKER_CONCURRENCY`;
    const concurrency = parseInt(process.env[envVarName] || config.concurrency.toString(), 10);

    console.log(`🚀 Starting worker for queue "${config.name}" with concurrency ${concurrency}`);

    const worker = createWorker(config.name, config.processor, {
        concurrency
    });

    // Add event handlers
    worker.on('completed', (job) => {
        console.log(`✅ Job ${config.name}:${job.id} completed successfully`);
    });

    worker.on('failed', (job, err) => {
        console.error(`❌ Job ${config.name}:${job?.id} failed:`, err.message);
    });

    worker.on('progress', (job, progress) => {
        console.log(`⏳ Job ${config.name}:${job.id} progress: ${progress}%`);
    });

    // return with concurrency
    return { worker, concurrency };
});

console.log(`🚀 Started ${workers.length} running workers with concurrency ${workers.map(worker => worker.concurrency).join(', ')}`);
console.log('   Press Ctrl+C to stop');

// Handle graceful shutdown
process.on('SIGINT', async () => {
    console.log('Shutting down all workers...');
    await Promise.all(workers.map(worker => worker.worker.close()));
    console.log('All workers closed.');
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('Shutting down all workers...');
    await Promise.all(workers.map(worker => worker.worker.close()));
    console.log('All workers closed.');
    process.exit(0);
}); 