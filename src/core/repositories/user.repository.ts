import { User, Prisma } from '@prisma/client';
import { prisma } from '../../infrastructure/config/db';
import { BaseRepository } from './base.repository';

interface FilterParams {
    email?: string;
    id?: number;
    search?: string;
}

/**
 * @description User repository
 * @class UserRepository
 * @returns {Promise<User | null>} - User
 */
export class UserRepository extends BaseRepository<
    User,
    Prisma.UserCreateInput,
    Prisma.UserUpdateInput,
    Prisma.UserWhereUniqueInput
> {
    constructor() {
        super(prisma, 'User');
    }

    async findByEmail(email: string): Promise<User | null> {
        return this.findUnique({ email });
    }

    async applyFilters(params: FilterParams): Promise<Prisma.UserWhereInput> {
        const filters: Prisma.UserWhereInput = {};
        if (params.email) {
            filters.email = {
                contains: params.email,
            };
        }
        if (params.id) {
            const id = typeof params.id === 'string' ? parseInt(params.id) : params.id;
            filters.id = id;
        }
        if (params.search) {
            filters.OR = [
                { email: { contains: params.search } },
            ];
        }

        return filters;
    }
}

export const userRepository = new UserRepository();

