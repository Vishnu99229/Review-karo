export class AppError extends Error {
  constructor(
    message: string,
    public readonly userMessage: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function getUserMessage(error: unknown, fallback: string) {
  if (error instanceof AppError) {
    return error.userMessage;
  }

  return fallback;
}
