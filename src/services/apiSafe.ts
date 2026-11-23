import { getApiError, getApiErrorMessage } from "@/utils/errorUtils";

export interface ApiResponse<T = unknown> {
    success: boolean;
    status: number;
    message?: string;
    data?: T;
  }
  
  export async function safeRequest<T = unknown>(
    request: () => Promise<{ status: number; data: T }>
  ): Promise<ApiResponse<T>> {
    try {
      const response = await request();
      return {
        success: true,
        status: response.status,
        data: response.data,
      };
    } catch (error: unknown) {
      const apiError = getApiError(error);
      return {
        success: false,
        status: apiError.response?.status || 500,
        message: getApiErrorMessage(error, "Error inesperado del servidor"),
        data: apiError.response?.data as T | undefined,
      };
    }
  }
