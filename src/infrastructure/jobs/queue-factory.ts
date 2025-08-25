// src/infrastructure/jobs/queue-factory.ts
import { Queue } from 'bullmq';
import { createQueue } from './bullmq.adapter';
import { JobNames } from './job.types';

// Create queues for all job types
export const emailQueue = createQueue(JobNames.SEND_EMAIL);
export const orderQueue = createQueue(JobNames.PROCESS_ORDER);

// Map to access queues by name
const queues: Record<string, Queue> = {
    [JobNames.SEND_EMAIL]: emailQueue,
    [JobNames.PROCESS_ORDER]: orderQueue
};

// Helper to get queue by name
export const getQueueByName = (name: string): Queue => {
    return queues[name];
};
