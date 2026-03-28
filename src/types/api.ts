export interface PaginatedResponse<T> {
  data: T[];
  nextCursor: string | null;
  currentCursor: string | null;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}
