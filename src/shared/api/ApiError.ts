const HTTP_CLIENT_ERROR_MIN = 400
const HTTP_SERVER_ERROR_MIN = 500
const HTTP_NOT_FOUND = 404

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }

  get isClientError(): boolean {
    return this.status >= HTTP_CLIENT_ERROR_MIN && this.status < HTTP_SERVER_ERROR_MIN
  }

  get isNotFound(): boolean {
    return this.status === HTTP_NOT_FOUND
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError
