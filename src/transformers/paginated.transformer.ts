import { PaginatedResult } from "../core/types/pagination";

export const paginatedTransform = <T, R>(
    result: PaginatedResult<T>,
    transformer: (item: T) => R
): PaginatedResult<R> => {
    return {
        data: result.data.map(transformer),
        pagination: result.pagination,
    };
};
