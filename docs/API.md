# API Documentation

Complete API reference for the Sales Forecasting Dashboard backend.

## Base URL

```
https://forecastingbackend-production.up.railway.app/api
```

Environment variable: `NEXT_PUBLIC_API_BASE_URL`

## Authentication

All protected endpoints require a Bearer token in the `Authorization` header:

```
Authorization: Bearer <token>
```

Tokens are obtained through the login or register endpoints.

## Response Format

All API responses follow this format:

### Success Response (2xx)
```json
{
  "success": true,
  "data": { /* response data */ },
  "message": "Operation successful"
}
```

### Error Response (4xx, 5xx)
```json
{
  "success": false,
  "error": "Error message",
  "status": 400,
  "code": "ERROR_CODE"
}
```

## Status Codes

- `200 OK` - Request successful
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid request parameters
- `401 Unauthorized` - Missing or invalid authentication
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `409 Conflict` - Conflict with existing resource
- `422 Unprocessable Entity` - Invalid data submitted
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error
- `502 Bad Gateway` - Gateway error
- `503 Service Unavailable` - Service temporarily unavailable

## Authentication Endpoints

### Login

Create a new session and get an authentication token.

**Request:**
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Success Response (200):**
```json
{
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "user@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Error Response (401):**
```json
{
  "success": false,
  "error": "Invalid email or password",
  "status": 401
}
```

### Register

Create a new user account.

**Request:**
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Success Response (201):**
```json
{
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "user@example.com"
    },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Error Response (422):**
```json
{
  "success": false,
  "error": "User already exists",
  "status": 422
}
```

## Dashboard Endpoints

All dashboard endpoints require authentication.

### Get Total Sales

Retrieve total sales amount.

**Request:**
```http
GET /dashboard/total-sales
Authorization: Bearer <token>
```

**Response:**
```json
{
  "data": {
    "total": 125000,
    "currency": "USD"
  }
}
```

### Get Sales Over Time

Retrieve historical sales data by date.

**Request:**
```http
GET /dashboard/sales-over-time
Authorization: Bearer <token>
```

**Response:**
```json
{
  "data": [
    {
      "date": "2024-01-01",
      "sales": 5000
    },
    {
      "date": "2024-01-02",
      "sales": 5500
    }
  ]
}
```

### Get Top Products

Retrieve top 5 products by sales.

