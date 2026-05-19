# Sales Forecasting Dashboard

A production-ready AI-powered sales forecasting and analytics platform built with Next.js 16, React 19, and TypeScript.

## 🎯 Features

### Core Functionality
- **Real-time Dashboard** - Live sales KPIs, trends, and analytics
- **Products Management** - Full CRUD operations for product catalog
- **Sales Tracking** - Track and analyze all sales transactions
- **AI Forecasting** - Async job-based sales forecasting with real-time polling
- **Advanced Analytics** - 7-day moving averages, anomaly detection, and insights
- **User Authentication** - Secure login and registration with JWT tokens

### Production Features
- **Error Handling** - Comprehensive error boundaries and error pages (404, 401, 403, 500)
- **Loading States** - Skeleton loaders for all async operations
- **Empty States** - Beautiful empty state UI for all data sections
- **Toast Notifications** - User-friendly feedback for all actions
- **Responsive Design** - Full mobile, tablet, and desktop support
- **Dark Theme** - Modern dark color scheme with semantic design tokens

## 📦 Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **UI Components**: shadcn/ui with Tailwind CSS v4
- **Charts**: Recharts
- **State Management**: React Hooks + Context API
- **HTTP Client**: Native Fetch with custom API wrapper
- **Notifications**: Sonner (Toast)
- **Icons**: Lucide React

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and pnpm

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd sales-forecasting-dashboard

# Install dependencies
pnpm install

# Configure environment variables
cp .env.example .env.local

# Start development server
pnpm dev
```

### Environment Variables

Create a `.env.local` file:

```env
# API Configuration
NEXT_PUBLIC_API_BASE_URL=https://forecastingbackend-production.up.railway.app/api

# Add any other required environment variables
```

## 📁 Project Structure

```
├── app/
│   ├── dashboard/           # Dashboard pages
│   │   ├── page.tsx        # Main dashboard
│   │   ├── products/       # Products management
│   │   ├── sales/          # Sales tracking
│   │   ├── ai/             # AI forecasting
│   │   └── analytics/      # Advanced analytics
│   ├── login/              # Login page
│   ├── register/           # Registration page
│   ├── not-found.tsx       # 404 page
│   ├── unauthorized/       # 401 page
│   ├── forbidden/          # 403 page
│   ├── global-error.tsx    # Global error handler
│   ├── layout.tsx          # Root layout
│   ├── globals.css         # Global styles
│   └── page.tsx            # Home redirect
├── components/
│   ├── ui/                 # Reusable UI components
│   ├── dashboard-sidebar.tsx
│   ├── protected-route.tsx
│   ├── error-boundary.tsx
│   ├── empty-state.tsx
│   └── skeleton-loaders.tsx
├── lib/
│   ├── api-client.ts       # API client with endpoints
│   ├── auth-context.tsx    # Authentication context
│   ├── error-handler.ts    # Error handling utilities
│   └── utils.ts            # Utility functions
└── hooks/
    └── use-toast.ts        # Toast hook
