'use client';

import { useEffect, useState } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/empty-state';
import { dashboardApi } from '@/lib/api-client';
import { showErrorToast } from '@/lib/error-handler';
import { Button } from '@/components/ui/button';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { TrendingUp, TrendingDown, Minus, DollarSign, AlertCircle, RotateCcw } from 'lucide-react';

interface SalesData {
  date: string;
  sales: number;
}

interface TopProduct {
  
  name: string;
  total_revenue: number;
}

interface MonthlyData {
  month: string;
  sales: number;
}

const CHART_COLORS = ['#6b46c1', '#06b6d4', '#f59e0b', '#10b981', '#f43f5e'];

function DashboardContent() {
  const [totalSales, setTotalSales] = useState<number | null>(null);
  const [salesOverTime, setSalesOverTime] = useState<SalesData[]>([]);
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [monthlyComparison, setMonthlyComparison] = useState<MonthlyData[]>([]);
  const [salesGrowth, setSalesGrowth] = useState<{ growth: number; percentage: number } | null>(null);
  const [trend, setTrend] = useState<'increasing' | 'decreasing' | 'stable' | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [sales, overTime, products, monthly, growth, trends] = await Promise.all([
        dashboardApi.getTotalSales(),
        dashboardApi.getSalesOverTime(),
        dashboardApi.getTopProducts(),
        dashboardApi.getMonthlyComparison(),
        dashboardApi.getSalesGrowth(),
        dashboardApi.getTrends(),
      ]);

      if (sales.success && sales.data) {
        setTotalSales(sales.data.total_sales);
       
      } else if (sales.error) {
        throw new Error(sales.error);
      }
      
      if (overTime.success && overTime.data) {
        setSalesOverTime(overTime.data);
  
      } else {
        if (overTime.error) {
          showErrorToast(overTime.error, 'Sales Over Time');
        }
      }
      
      if (products.success && products.data) {
        setTopProducts(products.data.top_products);
      } else if (products.error) {
        showErrorToast(products.error, 'Top Products');
      }
      
      if (monthly.success && monthly.data) {
        setMonthlyComparison(monthly.data);
      } else if (monthly.error) {
        showErrorToast(monthly.error, 'Monthly Comparison');
      }
      
      if (growth.success && growth.data) {
        setSalesGrowth(growth.data);
      } else if (growth.error) {
        showErrorToast(growth.error, 'Sales Growth');
      }
      
      if (trends.success && trends.data) {
        setTrend(trends.data.trends.trend);
        
      } else if (trends.error) {
        showErrorToast(trends.error, 'Trends');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load dashboard data';
      setError(errorMessage);
      showErrorToast(errorMessage, 'Dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const getTrendIcon = () => {
    switch (trend) {
      case 'increasing':
        return <TrendingUp className="w-5 h-5 text-green-500" />;
      case 'decreasing':
        return <TrendingDown className="w-5 h-5 text-red-500" />;
      default:
        return <Minus className="w-5 h-5 text-amber-500" />;
    }
  };

  const getTrendText = () => {
    switch (trend) {
      case 'increasing':
        return 'Sales increasing';
      case 'decreasing':
        return 'Sales decreasing';
      default:
        return 'Sales stable';
    }
  };

  return (
    <div className="min-h-screen bg-background lg:flex">
      <DashboardSidebar />

      <main className="lg:w-[calc(100vw-18rem)] p-4 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Sales Dashboard</h1>
          <p className="text-muted-foreground">Real-time sales analytics and insights</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-destructive mb-2">Error loading dashboard</p>
                <p className="text-sm text-destructive/90 mb-4">{error}</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={loadDashboardData}
                  className="border-destructive/30 hover:bg-destructive/5"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* Total Sales Card */}
          <Card className="p-6 border-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-muted-foreground">Total Sales</h3>
              <DollarSign className="w-5 h-5 text-primary" />
            </div>
            {isLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <p className="text-3xl font-bold text-foreground">
                ${totalSales?.toLocaleString() || 0}
              </p>
            )}
          </Card>

          {/* Growth Card */}
          <Card className="p-6 border-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-muted-foreground">Growth</h3>
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
            {isLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <p className="text-3xl font-bold text-foreground">
                {salesGrowth?.percentage || 0}%
              </p>
            )}
            <p className="text-xs text-muted-foreground mt-2">
              +${salesGrowth?.growth || 0} vs last period
            </p>
          </Card>

          {/* Trend Card */}
          <Card className="p-6 border-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-muted-foreground">Trend</h3>
              {getTrendIcon()}
            </div>
            {isLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <p className="text-3xl font-bold text-foreground capitalize">
                {getTrendText()}
              </p>
            )}
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Sales Over Time */}
          <Card className="p-6 border-border">
            <h2 className="text-lg font-semibold text-foreground mb-4">Sales Over Time</h2>
            {isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : salesOverTime.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={salesOverTime}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="date" stroke="#999" />
                  <YAxis stroke="#999" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1a1a1a',
                      border: '1px solid #333',
                      borderRadius: '8px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="#6b46c1"
                    isAnimationActive={false}
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </Card>

          {/* Monthly Comparison */}
          <Card className="p-6 border-border">
            <h2 className="text-lg font-semibold text-foreground mb-4">Monthly Comparison</h2>
            {isLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : monthlyComparison.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyComparison}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                  <XAxis dataKey="month" stroke="#999" />
                  <YAxis stroke="#999" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1a1a1a',
                      border: '1px solid #333',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar dataKey="sales" fill="#06b6d4" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </Card>
        </div>

        {/* Top Products */}
        <Card className="p-6 border-border">
          <h2 className="text-lg font-semibold text-foreground mb-4">Top Products</h2>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : topProducts.length > 0 ? (
            <div className="space-y-3">
              {topProducts.slice(0, 5).map((product, index) => (
                <div
                  key={product.name}
                  className="flex items-center justify-between p-3 bg-secondary rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{product.name}</p>
                      <p className="text-sm text-muted-foreground">
                        ${product.total_revenue?.toLocaleString() || 0}
                      </p>
                    </div>
                  </div>
                  <div
                    className="w-32 h-2 bg-card rounded-full overflow-hidden"
                    style={{
                      background: CHART_COLORS[index % CHART_COLORS.length],
                      opacity: 0.2,
                    }}
                  >
                    <div
                      className="h-full"
                      style={{
                        width: `${(product.total_revenue / Math.max(...topProducts.map(p => p.total_revenue))) * 100}%`,
                        background: CHART_COLORS[index % CHART_COLORS.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-muted-foreground">
              No products data available
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
