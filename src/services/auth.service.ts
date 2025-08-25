import bcrypt from 'bcrypt';
import jwt, {
    JsonWebTokenError,
    TokenExpiredError,
    SignOptions,
    JwtPayload
} from 'jsonwebtoken';
import crypto from 'crypto';
import { returnError, returnSuccess } from '../core/responses/base-return';
import { ErrorCode } from '../shared/enums/error-code.enum';
import { ErrorException } from '../exceptions';
import { UserRepository, userRepository } from '../core/repositories/user.repository';
import { parseDurationToSeconds } from '../utils/helpers';
import { StatusCode } from '../shared/enums/status-code.enum';
import { verifyString } from '../utils/encryption';
import { Request } from 'express';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

export interface UserPayload {
    id: number;
    email: string;
}

interface RefreshTokenPayload extends JwtPayload {
    user: UserPayload;
    tokenId: string;
    type: 'refresh';
}

// Token generators
export const generateAccessToken = (user: UserPayload): string => {
    return jwt.sign({ user }, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN as unknown as number
    });
};

export const generateRefreshToken = (user: UserPayload): string => {
    const payload: RefreshTokenPayload = {
        user,
        tokenId: crypto.randomUUID(),
        type: 'refresh'
    };

    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: JWT_REFRESH_EXPIRES_IN as unknown as number
    });
};

export const tokenTransformer = (user: UserPayload) => ({
    access_token: generateAccessToken(user),
    refresh_token: generateRefreshToken(user),
    expires_in: parseDurationToSeconds(JWT_EXPIRES_IN),
    refresh_token_expires_in: parseDurationToSeconds(JWT_REFRESH_EXPIRES_IN),
    type: 'Bearer'
});

export const verifyToken = <T = any>(token: string): T => {
    return jwt.verify(token, JWT_SECRET) as T;
};

/**
 * @description Auth service
 * @class AuthService
 * @param {UserRepository} repository - User repository
 * @returns {Promise<{token: string, refresh_token: string, expires_in: number, refresh_token_expires_in: number, type: string}>} - Token and refresh token
 */
export class AuthService {
    constructor(private repository: UserRepository = userRepository) { }

    async login(email: string, password: string) {
        try {
            const user = await this.repository.findUnique({ email });
            if (!user || !(await verifyString(password, user.password))) {
                throw new ErrorException({
                    message: 'Invalid credentials',
                    statusCode: StatusCode.BAD_REQUEST,
                    code: ErrorCode.UNAUTHORIZED
                });
            }

            return returnSuccess({ token: tokenTransformer(user) }, 'Login successful');
        } catch (error: any) {
            return returnError(error.message, error.statusCode, error.details);
        }
    }

    async refreshToken(req: Request) {
        try {
            const token = req.body.refresh_token;
            const payload = verifyToken<RefreshTokenPayload>(token);

            if (!payload.user || payload.type !== 'refresh') {
                throw new ErrorException({
                    message: 'Invalid refresh token',
                    statusCode: StatusCode.BAD_REQUEST,
                    code: ErrorCode.UNAUTHORIZED
                });
            }

            return returnSuccess(
                { token: tokenTransformer(payload.user) },
                'Refresh token successful'
            );
        } catch (error: any) {
            if (error instanceof JsonWebTokenError || error instanceof TokenExpiredError) {
                throw new ErrorException({
                    message: error.message || 'Invalid token',
                    statusCode: StatusCode.BAD_REQUEST,
                    code: ErrorCode.UNAUTHORIZED
                });
            }
            return returnError(error.message, error.statusCode, error.details);
        }
    }
}

export const authService = new AuthService();