**Request:**
```http
GET /dashboard/top-products
Authorization: Bearer <token>
```

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Product A",
      "sales": 45000
    }
  ]
}
```

### Get Monthly Comparison

Retrieve sales data by month for comparison.

**Request:**
```http
GET /dashboard/monthly-comparison
Authorization: Bearer <token>
```

**Response:**
```json
{
  "data": [
    {
      "month": "January",
      "sales": 50000
    },
    {
      "month": "February",
      "sales": 55000
    }
  ]
}
```

### Get Sales Growth

Retrieve sales growth metrics.

**Request:**
```http
GET /dashboard/sales-growth
Authorization: Bearer <token>
```

**Response:**
```json
{
  "data": {
    "growth": 5000,
    "percentage": 10
  }
}
```

### Get Trends

Retrieve sales trend direction.

**Request:**
```http
GET /dashboard/trends
Authorization: Bearer <token>
```

**Response:**
```json
{
  "data": {
    "trend": "increasing"
  }
}
```

Valid trend values: `increasing`, `decreasing`, `stable`

### Get Anomalies

Retrieve detected anomalies in sales data.

**Request:**
```http
GET /dashboard/anomalies
Authorization: Bearer <token>
```

**Response:**
```json
{
  "data": [
    {
      "date": "2024-01-15",
      "value": 2000,
      "anomaly": "Lower than expected"
    }
  ]
}
```

### Get Moving Average

Calculate moving average for specified days.

**Request:**
```http
GET /dashboard/moving-average?days=7
Authorization: Bearer <token>
```

**Query Parameters:**
- `days` (optional, default: 7) - Number of days for moving average

**Response:**
```json
{
  "data": [
    {
      "date": "2024-01-08",
      "average": 5142.86
    }
  ]
}
```

## Products Endpoints

### List Products

Retrieve paginated list of products.

**Request:**
```http
GET /products
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional, default: 1) - Page number
- `per_page` (optional, default: 15) - Items per page
- `search` (optional) - Search by name

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "Product A",
      "description": "Description",
      "price": 100,
      "stock": 50
    }
  ],
  "pagination": {
    "total": 100,
    "per_page": 15,
    "current_page": 1,
    "last_page": 7
  }
}
```

### Create Product

Create a new product.

**Request:**
```http
POST /products
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "New Product",
  "description": "Product description",
  "price": 99.99,
  "stock": 100
}
```

**Success Response (201):**
```json
{
  "data": {
    "id": 1,
    "name": "New Product",
    "description": "Product description",
    "price": 99.99,
    "stock": 100,
    "created_at": "2024-01-01T12:00:00Z"
  }
}
```

### Update Product

Update an existing product.

**Request:**
```http
PUT /products/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Product",
  "price": 109.99,
  "stock": 95
}
```

**Response:**
```json
{
  "data": {
    "id": 1,
    "name": "Updated Product",
    "description": "Product description",
    "price": 109.99,
    "stock": 95,
    "updated_at": "2024-01-02T12:00:00Z"
  }
}
```

### Delete Product

Delete a product.

**Request:**
```http
DELETE /products/1
Authorization: Bearer <token>
```

**Response (204):**
```
No Content
```

**Error Response (404):**
```json
{
  "success": false,
  "error": "Product not found",
  "status": 404
}
```

## Sales Endpoints

### List Sales

Retrieve paginated list of sales transactions.

**Request:**
```http
GET /sales
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional, default: 1) - Page number
- `per_page` (optional, default: 15) - Items per page
- `product_id` (optional) - Filter by product
- `region` (optional) - Filter by region

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "product_id": 5,
      "product_name": "Product A",
      "quantity": 10,
      "amount": 1000,
      "region": "North America",
      "sale_date": "2024-01-01",
      "created_at": "2024-01-01T12:00:00Z"
    }
  ],
  "pagination": {
    "total": 500,
    "per_page": 15,
    "current_page": 1,
    "last_page": 34
  }
}
```

### Create Sale

Create a new sales transaction.

**Request:**
```http
POST /sales
Authorization: Bearer <token>
Content-Type: application/json

{
  "product_id": 5,
  "quantity": 10,
  "amount": 1000,
  "region": "North America",
  "sale_date": "2024-01-01"
}
```

**Success Response (201):**
```json
{
  "data": {
    "id": 1,
    "product_id": 5,
    "quantity": 10,
    "amount": 1000,
    "region": "North America",
    "sale_date": "2024-01-01",
    "created_at": "2024-01-01T12:00:00Z"
  }
}
```

### Update Sale

Update an existing sales transaction.

**Request:**
```http
PUT /sales/1
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 15,
  "amount": 1500
}
```

**Response:**
```json
{
  "data": {
    "id": 1,
    "product_id": 5,
    "quantity": 15,
    "amount": 1500,
    "region": "North America",
    "sale_date": "2024-01-01",
    "updated_at": "2024-01-02T12:00:00Z"
  }
}
```

### Delete Sale

Delete a sales transaction.

**Request:**
```http
DELETE /sales/1
Authorization: Bearer <token>
```

**Response (204):**
```
No Content
```

## AI Endpoints

### Submit Forecast Job

Submit an async job for sales forecasting.

**Request:**
```http
POST /ai/forecast
Authorization: Bearer <token>
Content-Type: application/json

