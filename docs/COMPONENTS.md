# Component Documentation

Guide to custom components and patterns used in the Sales Forecasting Dashboard.

## Custom Components

### ErrorBoundary

React Error Boundary component that catches runtime errors and displays a fallback UI.

**Location:** `components/error-boundary.tsx`

**Usage:**
```typescript
import { ErrorBoundary } from '@/components/error-boundary';

export default function Page() {
  return (
    <ErrorBoundary>
      <YourComponent />
    </ErrorBoundary>
  );
}
```

**Props:**
- `children` (ReactNode) - Child components to wrap
- `fallback` (optional) - Custom fallback UI function

**Features:**
- Automatic error catching
- Error logging in development
- Retry button
- Development error details
- Production-friendly error messages

### ProtectedRoute

Wrapper component that ensures only authenticated users can access protected pages.

**Location:** `components/protected-route.tsx`

**Usage:**
```typescript
import { ProtectedRoute } from '@/components/protected-route';

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  );
}
```

**Behavior:**
- Redirects to `/login` if not authenticated
- Shows loading state while checking authentication
- Automatically redirects on 401 error

### DashboardSidebar

Navigation sidebar for dashboard pages with mobile responsiveness.

**Location:** `components/dashboard-sidebar.tsx`

**Usage:**
```typescript
import { DashboardSidebar } from '@/components/dashboard-sidebar';

export default function DashboardPage() {
  return (
    <div>
      <DashboardSidebar />
      <main className="lg:ml-64">{/* Content */}</main>
    </div>
  );
}
```

**Features:**
- Responsive navigation
- Active route highlighting
- Mobile menu toggle
- Logout functionality
- Profile section

### EmptyState

Reusable component for displaying empty state UI when no data is available.

**Location:** `components/empty-state.tsx`

**Usage:**
```typescript
import { EmptyState } from '@/components/empty-state';
import { Package } from 'lucide-react';

export default function ProductsPage() {
  return (
    <EmptyState
      title="No Products"
      description="You haven't created any products yet. Get started by creating your first product."
      icon={<Package className="w-8 h-8" />}
      action={{
        label: "Create Product",
        onClick: () => setOpenCreateDialog(true)
      }}
    />
  );
}
```

**Props:**
```typescript
interface EmptyStateProps {
  title: string;              // Empty state title
  description: string;        // Empty state description
  icon?: ReactNode;          // Icon to display
  action?: {                 // Primary action
    label: string;
    onClick: () => void;
  };
  secondaryAction?: {        // Secondary action
    label: string;
    onClick: () => void;
  };
}
```

**Examples:**

```typescript
// Products Empty State
<EmptyState
  title="No Products Found"
  description="Create your first product to get started"
  action={{
    label: "Create Product",
    onClick: handleCreateProduct
  }}
/>

// Sales Empty State
<EmptyState
  title="No Sales Data"
  description="No sales transactions yet. Check back later."
  secondaryAction={{
    label: "View Analytics",
    onClick: () => navigate('/analytics')
  }}
/>
```

### Skeleton Loaders

Collection of skeleton loading components for async operations.

**Location:** `components/skeleton-loaders.tsx`

**Available Components:**

#### KPICardSkeleton
Skeleton for metric cards.
```typescript
import { KPICardSkeleton } from '@/components/skeleton-loaders';

{isLoading ? <KPICardSkeleton /> : <YourCard />}
```

#### ChartSkeleton
Skeleton for chart components.
```typescript
import { ChartSkeleton } from '@/components/skeleton-loaders';

{isLoading ? <ChartSkeleton /> : <YourChart />}
```

#### TableSkeleton
Skeleton for data tables.
```typescript
import { TableSkeleton } from '@/components/skeleton-loaders';

{isLoading ? <TableSkeleton rows={5} /> : <YourTable />}
```

#### FormSkeleton
Skeleton for form inputs.
```typescript
import { FormSkeleton } from '@/components/skeleton-loaders';

{isLoading ? <FormSkeleton /> : <YourForm />}
```

#### DashboardSkeleton
Complete dashboard skeleton layout.
```typescript
import { DashboardSkeleton } from '@/components/skeleton-loaders';

{isLoading ? <DashboardSkeleton /> : <YourDashboard />}
```

## UI Components (shadcn/ui)

All shadcn/ui components are available in `components/ui/`:

### Button
```typescript
import { Button } from '@/components/ui/button';

<Button>Click me</Button>
<Button variant="outline">Outline</Button>
<Button variant="destructive">Delete</Button>
<Button size="lg">Large</Button>
<Button disabled>Disabled</Button>
```

### Card
```typescript
import { Card } from '@/components/ui/card';

<Card className="p-6">
  <h2 className="text-lg font-semibold">Title</h2>
  <p className="text-muted-foreground">Content</p>
</Card>
```

### Input
```typescript
import { Input } from '@/components/ui/input';

<Input 
  type="email" 
  placeholder="Email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>
```

### Dialog
```typescript
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Create Product</DialogTitle>
    </DialogHeader>
    {/* Content */}
    <DialogFooter>
      <Button onClick={handleCreate}>Create</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

### Select
```typescript
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

