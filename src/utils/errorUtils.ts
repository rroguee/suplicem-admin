export interface ApiErrorPayload {
  message?: string;
  errors?: unknown;
  [key: string]: unknown;
}

export interface ApiErrorShape {
  response?: {
    status?: number;
    data?: ApiErrorPayload;
  };
  message?: string;
}

export function getApiError(error: unknown): ApiErrorShape {
  return typeof error === "object" && error !== null ? (error as ApiErrorShape) : {};
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  const apiError = getApiError(error);
  return apiError.response?.data?.message || apiError.message || fallback;
}

export function getApiErrorStatus(error: unknown): number | undefined {
  return getApiError(error).response?.status;
}

export function getApiErrorLogMessage(error: unknown): string {
  const apiError = getApiError(error);
  return apiError.response?.data?.message || apiError.message || String(error);
}

export function getApiValidationMessages(error: unknown): string[] {
  const errors = getApiError(error).response?.data?.errors;
  if (!Array.isArray(errors)) return [];

  return errors.map((item) => {
    if (typeof item === "object" && item !== null) {
      const message = (item as { message?: unknown }).message;
      if (typeof message === "string") return message;
    }
    return String(item);
  });
}
