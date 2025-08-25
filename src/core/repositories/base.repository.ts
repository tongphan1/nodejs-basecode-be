import { Prisma, PrismaClient } from '@prisma/client';
import { PaginationOptions, PaginatedResult } from '../types/pagination';
import { ErrorCode } from '../../shared/enums/error-code.enum';
import { buildOrderByMultiple } from '../../utils/api-response';
import { BaseException, DatabaseException } from '../../exceptions';
import { StatusCode } from '../../shared/enums/status-code.enum';

/**
 * @description Base repository
 * @class BaseRepository
 * @param {PrismaClient} prisma - Prisma client
 * @param {Prisma.ModelName} modelName - Model name
 * @returns {Promise<T | null>} - T
 */
export class BaseRepository<T, CreateInput, UpdateInput, WhereUniqueInput, Include = {}> {
    protected prisma: PrismaClient;
    protected modelName: Prisma.ModelName;

    private modelDelegate: any;

    constructor(prisma: PrismaClient, modelName: Prisma.ModelName) {
        this.prisma = prisma;
        this.modelName = modelName;

        this.modelDelegate = (this.prisma as any)[this.modelName];
    }

    async create(data: CreateInput, include?: Include): Promise<T> {
        return this.run(async () => {
            return await this.modelDelegate.create({
                data,
                ...(include && { include })
            });
        })
    }

    async createMany(data: CreateInput[], skipDuplicates = false): Promise<Prisma.BatchPayload> {
        return this.run(async () => {
            return await this.modelDelegate.createMany({
                data,
                skipDuplicates
            });
        });
    }

    async findUnique(where: WhereUniqueInput, include?: Include): Promise<T | null> {
        return this.run(async () => {
            return await this.modelDelegate.findUnique({
                where,
                ...(include && { include })
            });
        })
    }

    async findOrFail(id: any, include?: Include): Promise<T> {
        if (id === undefined || id === null || isNaN(id)) {
            throw new BaseException({
                message: `Invalid ${this.modelName} ID`,
                statusCode: StatusCode.BAD_REQUEST,
                code: ErrorCode.VALIDATION_ERROR
            });
        }

        return this.run(async () => {
            const where = { id: id } as WhereUniqueInput;
            const record = await this.findUnique(where, include);
            if (!record) {
                throw new BaseException({
                    message: `${this.modelName} not found`,
                    statusCode: StatusCode.NOT_FOUND,
                    code: ErrorCode.NOT_FOUND
                });
            }
            return record;
        })
    }

    async findMany(params: {
        where?: any;
        orderBy?: any;
        include?: Include;
    }): Promise<T[]> {
        return this.run(async () => {
            const { where, orderBy, include } = params;
            return await this.modelDelegate.findMany({
                ...(where && { where }),
                ...(orderBy && { orderBy }),
                ...(include && { include })
            });
        })
    }

    async update(where: WhereUniqueInput, data: UpdateInput, include?: Include): Promise<T> {
        return this.run(async () => {
            return await this.modelDelegate.update({
                where,
                data,
                ...(include && { include })
            });
        })
    }

    async delete(where: WhereUniqueInput): Promise<T> {
        return this.run(async () => {
            return await this.modelDelegate.delete({
                where
            });
        })
    }

    async deleteById(id: number): Promise<T> {
        if (id === undefined || id === null || isNaN(id)) {
            throw new BaseException({
                message: `Invalid ${this.modelName} ID`,
                statusCode: StatusCode.BAD_REQUEST,
                code: ErrorCode.VALIDATION_ERROR
            });
        }

        return this.run(async () => {
            const where = { id: id };
            return await this.modelDelegate.delete({
                where
            });
        })
    }

    async count(where?: Prisma.InputJsonValue): Promise<number> {
        return this.run(async () => {
            return await this.modelDelegate.count({
                ...(where && { where })
            });
        })
    }

    async paginate(options: PaginationOptions & {
        where?: any;
        orderBy?: any;
        include?: Include;
    }): Promise<PaginatedResult<T>> {
        return this.run(async () => {
            const { page = 1, limit = 10, where, orderBy, include } = options;
            // Ensure page and limit are valid
            const validatedPage = Math.max(1, page);
            const validatedLimit = Math.min(100, Math.max(1, limit));
            const skip = (validatedPage - 1) * validatedLimit;

            // get Field in model
            const buildOrderBy = buildOrderByMultiple(orderBy);
            const [items, total] = await Promise.all([
                this.modelDelegate.findMany({
                    skip,
                    take: validatedLimit,
                    ...(where && typeof where === 'object' ? { where } : {}),
                    ...(buildOrderBy && { orderBy: buildOrderBy }),
                    ...(include && { include })
                }),
                this.count(where)
            ]);

            return {
                data: items,
                pagination: {
                    total,
                    page: validatedPage,
                    limit: validatedLimit,
                    totalPages: Math.ceil(total / validatedLimit),
                    hasNextPage: skip + validatedLimit < total,
                    hasPreviousPage: validatedPage > 1
                }
            };
        })
    }

    // Method to execute custom queries
    async executeRaw(query: string, params: any[]): Promise<any> {
        return this.run(async () => {
            return await this.prisma.$queryRawUnsafe(query, ...params);
        })
    }

    protected async run<R>(fn: () => Promise<R>): Promise<R> {
        try {
            return await fn();
        } catch (err: any) {
            if (err instanceof BaseException) {
                throw err;
            }
            throw DatabaseException.fromPrismaError(err);
        }
    }
}