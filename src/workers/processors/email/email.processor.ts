// src/workers/processors/email/email.processor.ts
import { JobProcessorConfig, SendEmailPayload, JobNames } from '../../../infrastructure/jobs/job.types';
import { processEmail } from './email.handler';

/**
 * Email processor configuration
 * - name: The job queue name
 * - processor: The function that processes jobs from the queue
 * - concurrency: Number of jobs this worker should process in parallel
 */
export const emailProcessorConfig: JobProcessorConfig<SendEmailPayload> = {
    name: JobNames.SEND_EMAIL,
    processor: processEmail,
    concurrency: 5, // Process 5 emails concurrently
    description: 'Sends emails to users'
};

export default emailProcessorConfig; 