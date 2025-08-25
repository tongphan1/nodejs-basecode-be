// src/services/UserService.ts
import { BaseReturn, returnPaginated, returnSuccess } from '../core/responses/base-return';
import { transformUser } from '../transformers/user.transformer';
import { UserRepository, userRepository } from '../core/repositories/user.repository';
import { paginatedTransform } from '../transformers/paginated.transformer';
import { BaseException } from '../exceptions';
import { ErrorCode } from '../shared/enums/error-code.enum';
import { BaseService } from './base.service';
import { JobNames, SendEmailPayload } from '../infrastructure/jobs/job.types';
import { emailQueue } from '../infrastructure/jobs/queue-factory';
import { Prisma } from '@prisma/client';
import { StatusCode } from '../shared/enums/status-code.enum';
import { hashString } from '../utils/encryption';

/**
 * @description User service
 * @class UserService
 * @param {UserRepository} repository - User repository
 * @returns {Promise<{user: any, message: string, statusCode: number}>} - User and message
 */
export class UserService extends BaseService {
    private repository: UserRepository;

    constructor(repository: UserRepository = userRepository) {
        super();
        this.repository = repository;
    }

    async createUser(data: { email: string; password: string; name?: string }): Promise<BaseReturn<any>> {
        return this.executeOperation(async () => {
            const existingUser = await this.repository.findUnique({ email: data.email });

            if (existingUser) {
                throw new BaseException({
                    message: 'Email already exists',
                    statusCode: StatusCode.BAD_REQUEST,
                    code: ErrorCode.ENTITY_EXISTS,
                    details: { field: 'email' }
                });
            }

            const hashedPassword = await hashString(data.password);
            const paramCreateUser: Prisma.UserCreateInput = {
                email: data.email,
                password: hashedPassword,
            };
            const user = await this.repository.create(paramCreateUser);

            // send email to user
            const sendData: SendEmailPayload = {
                to: user.email,
                subject: 'Welcome to our app',
                body: 'Thank you for registering with us'
            };
            const job = await emailQueue.add(JobNames.SEND_EMAIL, sendData)

            console.log(`✅ Email job added successfully with ID: ${job.id}`);

            return returnSuccess(transformUser(user), 'Registration successful', 201);
        }, 'Failed to create user');
    }

    async getUserById(id: number): Promise<BaseReturn<any>> {
        return this.executeOperation(async () => {
            const user = await this.repository.findOrFail(id);
            return returnSuccess(transformUser(user), 'User fetched successfully');
        }, 'Failed to fetch user');
    }

    async getUsersWithPagination(params: any): Promise<BaseReturn<any>> {
        return this.executeOperation(async () => {
            const page = parseInt(params.page as string) || 1;
            const limit = parseInt(params.limit as string) || 10;

            const where = await this.repository.applyFilters(params);
            const results = await this.repository.paginate({
                page,
                limit,
                where,
                orderBy: params?.orderBy || null
            });
            return returnPaginated(paginatedTransform(results, transformUser), 'Users retrieved successfully');
        }, 'Failed to retrieve users');
    }

    async updateUser(id: number, data: Partial<{ email: string; name: string; }>): Promise<BaseReturn<any>> {
        return this.executeOperation(async () => {
            const user = await this.repository.update({ id }, data);
            return returnSuccess(transformUser(user), 'User updated successfully');
        }, 'Failed to update user');
    }

    async deleteUser(id: number): Promise<BaseReturn<any>> {
        return this.executeOperation(async () => {
            await this.repository.deleteById(id);
            return returnSuccess(null, 'User deleted successfully');
        }, 'Failed to delete user');
    }
}

export const userService = new UserService();