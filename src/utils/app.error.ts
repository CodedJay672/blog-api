export class AppError extends Error {
  public readonly statusCode: number;
  public readonly status: string;
  public readonly details?: Record<string, unknown>;

  constructor(
    statusCode: number = 500,
    message: string,
    status: string = "InternalServerError",
    details?: Record<string, unknown>,
  ) {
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
