// src/infrastructure/jobs/bullmq.adapter.ts
import { Queue, Worker, QueueOptions, Processor, WorkerOptions } from 'bullmq';
import { redis } from '../config/redis';

// Default options for queues
const defaultQueueOptions: QueueOptions = {
    connection: redis,
    defaultJobOptions: {
        attempts: 3,
        backoff: {
            type: 'exponential',
            delay: 1000,
        },
        removeOnComplete: true,
        removeOnFail: 100, // Keep last 100 failed jobs
    },
};

// Default options for workers
const defaultWorkerOptions: WorkerOptions = {
    connection: redis,
    concurrency: 1,
    autorun: true,
    removeOnComplete: {
        count: 1000,
        age: 24 * 3600 // 1 day in seconds
    },
    removeOnFail: {
        count: 5000
    }
};

/**
 * Create a new Bull Queue
 * @param name Queue name
 * @param options Queue options (optional)
 * @returns Queue instance
 */
export const createQueue = (
    name: string,
    options: QueueOptions = {}
): Queue => {
    return new Queue(name, {
        ...defaultQueueOptions,
        ...options
    });
};

/**
 * Create a new Worker
 * @param name Queue name
 * @param processor Function to process jobs
 * @param options Worker options (optional)
 * @returns Worker instance
 */
export const createWorker = <T>(
    name: string,
    processor: Processor<T>,
    options: Partial<WorkerOptions> = {}
): Worker => {
    const worker = new Worker(name, processor, {
        ...defaultWorkerOptions,
        ...options
    });

    return worker;
};
