# Error Handling Guide

Complete guide to error handling in the Sales Forecasting Dashboard.

## Overview

The application implements a comprehensive error handling strategy across three layers:

1. **API Layer** - HTTP request handling and error mapping
2. **Component Layer** - UI error states and recovery
3. **Global Layer** - Error boundaries and fallback pages

## Error Pages

### 404 - Not Found
- **Route:** `/not-found`
- **Trigger:** User navigates to non-existent route
- **Content:** User-friendly message with navigation links

### 401 - Unauthorized
- **Route:** `/unauthorized`
- **Trigger:** Authentication token expired or missing
- **Behavior:** Auto-redirects from API layer
- **Content:** Session expired message with re-login link

### 403 - Forbidden
- **Route:** `/forbidden`
- **Trigger:** User lacks required permissions
- **Behavior:** Auto-redirects from API layer
- **Content:** Permission denied message with admin contact

### 500 - Server Error
- **Handled by:** `app/global-error.tsx`
- **Trigger:** Unhandled runtime error
- **Content:** Error details (dev mode), retry button

## API Layer Error Handling

### API Client
**Location:** `lib/api-client.ts`

```typescript
// Automatic error handling
const { success, data, error, status } = await apiClient.get('/endpoint');

if (!success) {
  // Handle error automatically
  // 401 → Redirects to /login
  // 403 → Redirects to /forbidden
  // Other → Returns error message
}
```

### Error Handler Utility
**Location:** `lib/error-handler.ts`

#### handleError
Central error handler for all error types:

```typescript
import { handleError } from '@/lib/error-handler';

try {
  // Operation
} catch (error) {
  const errorInfo = handleError(error, 'Context');
  console.log(errorInfo);
  // {
  //   message: "Error description",
  //   code: "ERROR_CODE",
  //   status: 500,
  //   isDevelopment: true
  // }
}
```

#### showErrorToast
Display user-friendly error notifications:

```typescript
import { showErrorToast } from '@/lib/error-handler';

try {
  await api.operation();
} catch (error) {
  showErrorToast(error, 'Operation name');
  // Shows: "Error description" toast notification
}
```

#### showSuccessToast
Display success notifications:

```typescript
import { showSuccessToast } from '@/lib/error-handler';

await api.operation();
showSuccessToast('Operation completed successfully');
```

#### handleApiError
Handle API errors with automatic redirects:

```typescript
import { handleApiError } from '@/lib/error-handler';

try {
  const result = await api.getSecureData();
} catch (error) {
  const errorInfo = await handleApiError(error, 'Fetch secure data');
  // 401 → Redirects to /login
  // 403 → Redirects to /forbidden
  // Others → Shows toast
}
```

#### HTTP Status Code Mapping
`getHttpErrorMessage()` converts HTTP codes to user messages:

```typescript
import { getHttpErrorMessage } from '@/lib/error-handler';

const message = getHttpErrorMessage(401);
// "Your session has expired. Please log in again."
```

Supported codes:
- 400: Invalid request
- 401: Session expired
- 403: Permission denied
- 404: Not found
- 409: Conflict
- 422: Invalid data
- 429: Rate limit
- 500: Server error
- 502: Bad gateway
- 503: Service unavailable

## Component-Level Error Handling

### Pattern 1: State-Based Error Handling
```typescript
import { useState, useEffect } from 'react';
import { showErrorToast } from '@/lib/error-handler';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

function MyComponent() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const { success, data: responseData, error: apiError } = await api.getData();
        
        if (!success) {
          throw new Error(apiError);
        }
        
        setData(responseData);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load data';
        setError(message);
        showErrorToast(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  return (
    <>
      {isLoading && <ChartSkeleton />}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {data && <YourComponent data={data} />}
    </>
  );
}
```

### Pattern 2: Error Boundary
```typescript
import { ErrorBoundary } from '@/components/error-boundary';

export default function Page() {
  return (
    <ErrorBoundary>
      <MyComponent />
    </ErrorBoundary>
  );
}
```

### Pattern 3: Form Error Handling
```typescript
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { showErrorToast, showSuccessToast } from '@/lib/error-handler';

function MyForm() {
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setIsSubmitting(true);
      setErrors({});
      
      // Validate
      const validation = validateForm(formData);
      if (!validation.isValid) {
        setErrors(validation.errors);
        return;
      }
      
      // Submit
      const { success, error, errors: apiErrors } = await api.submitForm(formData);
      
      if (!success) {
        if (apiErrors) {
          setErrors(apiErrors);
        } else {
          throw new Error(error);
        }
        return;
      }
      
      showSuccessToast('Form submitted successfully');
      setFormData({});
    } catch (error) {
      showErrorToast(error, 'Form submission');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Input
          name="email"
          type="email"
          placeholder="Email"
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
        {errors.email && <p className="text-destructive text-sm">{errors.email[0]}</p>}
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting...' : 'Submit'}
      </Button>
    </form>
  );
}
```

## Empty States

Use the `EmptyState` component when no data is available:

```typescript
import { EmptyState } from '@/components/empty-state';
import { Package } from 'lucide-react';

function ProductsList() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load products...

  if (isLoading) return <TableSkeleton />;

  if (products.length === 0) {
    return (
      <EmptyState
        title="No Products"
        description="You haven't created any products yet."
        icon={<Package className="w-8 h-8" />}
        action={{
          label: "Create Product",
          onClick: () => setOpenDialog(true)
        }}
      />
    );
  }

  return <ProductsTable products={products} />;
}
```

## Error Recovery

