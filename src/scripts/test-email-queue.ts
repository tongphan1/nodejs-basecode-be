#!/usr/bin/env ts-node
import 'reflect-metadata';

import { emailQueue } from '../infrastructure/jobs/queue-factory';
import { SendEmailPayload } from '../infrastructure/jobs/job.types';
import { emailProcessorConfig } from '../workers/processors/email/email.processor';
import { executeJob } from '../infrastructure/jobs/job-executor';
import { getArg } from '../utils/helpers';

/**
 * Test script to send email through the job queue or immediately (sync).
 *
 * Usage:
 *   ts-node src/scripts/test-email-queue.ts         # async queue
 *   ts-node src/scripts/test-email-queue.ts --sync  # run immediately
 */

async function main() {
    const isSync = process.argv.includes('--sync');
    const email = getArg('--email');

    if (!email) {
        console.log('Please provide an email address');
        process.exit(0);
    }

    console.log(`🔧 Running in ${isSync ? 'SYNC' : 'QUEUE'} mode`);

    const emailPayload: SendEmailPayload = {
        to: email,
        subject: 'Test Email from Job Queue',
        body: '<h1>Hello from FAMILIAR APP!</h1><p>This is a test worker sent through the Familiar app system.</p>',
        attachments: [
            {
                name: 'test.txt',
                content: 'This is a test attachment.',
            },
        ],
    };

    try {
        const job = await executeJob({
            queue: emailQueue,
            data: emailPayload,
            processor: emailProcessorConfig,
            sync: isSync
        });

        process.exit(0);
    } catch (err) {
        console.error('❌ Failed to send job:', err);
        process.exit(1);
    }
}

main();
