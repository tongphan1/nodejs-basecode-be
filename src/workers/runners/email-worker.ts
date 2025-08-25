#!/usr/bin/env ts-node
import { createWorker } from '../../infrastructure/jobs/bullmq.adapter';
import emailProcessorConfig from '../processors/email/email.processor';

/**
 * Standalone runner for email worker
 * 
 * This file can be run directly to process only email jobs
 * with specific concurrency settings.
 * 
 * Usage:
 * 1. npm run email-worker
 * 2. ts-node src/workers/runners/email-worker.ts
 * 3. node dist/workers/runners/email-worker.js (production)
 */

// Get concurrency from environment variable or use default from config
const concurrency = parseInt(process.env.EMAIL_WORKER_CONCURRENCY || emailProcessorConfig.concurrency.toString(), 10);

console.log(`📧 Starting email worker with concurrency: ${concurrency}`);

// Create email worker with specific concurrency
const emailWorker = createWorker(
    emailProcessorConfig.name,
    emailProcessorConfig.processor,
    { concurrency }
);

// Event handlers
emailWorker.on('completed', job => {
    console.log(`✅ Email job ${job.id} completed successfully`);
});

emailWorker.on('failed', (job, err) => {
    console.error(`❌ Email job ${job?.id} failed:`, err.message);
});

emailWorker.on('progress', (job, progress) => {
    console.log(`⏳ Email job ${job.id} progress: ${progress}%`);
});

console.log(`🚀 Email worker is running... (${emailProcessorConfig.description})`);
console.log('   Press Ctrl+C to stop');

// Handle graceful shutdown
process.on('SIGINT', async () => {
    console.log('Shutting down email worker...');
    await emailWorker.close();
    console.log('Email worker closed.');
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('Shutting down email worker...');
    await emailWorker.close();
    console.log('Email worker closed.');
    process.exit(0);
}); 