```

## 🔐 Authentication

### Login
Navigate to `/login` and enter your credentials.

### Register
New users can sign up at `/register`.

### Protected Routes
Routes under `/dashboard/*` require authentication. Unauthenticated users are redirected to `/login`.

### Token Management
- Tokens are stored in `localStorage` as `auth_token`
- User data is stored in `localStorage` as `auth_user`
- Automatic logout on token expiration (401 response)

## 📡 API Integration

### Configuration
All API calls use the base URL from `NEXT_PUBLIC_API_BASE_URL`.

### Available Endpoints

#### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration

#### Dashboard
- `GET /dashboard/total-sales` - Total sales amount
- `GET /dashboard/sales-over-time` - Historical sales data
- `GET /dashboard/top-products` - Top 5 products by sales
- `GET /dashboard/monthly-comparison` - Monthly sales comparison
- `GET /dashboard/sales-growth` - Growth metrics
- `GET /dashboard/trends` - Sales trends
- `GET /dashboard/anomalies` - Anomaly detection data
- `GET /dashboard/moving-average?days=7` - Moving average calculation

#### Products
- `GET /products` - List all products
- `POST /products` - Create product
- `PUT /products/:id` - Update product
- `DELETE /products/:id` - Delete product

#### Sales
- `GET /sales` - List all sales
- `POST /sales` - Create sale
- `PUT /sales/:id` - Update sale
- `DELETE /sales/:id` - Delete sale

#### AI Features
- `POST /ai/forecast` - Submit forecast job
- `GET /ai/forecast/:id/status` - Get forecast status
- `GET /ai/insights` - Get AI insights
- `GET /ai/recommendations` - Get recommendations

### API Client Usage

```typescript
import { dashboardApi, productsApi, salesApi, aiApi } from '@/lib/api-client';

// Fetch data
const { success, data, error } = await dashboardApi.getTotalSales();

// Handle response
if (success && data) {
  // Use data
} else {
  // Handle error
  console.error(error);
}
```

## ⚠️ Error Handling

### Error Pages
- **404 Not Found** - `/not-found` - Displayed for missing routes
- **401 Unauthorized** - `/unauthorized` - Displayed for expired sessions
- **403 Forbidden** - `/forbidden` - Displayed for permission issues
- **500 Server Error** - `global-error.tsx` - Displayed for runtime errors

### Error Handling Strategy

1. **API Layer** (`lib/error-handler.ts`)
   - Centralized error handling for all error types
   - HTTP status code mapping to user messages
   - Automatic 401/403 redirects

2. **Component Level**
   - Try-catch blocks for async operations
   - Loading and error states for all data fetches
   - Toast notifications for user feedback

3. **Error Boundary**
   - React Error Boundary for catching component errors
   - Fallback UI with retry option
   - Development error details

### Error Handling Best Practices

```typescript
// ✅ Good - Handle errors properly
const [data, setData] = useState(null);
const [error, setError] = useState(null);
const [isLoading, setIsLoading] = useState(false);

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
```

## 🎨 Design System

### Colors
- **Primary**: Purple (`#8b5cf6`)
- **Primary Hover**: Darker purple
- **Secondary**: Dark gray (`#2d2d2d`)
- **Destructive**: Red (`#ef4444`)
- **Background**: Very dark (`#0f0f0f`)
- **Foreground**: Off-white (`#fafafa`)
- **Muted**: Medium gray (`#6b7280`)
- **Border**: Light dark (`#374151`)

### Typography
- **Headings**: Geist Sans
- **Body**: Geist Sans
- **Monospace**: Geist Mono

### Spacing
Uses Tailwind's default spacing scale: `px, 2, 3, 4, 6, 8, 12, 16, 20, 24...`

### Border Radius
Default border radius: `0.625rem`

## 📱 Responsive Design

The dashboard is fully responsive using Tailwind's responsive prefixes:
- **Mobile**: Default (0px)
- **Tablet**: `md:` (768px)
- **Desktop**: `lg:` (1024px)

## 🔄 Loading States

All async operations include loading states:
- Skeleton loaders for cards and charts
- Skeleton rows for tables
- Spinner buttons for form submissions

```typescript
{isLoading ? (
  <Skeleton className="h-10 w-full" />
) : (
  <div>{data}</div>
)}
```

## 📊 Data Fetching

### SWR Configuration
For client-side caching and synchronization, use SWR:

```typescript
import useSWR from 'swr';
import { apiClient } from '@/lib/api-client';

const fetcher = (url: string) => apiClient.get(url).then(r => r.data);
const { data, error, isLoading, mutate } = useSWR('/endpoint', fetcher);
```

### Revalidation
- Manual revalidation with `mutate()`
- Automatic revalidation on window focus
- Deduplicated requests

## 🧪 Testing

### Unit Tests
```bash
pnpm test
```

### E2E Tests
```bash
pnpm test:e2e
```

## 🚢 Deployment

### Vercel (Recommended)
```bash
vercel deploy
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package.json ./
RUN pnpm install
COPY . .
RUN pnpm build
EXPOSE 3000
CMD ["pnpm", "start"]
```

## 🐛 Debugging

### Development Console
- Check browser DevTools console for errors
- Use `console.log()` for debugging
- Chrome DevTools Network tab for API calls

### Debug Logs
View server logs at `/v0_debug_logs.log` for detailed error information.

## 📝 Contributing

1. Create a feature branch: `git checkout -b feature/feature-name`
2. Make changes and commit: `git commit -am 'Add feature'`
3. Push to branch: `git push origin feature/feature-name`
4. Create Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 💬 Support

For issues and questions:
- Check the documentation
- Review error messages carefully
- Check API endpoint responses
- Contact: support@example.com

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)
- [Recharts](https://recharts.org)
