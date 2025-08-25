// src/infrastructure/jobs/job.types.ts
import { Job } from 'bullmq';

export interface JobProcessorConfig<T = any> {
    name: JobName;
    processor: (job: Job<T>) => Promise<any>;
    concurrency: number;
    description?: string;
}

// Job payload interfaces
export interface SendEmailPayload {
    to: string | string[];
    subject: string;
    body: string;
    attachments?: Array<{ name: string, content: string }>;
}

export interface ProcessOrderPayload {
    orderId: string;
    items: Array<{
        productId: string;
        quantity: number;
    }>;
}

export interface CancelOrderPayload {
    orderId: string;
    reason?: string;
    userId?: string;
    refund?: boolean;
}

// Constants for job names (instead of enum)
export const JobNames = {
    SEND_EMAIL: 'send-email',
    PROCESS_ORDER: 'process-order',
    CANCEL_ORDER: 'cancel-order'
} as const;

// Type for job names
export type JobName = typeof JobNames[keyof typeof JobNames];