### Retry Button Pattern
```typescript
function DataComponent() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const loadData = async () => {
    try {
      setError(null);
      const { success, data: response, error: apiError } = await api.getData();
      
      if (!success) throw new Error(apiError);
      setData(response);
    } catch (err) {
      setError(err.message);
      showErrorToast(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (error) {
    return (
      <div className="p-6 text-center">
        <p className="text-destructive mb-4">{error}</p>
        <Button onClick={loadData}>Try Again</Button>
      </div>
    );
  }

  return data ? <Content data={data} /> : <Skeleton />;
}
```

## Async Operations

### Polling Pattern (AI Forecasting)
```typescript
import { useState, useEffect } from 'react';
import { showErrorToast } from '@/lib/error-handler';

function ForecastComponent() {
  const [jobId, setJobId] = useState(null);
  const [status, setStatus] = useState(null);
  const [result, setResult] = useState(null);

  // Submit forecast
  const handleSubmitForecast = async () => {
    try {
      const { success, data, error } = await aiApi.forecast();
      
      if (!success) throw new Error(error);
      
      setJobId(data.id);
      setStatus('processing');
    } catch (error) {
      showErrorToast(error, 'Forecast submission');
    }
  };

  // Poll status
  useEffect(() => {
    if (!jobId) return;

    const pollInterval = setInterval(async () => {
      try {
        const { success, data, error } = await aiApi.getForecastStatus(jobId);
        
        if (!success) throw new Error(error);
        
        setStatus(data.status);
        
        if (data.status === 'completed') {
          setResult(data.result);
          clearInterval(pollInterval);
        } else if (data.status === 'failed') {
          throw new Error('Forecast job failed');
        }
      } catch (error) {
        showErrorToast(error, 'Forecast status check');
        clearInterval(pollInterval);
      }
    }, 2000);

    return () => clearInterval(pollInterval);
  }, [jobId]);

  return (
    <div>
      {!jobId && <Button onClick={handleSubmitForecast}>Start Forecast</Button>}
      {status === 'processing' && <Spinner />}
      {result && <ForecastResult data={result} />}
    </div>
  );
}
```

## Validation Errors

### Field-Level Validation
```typescript
import { Input } from '@/components/ui/input';

function SignupForm() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});

  const validateField = (name, value) => {
    const errors = {};
    
    if (name === 'email') {
      if (!value) errors.email = 'Email is required';
      else if (!value.includes('@')) errors.email = 'Invalid email format';
    }
    
    if (name === 'password') {
      if (!value) errors.password = 'Password is required';
      else if (value.length < 8) errors.password = 'Password must be at least 8 characters';
    }
    
    return errors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    const errors = validateField(name, value);
    setFieldErrors(prev => ({ ...prev, ...errors }));
  };

  return (
    <div className="space-y-4">
      <div>
        <Input
          name="email"
          placeholder="Email"
          onChange={handleChange}
          aria-invalid={!!fieldErrors.email}
        />
        {fieldErrors.email && (
          <p className="text-destructive text-sm mt-1">{fieldErrors.email}</p>
        )}
      </div>
      <div>
        <Input
          name="password"
          type="password"
          placeholder="Password"
          onChange={handleChange}
          aria-invalid={!!fieldErrors.password}
        />
        {fieldErrors.password && (
          <p className="text-destructive text-sm mt-1">{fieldErrors.password}</p>
        )}
      </div>
    </div>
  );
}
```

## Development vs Production

### Error Details in Development
In development mode, error details are shown:
- Full error message
- Stack trace
- Component context

```typescript
if (process.env.NODE_ENV === 'development') {
  console.error('Full error details:', error);
}
```

### Production Error Messages
In production, generic messages are shown to users:
- No technical details
- User-friendly explanations
- Support contact information

## Common Error Scenarios

### Network Error
```typescript
try {
  const response = await fetch('/api/data');
} catch (error) {
  if (error instanceof TypeError && error.message === 'Failed to fetch') {
    showErrorToast('Network error. Please check your internet connection.');
  }
}
```

### Timeout Error
```typescript
const withTimeout = (promise, timeoutMs = 5000) => {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(
        () => reject(new Error('Request timed out')),
        timeoutMs
      )
    ),
  ]);
};

try {
  await withTimeout(apiCall());
} catch (error) {
  showErrorToast(error);
}
```

### Parsing Error
```typescript
try {
  const data = JSON.parse(response);
} catch (error) {
  showErrorToast('Failed to parse server response');
}
```

### Permission Error
```typescript
const { status, error } = await api.operation();

if (status === 403) {
  // User lacks permission
  navigate('/forbidden');
}
```

## Testing Error Handling

```typescript
// Mock API error
jest.mock('@/lib/api-client', () => ({
  apiClient: {
    get: jest.fn().mockResolvedValue({
      success: false,
      error: 'Test error',
      status: 500,
    }),
  },
}));

// Test error state
test('shows error message on API failure', async () => {
  render(<MyComponent />);
  
  await waitFor(() => {
    expect(screen.getByText('Test error')).toBeInTheDocument();
  });
});
```

## Checklist

Before deploying, ensure:

- [ ] All API calls have error handling
- [ ] Loading states exist for all async operations
- [ ] Empty states are shown when no data
- [ ] Error messages are user-friendly
- [ ] 401 errors redirect to login
- [ ] 403 errors redirect to forbidden page
- [ ] 404 page works correctly
- [ ] Error boundary is in place
- [ ] Validation errors are displayed
- [ ] Success messages are shown
- [ ] Retry buttons work
- [ ] Development mode shows detailed errors
- [ ] Production mode shows generic errors
