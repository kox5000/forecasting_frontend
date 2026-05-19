'use client';

import { useEffect, useState } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { dashboardApi } from '@/lib/api-client';
import { showErrorToast } from '@/lib/error-handler';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { AlertTriangle, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface Anomaly {
  date: string;
  value: number;
  anomaly: string;
}

interface MovingAveragePoint {
  date: string;
  average: number;
}

interface TrendResult {
  trend: 'increasing' | 'decreasing' | 'stable';
}

interface SalesPoint {
  date: string;
  sales: number;
}

function AnalyticsContent() {
  const [movingAverage, setMovingAverage] = useState<MovingAveragePoint[]>([]);
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [salesOverTime, setSalesOverTime] = useState<SalesPoint[]>([]);
  const [salesGrowth, setSalesGrowth] = useState<{ growth: number; percentage: number } | null>(null);
  const [trend, setTrend] = useState<'increasing' | 'decreasing' | 'stable' | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadAnalyticsData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const [avgResult, anomaliesResult, overTimeResult, growthResult, trendsResult] =
          await Promise.all([
            dashboardApi.getMovingAverage(7),
            dashboardApi.getAnomalies(),
            dashboardApi.getSalesOverTime(),
            dashboardApi.getSalesGrowth(),
            dashboardApi.getTrends(),
          ]);

        if (avgResult.success && avgResult.data) {
          setMovingAverage(avgResult.data);
        } else if (avgResult.error) {
          showErrorToast(avgResult.error, 'Moving Average');
        }

        if (anomaliesResult.success && anomaliesResult.data) {
          setAnomalies(anomaliesResult.data.anomalies.anomalies);
          console.log('Anomalies:', anomaliesResult.data.anomalies.anomalies);
        } else if (anomaliesResult.error) {
          showErrorToast(anomaliesResult.error, 'Anomalies');

        }

        if (overTimeResult.success && overTimeResult.data) {
          setSalesOverTime(overTimeResult.data);
        } else if (overTimeResult.error) {
          showErrorToast(overTimeResult.error, 'Sales Over Time');
        }

        if (growthResult.success && growthResult.data) {
          setSalesGrowth(growthResult.data);
        } else if (growthResult.error) {
          showErrorToast(growthResult.error, 'Sales Growth');
        }

        if (trendsResult.success && trendsResult.data) {
          setTrend(trendsResult.data.trends.trend);
          console.log('Trends:', trendsResult.data.trends.trend);
        } else if (trendsResult.error) {
          showErrorToast(trendsResult.error, 'Trends');
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load analytics data';
        setError(errorMessage);
        console.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    loadAnalyticsData();
  }, []);

  const getTrendIcon = () => {
    if (!trend) return <Minus className="w-5 h-5 text-amber-500" />;
    if (trend === 'increasing') return <TrendingUp className="w-5 h-5 text-green-500" />;
    if (trend === 'decreasing') return <TrendingDown className="w-5 h-5 text-red-500" />;
    return <Minus className="w-5 h-5 text-amber-500" />;
  };

  return (
    <div className="min-h-screen bg-background lg:flex">
      <DashboardSidebar />

      <main className="lg:w-[calc(100vw-18rem)] p-4 lg:p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Advanced Analytics</h1>
          <p className="text-muted-foreground">
            Explore moving averages, trends, and anomalies driven by your sales data.
          </p>
        </div>

        {error ? (
          <div className="mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive">
            {error}
          </div>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="p-6 border-border">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">Current Trend</p>
              {getTrendIcon()}
            </div>
            <p className="text-2xl font-bold text-foreground capitalize">
              {trend || 'Loading...'}
            </p>
          </Card>

          <Card className="p-6 border-border">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">Sales Growth</p>
              <TrendingUp className="w-5 h-5 text-primary" />
            </div>
            <p className="text-2xl font-bold text-foreground">
              {salesGrowth?.percentage?.toFixed(2) ?? '0.00'}%
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Last period comparison
            </p>
          </Card>

          <Card className="p-6 border-border">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">Anomalies</p>
              <AlertTriangle className="w-5 h-5 text-destructive" />
            </div>
            <p className="text-2xl font-bold text-foreground">{anomalies.length}</p>
            <p className="text-sm text-muted-foreground mt-2">
              Issues detected in data patterns
            </p>
          </Card>
        </div>

        <Card className="p-6 border-border mb-8">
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
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              No sales time series available
            </div>
          )}
        </Card>

        <Card className="p-6 border-border mb-8">
          <h2 className="text-lg font-semibold text-foreground mb-4">7-Day Moving Average</h2>
          {isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : movingAverage.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={movingAverage}>
                <defs>
                  <linearGradient id="movingAverageGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                </defs>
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
                <Area
                  type="monotone"
                  dataKey="average"
                  stroke="#06b6d4"
                  fillOpacity={1}
                  fill="url(#movingAverageGradient)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              No moving average data available
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <ProtectedRoute>
      <AnalyticsContent />
    </ProtectedRoute>
  );
}
