'use client';

import { useEffect, useState } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { aiApi, productsApi } from '@/lib/api-client';
import { toast } from 'sonner';
import { Zap, AlertCircle, CheckCircle, TrendingUp, Lightbulb } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface ForecastData {
  date_info: string;
  prediction: number;
}

interface Insight {
  description: string;
  title:string;
  type:string;
}

interface Recommendation {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  action: string;
}

interface Product {
  id: number;
  name: string;
}

function AIContent() {
  // Product state
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  // Forecast state
  const [forecastId, setForecastId] = useState<string | null>(null);
  const [forecastStatus, setForecastStatus] = useState<string>('idle');
  const [forecastData, setForecastData] = useState<ForecastData[]>([]);
  const [isForecastLoading, setIsForecastLoading] = useState(false);

  // Insights state
  const [insightsId, setInsightsId] = useState<string | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [isInsightsLoading, setIsInsightsLoading] = useState(false);

  // Recommendations state
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [isRecommendationsLoading, setIsRecommendationsLoading] = useState(false);

  const [maxPrediction ,setMaxPrediction ] = useState(20)
  // Load products on component mount
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const result = await productsApi.list();
        if (result.success && result.data) {
     
          const productList = result.data.data || result.data;
          setProducts(Array.isArray(productList) ? productList : []);
          if (Array.isArray(productList) && productList.length > 0) {
            setSelectedProductId(productList[0].id);
          }
        }
      } catch (error) {
        console.error('Failed to load products:', error);
      } finally {
        setIsLoadingProducts(false);
      }
    };

    loadProducts();
  }, []);
  useEffect(()=>{
    console.log("some changes happened")
    console.log(forecastData)
    console.log('---------------------------------')
    const maxPrediction =forecastData? Math.max(
        ...forecastData?.map(item => item.prediction)
    ): 100
    setMaxPrediction(maxPrediction)
  },[forecastData])

  // Polling for forecast status
  useEffect(() => {
    if (!forecastId || forecastStatus === 'completed' || forecastStatus === 'failed') {
      return;
    }

    const interval = setInterval(async () => {
      const result = await aiApi.getForecastStatus(forecastId);
      if (result.success && result.data) {
        setForecastStatus(result.data.status);
        if (result.data.result) {
          setForecastData(result.data.result);
        }
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [forecastId, forecastStatus]);

  const handleForecast = async () => {
    try {
      if (!selectedProductId) {
        toast.error('Please select a product');
        return;
      }

      setIsForecastLoading(true);
      setForecastStatus('pending');
      setForecastData([]);

      const result = await aiApi.forecast(selectedProductId);

      if (result.success && result.data) {
        const fId = result.data.forecast_id;
        setForecastId(fId);

        if (result.data.status === 'pending') {
          toast.success('Forecast request submitted, waiting for processing...');
          setForecastStatus('processing');

          // Wait 5 seconds before polling
          await new Promise((resolve) => setTimeout(resolve, 5000));

          // Then poll for status
          const statusResult = await aiApi.getForecastStatus(fId);

          if (statusResult.success && statusResult.data && statusResult.data.result.predictions.error != 'No data provided') {
            setForecastStatus(statusResult.data.status);
            setForecastData(statusResult.data.result.predictions);
           
            }
        } else {
          setForecastData([])
          setForecastStatus('processing');
          toast.success('Forecast processing started');
        }
      } else {
        toast.error(result.error || 'Failed to submit forecast request');
        setForecastStatus('failed');
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Error submitting forecast';
      toast.error(errorMsg);
      setForecastStatus('failed');
    } finally {
      setIsForecastLoading(false);
    }
  };

  const loadInsights = async () => {
    try {
      setIsInsightsLoading(true);
      const result = await aiApi.getInsights();

      if (result.success && result.data) {
        const fId = result.data.insight_id;
        setInsightsId(fId)

        if(result.data.status === 'pending'){
            toast.success('Insight request submitted, waiting for processing...');
            await new Promise((resolve) => setTimeout(resolve, 5000));
            const statusResult = await aiApi.getInsightsStatus(fId);
            
            
            if (statusResult.success && statusResult.data ) {
              console.log('statusResult.data.result: ' ,statusResult.data.result.result.insights)
              setInsights(statusResult.data.result.result.insights);
              toast.success('Insights loaded');
            }
        }else{
            setInsights([])
            toast.success('Insight processing started');
        }
      } else {
        toast.error('Failed to load insights');
      }
    } catch (error) {
      toast.error('Error loading insights');
    } finally {
      setIsInsightsLoading(false);
    }
  };

  const loadRecommendations = async () => {
    try {
      setIsRecommendationsLoading(true);
      const result = await aiApi.getRecommendations();

      if (result.success && result.data) {
        setRecommendations(result.data);
        toast.success('Recommendations loaded');
      } else {
        toast.error('Failed to load recommendations');
      }
    } catch (error) {
      toast.error('Error loading recommendations');
    } finally {
      setIsRecommendationsLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-destructive/20 text-destructive';
      case 'medium':
        return 'bg-amber-500/20 text-amber-500';
      case 'low':
        return 'bg-green-500/20 text-green-500';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusBadge = () => {
    switch (forecastStatus) {
      case 'pending':
        return <Badge className="bg-amber-500/20 text-amber-500">Pending</Badge>;
      case 'processing':
        return <Badge className="bg-blue-500/20 text-blue-500 animate-pulse">Processing</Badge>;
      case 'completed':
        return <Badge className="bg-green-500/20 text-green-500">Completed</Badge>;
      case 'failed':
        return <Badge className="bg-destructive/20 text-destructive">Failed</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background lg:flex lg:flex-row">
      <DashboardSidebar />

      <main className=" lg:w-[calc(100vw-260px)] p-4 lg:p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">AI Insights & Forecasting</h1>
          <p className="text-muted-foreground">
            Leverage AI to forecast sales, gain insights, and get recommendations
          </p>
        </div>

        {/* Forecast Panel */}
        <Card className="p-6 border-border mb-8">
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-6">
              <TrendingUp className="w-6 h-6 text-primary" />
              <div>
                <h2 className="text-lg font-semibold text-foreground">Sales Forecast</h2>
                <p className="text-sm text-muted-foreground">
                  Generate AI-powered sales forecasts by product
                </p>
              </div>
            </div>

            {/* Product Selector */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <div className="flex-1">
                <label className="block text-sm font-medium text-foreground mb-2">
                  Select Product
                </label>
                {isLoadingProducts ? (
                  <Skeleton className="h-10 w-full" />
                ) : products.length > 0 ? (
                  <select
                    value={selectedProductId || ''}
                    onChange={(e) => setSelectedProductId(Number(e.target.value))}
                    disabled={isForecastLoading || forecastStatus === 'processing'}
                    className="w-full px-3 py-2 bg-input border border-border rounded-md text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="">-- Select a product --</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="h-10 flex items-center px-3 bg-input border border-border rounded-md text-muted-foreground">
                    No products available
                  </div>
                )}
              </div>

              <div className="flex items-end gap-2 flex-col-reverse sm:flex-row-reverse">
                {getStatusBadge()}
                <Button
                  onClick={handleForecast}
                  disabled={isForecastLoading || forecastStatus === 'processing' || !selectedProductId || isLoadingProducts}
                  className="bg-primary text-primary-foreground hover:opacity-90 w-full sm:w-auto"
                >
                  {isForecastLoading || forecastStatus === 'processing' ? (
                    <>
                      <span className="inline-block animate-spin mr-2">⚙️</span>
                      Running...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      Generate Forecast
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          { forecastData && forecastData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={forecastData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="date" stroke="#999" />
                <YAxis dataKey={'prediction'} stroke="#999" domain={[0,Math.ceil(maxPrediction * 1.25)]}/>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1a1a1a',
                    border: '1px solid #333',
                    borderRadius: '8px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="prediction"
                  stroke="#6b46c1"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : forecastStatus === 'idle' ? (
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Click "Generate Forecast" to start</p>
              </div>
            </div>
          ) : forecastStatus === 'processing' ? (
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <div className="inline-block animate-spin text-2xl mb-3">⚙️</div>
                <p>Generating forecast...</p>
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Failed to generate forecast. No Sales Data.</p>
              </div>
            </div>
          )}
        </Card>

        {/* Insights Panel */}
        <Card className="p-6 border-border mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Lightbulb className="w-6 h-6 text-primary" />
              <div>
                <h2 className="text-lg font-semibold text-foreground">AI Insights</h2>
                <p className="text-sm text-muted-foreground">
                  Key findings and patterns from your data
                </p>
              </div>
            </div>
            <Button
              onClick={loadInsights}
              disabled={isInsightsLoading}
              className="bg-primary text-primary-foreground hover:opacity-90"
            >
              {isInsightsLoading ? (
                <>
                  <span className="inline-block animate-spin mr-2">⚙️</span>
                  Loading...
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 mr-2" />
                  Load Insights
                </>
              )}
            </Button>
          </div>

          {isInsightsLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : insights.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {insights.map((insight, index) => (
                <div
                  key={index}
                  className="p-4 bg-secondary rounded-lg border border-border"
                >
                  <h3 className="font-semibold text-foreground mb-1">{insight.title}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{insight.description}</p>
                  <p className="text-lg font-bold text-primary">{insight.type}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Lightbulb className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Click "Load Insights" to analyze your data</p>
              </div>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}

export default function AIPage() {
  return (
    <ProtectedRoute>
      <AIContent />
    </ProtectedRoute>
  );
}
