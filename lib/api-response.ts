import { NextResponse } from "next/server";

type ApiErrorCode =
    | "BAD_REQUEST"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "NOT_FOUND"
    | "RATE_LIMITED"
    | "VALIDATION_ERROR"
    | "INTERNAL_ERROR";

const STATUS_MAP: Record<ApiErrorCode, number> = {
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    RATE_LIMITED: 429,
    VALIDATION_ERROR: 422,
    INTERNAL_ERROR: 500,
};

export function apiError(code: ApiErrorCode, message: string, details?: unknown) {
    return NextResponse.json(
        { error: { code, message, ...(details ? { details } : {}) } },
        { status: STATUS_MAP[code] }
    );
}

export function apiSuccess<T>(data: T, status = 200) {
    return NextResponse.json(data, { status });
}