<Select value={region} onValueChange={setRegion}>
  <SelectTrigger>
    <SelectValue placeholder="Select region" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="north">North America</SelectItem>
    <SelectItem value="europe">Europe</SelectItem>
  </SelectContent>
</Select>
```

### Alert
```typescript
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

<Alert variant="destructive">
  <AlertCircle className="h-4 w-4" />
  <AlertDescription>Error message</AlertDescription>
</Alert>
```

### Tabs
```typescript
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

<Tabs defaultValue="overview">
  <TabsList>
    <TabsTrigger value="overview">Overview</TabsTrigger>
    <TabsTrigger value="details">Details</TabsTrigger>
  </TabsList>
  <TabsContent value="overview">Overview content</TabsContent>
  <TabsContent value="details">Details content</TabsContent>
</Tabs>
```

### Table
```typescript
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Amount</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {items.map((item) => (
      <TableRow key={item.id}>
        <TableCell>{item.name}</TableCell>
        <TableCell>${item.amount}</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

## Hooks

### useAuth
Access authentication context.

**Location:** `lib/auth-context.tsx`

```typescript
import { useAuth } from '@/lib/auth-context';

function MyComponent() {
  const { user, token, isAuthenticated, isLoading, login, register, logout } = useAuth();
  
  return (
    <>
      {isLoading ? (
        <div>Loading...</div>
      ) : isAuthenticated ? (
        <div>Hello, {user?.name}!</div>
      ) : (
        <div>Please log in</div>
      )}
    </>
  );
}
```

### useToast
Show toast notifications.

**Location:** `hooks/use-toast.ts`

```typescript
import { useToast } from '@/hooks/use-toast';

function MyComponent() {
  const { toast } = useToast();
  
  const handleSave = async () => {
    try {
      // Save operation
      toast({
        title: "Success",
        description: "Changes saved",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save",
        variant: "destructive",
      });
    }
  };
}
```

### useToast (Sonner)
Alternative toast with Sonner library.

```typescript
import { toast } from 'sonner';

// Success
toast.success('Operation successful');

// Error
toast.error('Something went wrong');

// Custom duration
toast.success('Saved', { duration: 2000 });

// Position
toast.success('Saved', { position: 'top-right' });
```

## Patterns

### Data Loading Pattern
```typescript
const [data, setData] = useState(null);
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState(null);

useEffect(() => {
  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const { success, data: responseData, error: apiError } = await api.getData();
      
      if (!success) throw new Error(apiError);
      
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

// Render
return (
  <>
    {isLoading ? (
      <ChartSkeleton />
    ) : error ? (
      <Alert variant="destructive">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    ) : data ? (
      <YourChart data={data} />
    ) : (
      <EmptyState title="No Data" description="..." />
    )}
  </>
);
```

### Form Pattern
```typescript
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { showErrorToast, showSuccessToast } from '@/lib/error-handler';

function MyForm() {
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setIsSubmitting(true);
      
      const { success, error } = await api.submitForm(formData);
      
      if (!success) throw new Error(error);
      
      showSuccessToast('Form submitted successfully');
      setFormData({ name: '', email: '' });
    } catch (error) {
      showErrorToast(error, 'Form submission');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label>Name</label>
        <Input
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />
      </div>
      <div>
        <label>Email</label>
        <Input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
        />
      </div>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Submitting...' : 'Submit'}
      </Button>
    </form>
  );
}
```

### Error Handling Pattern
```typescript
import { handleApiError, showErrorToast } from '@/lib/error-handler';

async function deleteItem(id) {
  try {
    const { success, error } = await api.delete(id);
    
    if (!success) {
      await handleApiError(error, 'Delete operation');
      return;
    }
    
    showSuccessToast('Item deleted');
    // Refresh list
  } catch (error) {
    showErrorToast(error, 'Delete operation');
  }
}
```

## Best Practices

### 1. Always Include Loading States
```typescript
// ✅ Good
{isLoading ? <Skeleton /> : <Content />}

// ❌ Bad
<Content />
```

### 2. Handle All Error Cases
```typescript
// ✅ Good
{isLoading ? (
  <Skeleton />
) : error ? (
  <Alert variant="destructive">{error}</Alert>
) : data ? (
  <Content data={data} />
) : (
  <EmptyState />
)}

// ❌ Bad
{data && <Content data={data} />}
```

### 3. Use Proper Error Messages
```typescript
// ✅ Good
showErrorToast('Failed to load products. Please try again.');

// ❌ Bad
showErrorToast('Error');
```

### 4. Wrap Components with ErrorBoundary
```typescript
// ✅ Good
<ErrorBoundary>
  <Dashboard />
</ErrorBoundary>

// ❌ Bad
<Dashboard />
```

### 5. Use Semantic UI Components
```typescript
// ✅ Good
<Dialog>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Confirm Delete</DialogTitle>
    </DialogHeader>
  </DialogContent>
</Dialog>

// ❌ Bad
<div className="modal">
  <h1>Confirm Delete</h1>
</div>
```