{
  "days_ahead": 30,
  "include_confidence": true
}
```

**Response:**
```json
{
  "data": {
    "id": "forecast_abc123",
    "status": "processing"
  }
}
```

### Get Forecast Status

Check the status of a forecast job.

**Request:**
```http
GET /ai/forecast/forecast_abc123/status
Authorization: Bearer <token>
```

**Response (Processing):**
```json
{
  "data": {
    "status": "processing"
  }
}
```

**Response (Completed):**
```json
{
  "data": {
    "status": "completed",
    "result": [
      {
        "date": "2024-02-01",
        "forecast": 5500,
        "confidence_lower": 5200,
        "confidence_upper": 5800
      }
    ]
  }
}
```

**Response (Failed):**
```json
{
  "data": {
    "status": "failed",
    "error": "Insufficient historical data"
  }
}
```

### Get Insights

Retrieve AI-generated insights about sales data.

**Request:**
```http
GET /ai/insights
Authorization: Bearer <token>
```

**Response:**
```json
{
  "data": [
    {
      "title": "Peak Sales Period",
      "description": "Sales peak on weekends",
      "value": 45000
    },
    {
      "title": "Average Daily Sales",
      "description": "Average sales per day",
      "value": 5000
    }
  ]
}
```

### Get Recommendations

Retrieve AI-generated recommendations.

**Request:**
```http
GET /ai/recommendations
Authorization: Bearer <token>
```

**Response:**
```json
{
  "data": [
    {
      "id": "rec_1",
      "title": "Increase Stock",
      "description": "Product A is running low on stock",
      "priority": "high",
      "action": "Reorder 100 units"
    },
    {
      "id": "rec_2",
      "title": "Regional Focus",
      "description": "North America shows highest growth",
      "priority": "medium",
      "action": "Allocate more resources"
    }
  ]
}
```

## Error Handling

### Common Error Responses

**401 Unauthorized - Missing Token**
```json
{
  "success": false,
  "error": "Unauthorized: Missing authorization header",
  "status": 401
}
```

**401 Unauthorized - Invalid Token**
```json
{
  "success": false,
  "error": "Unauthorized: Invalid token",
  "status": 401
}
```

**403 Forbidden**
```json
{
  "success": false,
  "error": "Forbidden: Insufficient permissions",
  "status": 403
}
```

**404 Not Found**
```json
{
  "success": false,
  "error": "Not found: Resource does not exist",
  "status": 404
}
```

**422 Unprocessable Entity**
```json
{
  "success": false,
  "error": "Validation failed",
  "status": 422,
  "errors": {
    "email": ["Email is required", "Email must be valid"],
    "password": ["Password must be at least 8 characters"]
  }
}
```

**429 Too Many Requests**
```json
{
  "success": false,
  "error": "Rate limit exceeded. Please try again later.",
  "status": 429,
  "retry_after": 60
}
```

**500 Internal Server Error**
```json
{
  "success": false,
  "error": "Internal server error",
  "status": 500
}
```

## Rate Limiting

Rate limits are enforced per IP address:
- **Authentication endpoints**: 5 requests per minute
- **Regular endpoints**: 100 requests per minute
- **AI endpoints**: 10 requests per minute

Rate limit headers in response:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1234567890
```

## Best Practices

### Error Handling
```typescript
try {
  const { success, data, error } = await apiClient.get('/endpoint');
  
  if (!success) {
    if (error.includes('401')) {
      // Handle unauthorized - redirect to login
    }
    throw new Error(error);
  }
  
  return data;
} catch (error) {
  showErrorToast(error);
}
```

### Pagination
```typescript
const { data, pagination } = await apiClient.get('/products?page=2&per_page=20');

if (pagination.current_page < pagination.last_page) {
  // More pages available
}
```

### Polling
```typescript
const pollStatus = async (jobId: string) => {
  const maxRetries = 60;
  let retries = 0;
  
  while (retries < maxRetries) {
    const { data } = await apiClient.get(`/ai/forecast/${jobId}/status`);
    
    if (data.status === 'completed' || data.status === 'failed') {
      return data;
    }
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    retries++;
  }
  
  throw new Error('Job timed out');
};
```

## Changelog

### Version 1.0.0 (Current)
- Initial API release
- Authentication endpoints
- Dashboard analytics
- Products management
- Sales tracking
- AI forecasting
