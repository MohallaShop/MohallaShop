// backend/src/utils/response.ts
// Standardized JSON response formatters

export function apiSuccess<T = any>(data: T, message?: string, meta?: Record<string, any>) {
  return {
    success: true,
    data,
    ...(message ? { message } : {}),
    ...(meta ? meta : {}),
  };
}

export function apiError(error: string, code?: string | number, details?: any) {
  return {
    success: false,
    error,
    ...(code ? { code } : {}),
    ...(details ? { details } : {}),
  };
}
