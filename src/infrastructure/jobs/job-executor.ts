import { Queue, Job, JobsOptions } from 'bullmq';
import { JobProcessorConfig } from './job.types';

/**
 * Job processor that takes a full Job object (for async queue execution)
 */
export interface JobProcessor<T> {
    readonly name: string;
    (job: Job<T>): Promise<any>;
}

/**
 * Union type for processors
 */
export type ProcessorType<T> = JobProcessor<T> | JobProcessorConfig<T>;

export interface JobExecutorOptions<T> {
    queue: Queue<T>;
    data: T;
    processor: ProcessorType<T>;
    opts?: JobsOptions;
    sync?: boolean;
}

/**
 * Execute job
 */
export async function executeJob<T>({
    queue,
    data,
    processor,
    sync = false,
    opts = {},
}: JobExecutorOptions<T>): Promise<Job<T>> {
    // Extract processor name and function
    let processorName: string;
    processorName = processor.name;
    if (sync) {
        console.log(`⚙️  Running job "${processorName}" synchronously...`);
        // JobProcessorConfig - create a mock job and call the processor
        const mockJob = createMockJob<T>(processorName, data, queue, opts || {});
        await (processor as JobProcessorConfig<T>).processor(mockJob);

        console.log(`✅ Job "${processorName}" completed synchronously`);
        return mockJob;
    }

    // Async execution through queue
    const job = await queue.add(processorName, data, opts);
    console.log(`✅ Job "${processorName}" enqueued with ID: ${job.id}`);
    return job;
}

/**
 * Creates a mock job object for sync execution
 */
function createMockJob<T>(name: string, data: T, queue: Queue<T>, opts: JobsOptions): Job<T> {
    const mockJob = {
        id: `sync-${Date.now()}`,
        name,
        data,
        opts,
        queue,
        queueQualifiedName: queue.name,
        progress: 0,
        returnvalue: undefined,
        stacktrace: [],
        timestamp: Date.now(),
        processedOn: Date.now(),
        finishedOn: undefined,
        attemptsMade: 1,
        failedReason: undefined,
        delay: 0,
        parent: undefined,
        repeatJobKey: undefined,
        updateProgress: async (progress: number) => {
            console.log(`Progress: ${progress}%`);
            (mockJob as any).progress = progress;
        },
        log: (message: string) => {
            console.log(`[${name}] ${message}`);
        },
        moveToCompleted: async () => undefined,
        moveToFailed: async () => undefined,
        retry: async () => undefined,
        discard: async () => undefined,
        promote: async () => undefined,
        remove: async () => undefined,
        update: async () => undefined,
        getState: async () => 'active' as any,
        toJSON: () => ({}),
        asJSON: () => ({})
    };

    return mockJob as unknown as Job<T>;
}
