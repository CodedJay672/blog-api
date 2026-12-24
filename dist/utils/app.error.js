export class AppError extends Error {
    constructor(statusCode = 500, message, status = "InternalServerError", details) {
        super(message);
        this.statusCode = statusCode;
        this.status = status;
        this.details = details;
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, this.constructor);
        }
        Object.setPrototypeOf(this, AppError.prototype);
    }
}
