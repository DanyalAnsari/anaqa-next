export type ErrorCode =
	| "NOT_FOUND"
	| "UNAUTHORIZED"
	| "FORBIDDEN"
	| "VALIDATION_ERROR"
	| "CONFLICT"
	| "RATE_LIMITED"
	| "INTERNAL_ERROR"
	| "DB_ERROR"
	| "EXTERNAL_SERVICE_ERROR";

export class AppError extends Error {
	public code: ErrorCode;
	public statusCode: number;
	public metadata?: Record<string, unknown>;
	constructor(
		message: string = "Something went wrong !",
		code: ErrorCode = "INTERNAL_ERROR",
		statusCode: number = 500,
		metadata?: Record<string, unknown>,
	) {
		super(message);
		this.code = code;
		this.name = this.constructor.name;
		this.statusCode = statusCode;
		this.metadata = metadata;
	}
}

// Specific errors

export class NotFoundError extends AppError {
	constructor(resource: string, id?: string) {
		super(
			`${resource}${id ? ` with id ${id}` : ""} not found`,
			"NOT_FOUND",
			404,
		);
	}
}

export class UnauthorizedError extends AppError {
	constructor(message = "You must be logged in") {
		super(message, "UNAUTHORIZED", 401);
	}
}

export class ForbiddenError extends AppError {
	constructor(message = "You don't have permission to do this") {
		super(message, "FORBIDDEN", 403);
	}
}

export class ConflictError extends AppError {
	constructor(message: string) {
		super(message, "CONFLICT", 409);
	}
}

export class RateLimitError extends AppError {
	constructor(retryAfterSeconds?: number) {
		super("Too many requests", "RATE_LIMITED", 429, { retryAfterSeconds });
	}
}

export class ValidationError extends AppError {
	constructor(message = "Invalid input", metadata?: Record<string, unknown>) {
		super(message, "VALIDATION_ERROR", 400, metadata);
	}
}

// Type guard
export function isAppError(error: unknown): error is AppError {
	return error instanceof AppError;
}

export function handleActionError(
	error: unknown,
	fallbackMessage: string,
): { success: false; error: string } {
	if (isAppError(error)) {
		return { success: false, error: error.message };
	}
	console.error(`${fallbackMessage}:`, error);
	return { success: false, error: fallbackMessage };
}
