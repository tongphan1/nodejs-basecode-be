import { StatusCode } from "../shared/enums/status-code.enum";

export interface GraphQLResponse<T = any> {
    data?: T;
    errors?: Array<{
        message: string;
        locations?: Array<{
            line: number;
            column: number;
        }>;
        path?: Array<string | number>;
        extensions?: any;
    }>;
}

export interface GraphQLRequest {
    query: string;
    variables?: Record<string, any>;
    operationName?: string;
}

export interface GraphQLClientConfig {
    endpoint: string;
    timeout?: number;
    maxRetries?: number;
    headers?: Record<string, string>;
}

export class BaseGraphQLClient {
    protected endpoint: string;
    protected timeout: number;
    protected maxRetries: number;
    protected headers: Record<string, string>;

    constructor(config: GraphQLClientConfig) {
        this.endpoint = config.endpoint;
        this.timeout = config.timeout || 10000; // 10 seconds
        this.maxRetries = config.maxRetries || 3;
        this.headers = {
            'Content-Type': 'application/json',
            ...config.headers,
        };
    }

    protected async executeWithTimeout<T>(
        promise: Promise<T>,
        timeoutMs: number
    ): Promise<T> {
        const timeoutPromise = new Promise<never>((_, reject) => {
            setTimeout(() => reject(new Error('Request timeout')), timeoutMs);
        });

        return Promise.race([promise, timeoutPromise]);
    }

    protected async shouldRetry(error: any, attempt: number): Promise<boolean> {
        if (attempt >= this.maxRetries) {
            return false;
        }

        // Retry on network errors
        if (error.name === 'TypeError' && error.message.includes('fetch')) {
            return true;
        }

        // Retry on timeout
        if (error.message === 'Request timeout') {
            return true;
        }

        // Retry on HTTP errors
        if (error.status) {
            // Retry on 429 (rate limit) and 5xx errors
            return error.status === StatusCode.TOO_MANY_REQUESTS || (error.status >= StatusCode.INTERNAL_SERVER_ERROR && error.status < StatusCode.SERVICE_UNAVAILABLE);
        }

        return false;
    }

    protected async delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    protected getRetryDelay(attempt: number): number {
        // Exponential backoff: 1s, 2s, 4s
        return Math.min(1000 * Math.pow(2, attempt - 1), 10000);
    }

    async query<T = any>(
        query: string,
        variables?: Record<string, any>,
        operationName?: string
    ): Promise<GraphQLResponse<T>> {
        const request: GraphQLRequest = {
            query,
            variables,
            operationName,
        };

        return this.executeRequest<T>(request);
    }

    async mutation<T = any>(
        mutation: string,
        variables?: Record<string, any>,
        operationName?: string
    ): Promise<GraphQLResponse<T>> {
        const request: GraphQLRequest = {
            query: mutation,
            variables,
            operationName,
        };

        return this.executeRequest<T>(request);
    }

    protected async executeRequest<T>(
        request: GraphQLRequest
    ): Promise<GraphQLResponse<T>> {
        let lastError: any;

        for (let attempt = 1; attempt <= this.maxRetries + 1; attempt++) {
            try {
                const response = await this.executeWithTimeout(
                    this.makeRequest<T>(request),
                    this.timeout
                );

                return response;
            } catch (error: any) {
                lastError = error;
                if (await this.shouldRetry(error, attempt)) {
                    const delayMs = this.getRetryDelay(attempt);
                    console.warn(
                        `GraphQL request failed (attempt ${attempt}/${this.maxRetries + 1}), retrying in ${delayMs}ms...`,
                        error.message
                    );
                    await this.delay(delayMs);
                    continue;
                }

                break;
            }
        }

        throw lastError;
    }

    protected async makeRequest<T>(
        request: GraphQLRequest
    ): Promise<GraphQLResponse<T>> {
        const response = await fetch(this.endpoint, {
            method: 'POST',
            headers: this.headers,
            body: JSON.stringify(request),
        });

        if (!response.ok) {
            const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
            (error as any).status = response.status;
            throw error;
        }

        const result: GraphQLResponse<T> = await response.json();

        // Check for GraphQL errors
        if (result.errors && result.errors.length > 0) {
            const error = new Error(
                `GraphQL Error: ${result.errors.map(e => e.message).join(', ')}`
            );
            (error as any).graphQLErrors = result.errors;
            throw error;
        }

        return result;
    }

    // Utility method to set additional headers
    setHeader(key: string, value: string): void {
        this.headers[key] = value;
    }

    // Utility method to remove headers
    removeHeader(key: string): void {
        delete this.headers[key];
    }
}