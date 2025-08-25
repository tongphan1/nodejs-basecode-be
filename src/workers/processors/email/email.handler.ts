// src/workers/processors/email/email.handler.ts
import { Job } from 'bullmq';
import { SendEmailPayload, JobNames } from '../../../infrastructure/jobs/job.types';
import nodemailer from 'nodemailer';
import { container } from 'tsyringe';
import { OrderService } from '../../../services/order.service';

/**
 * Email job handler - contains the actual logic for processing email jobs
 * 
 * This is the function that gets executed when a job is processed from the queue
 */
export const processEmail = async (job: Job<SendEmailPayload>): Promise<any> => {
    const { to, subject, body, attachments } = job.data;

    // Log job start
    console.log(`[${JobNames.SEND_EMAIL}] Sending email to ${typeof to === 'string' ? to : to.join(', ')}`);

    try {
        // Update job progress
        await job.updateProgress(10);

        // TODO: Actual email sending implementation
        // This would connect to your email provider/service

        // Simulate email sending with delay
        await new Promise(resolve => setTimeout(resolve, 500));
        await job.updateProgress(50);

        // Process attachments if any
        if (attachments?.length) {

            // get order by id
            const orderService = container.resolve(OrderService);
            const order = await orderService.getOrderById(1);

            // Simulate attachment processing
            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASS,
                },
            });
            const info = await transporter.sendMail({
                from: `"My App" <${process.env.SMTP_USER}>`,
                to,
                subject,
                html: body,
                attachments: attachments.map(attachment => ({
                    filename: attachment.name,
                    content: attachment.content,
                })),
            });

            console.log('Email sent:', info.messageId);

            await new Promise(resolve => setTimeout(resolve, 300));
            await job.updateProgress(80);
        }

        // Finalize
        await job.updateProgress(100);
        console.log(`[${JobNames.SEND_EMAIL}] Email sent successfully`);

        return { success: true, recipient: to };
    } catch (error: any) {
        console.error(`[${JobNames.SEND_EMAIL}] Failed to send email:`, error.message);
        throw error; // Rethrow to mark job as failed
    }
}; 