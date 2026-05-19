import { toast } from 'sonner';

export interface ErrorResponse {
  message: string;
  code: string;
  status: number;
  isDevelopment: boolean;
}

export class AppError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number = 500, code: string = 'ERROR') {
    super(message);
    this.status = status;
    this.code = code;
    this.name = 'AppError';
  }
}

// Central error handler for all error types
export const handleError = (
  error: unknown,
  context?: string
): ErrorResponse => {
  const isDevelopment = process.env.NODE_ENV === 'development';

  let message = 'Something went wrong. Please try again.';
  let status = 500;
  let code = 'UNKNOWN_ERROR';

  // Handle AppError
  if (error instanceof AppError) {
    message = error.message;
    status = error.status;
    code = error.code;
  }
  // Handle standard Error
  else if (error instanceof Error) {
    message = error.message || message;
  }
  // Handle string errors
  else if (typeof error === 'string') {
    message = error;
  }
  // Handle API responses with error details
  else if (error && typeof error === 'object') {
    const err = error as any;
    message = err.message || err.error || message;
    status = err.status || status;
    code = err.code || code;
  }

  // Log error for debugging
  if (isDevelopment) {
    console.error(`[ErrorHandler - ${context || 'Unknown'}]`, {
      message,
      status,
      code,
      originalError: error,
    });
  }

  return {
    message,
    code,
    status,
    isDevelopment,
  };
};

// Convert HTTP status codes to user-friendly messages
export const getHttpErrorMessage = (status: number): string => {
  const errorMessages: Record<number, string> = {
    400: 'Invalid request. Please check your input and try again.',
    401: 'Your session has expired. Please log in again.',
    403: 'You don\'t have permission to access this resource.',
    404: 'The requested resource was not found.',
    409: 'A conflict occurred. Please refresh and try again.',
    422: 'The submitted data is invalid. Please check your input.',
    429: 'Too many requests. Please try again later.',
    500: 'Server error. Please try again later.',
    502: 'Bad gateway. Please try again later.',
    503: 'Service unavailable. Please try again later.',
  };

  return errorMessages[status] || 'An error occurred. Please try again.';
};

// Show error toast notification
export const showErrorToast = (
  error: unknown,
  context?: string,
  duration: number = 4000
) => {
  const errorInfo = handleError(error, context);
  
  // Don't show toast for certain status codes that should redirect
  if (errorInfo.status === 401 || errorInfo.status === 403) {
    return;
  }

  toast.error(errorInfo.message, {
    duration,
    position: 'top-right',
  });
};

// Show success toast notification
export const showSuccessToast = (
  message: string,
  duration: number = 3000
) => {
  toast.success(message, {
    duration,
    position: 'top-right',
  });
};

// Handle API error responses with automatic redirects
export const handleApiError = async (
  error: unknown,
  context?: string,
  showToast: boolean = true
) => {
  const errorInfo = handleError(error, context);

  // Handle 401 Unauthorized - redirect to login
  if (errorInfo.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      window.location.href = '/login';
    }
    return errorInfo;
  }

  // Handle 403 Forbidden - redirect to forbidden page
  if (errorInfo.status === 403) {
    if (typeof window !== 'undefined') {
      window.location.href = '/forbidden';
    }
    return errorInfo;
  }

  // Show error toast for other errors
  if (showToast) {
    showErrorToast(error, context);
  }

  return errorInfo;
};

// Retry logic for failed requests
export const retryWithExponentialBackoff = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelayMs: number = 1000,
  backoffMultiplier: number = 2
): Promise<T> => {
  let lastError: Error | unknown;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      if (attempt < maxRetries - 1) {
        const delayMs = initialDelayMs * Math.pow(backoffMultiplier, attempt);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  
  throw lastError;
};

// Validate API response
export const validateApiResponse = <T>(
  response: any,
  context: string
): T | null => {
  if (!response) {
    throw new AppError(
      'No response from server',
      500,
      'EMPTY_RESPONSE'
    );
  }

  if (!response.success) {
    throw new AppError(
      response.error || 'Request failed',
      response.status || 500,
      'API_ERROR'
    );
  }

  if (!response.data) {
    throw new AppError(
      'No data in response',
      500,
      'NO_DATA'
    );
  }

  return response.data as T;
};
