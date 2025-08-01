import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus, RefreshCw, BarChart3, DollarSign, Calendar, ArrowLeft, Home } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import BottomNavigation from "@/components/bottom-navigation";

interface CommodityPrice {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  unit: string;
  lastUpdate: string;
  high52Week?: number;
  low52Week?: number;
  volume?: number;
}

interface MarketNews {
  id: string;
  title: string;
  summary: string;
  date: string;
  source: string;
}

export default function CommodityMarkets() {
  const [selectedCategory, setSelectedCategory] = useState("grains");
  const [refreshKey, setRefreshKey] = useState(0);
  const [, setLocation] = useLocation();

  const { data: commodityData, isLoading, error, refetch } = useQuery({
    queryKey: [`/api/commodity-markets?category=${selectedCategory}`, refreshKey],
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  const { data: newsData, isLoading: newsLoading } = useQuery({
    queryKey: ['/api/commodity-news'],
    refetchInterval: 600000, // Refresh every 10 minutes
  });

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
    refetch();
  };

  const formatPrice = (price: number, unit: string) => {
    return `$${price.toFixed(2)}/${unit}`;
  };

  const formatChange = (change: number, changePercent: number) => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(2)} (${sign}${changePercent.toFixed(2)}%)`;
  };

  const getTrendIcon = (change: number) => {
    if (change > 0) return <TrendingUp className="w-4 h-4 text-green-600" />;
    if (change < 0) return <TrendingDown className="w-4 h-4 text-red-600" />;
    return <Minus className="w-4 h-4 text-gray-500" />;
  };

  const getTrendColor = (change: number) => {
    if (change > 0) return "text-green-600 bg-green-50";
    if (change < 0) return "text-red-600 bg-red-50";
    return "text-gray-600 bg-gray-50";
  };

  const commodityCategories = [
    { id: "grains", name: "Grains & Cereals", description: "Wheat, Corn, Rice, Barley" },
    { id: "oilseeds", name: "Oilseeds", description: "Soybeans, Canola, Sunflower" },
    { id: "livestock", name: "Livestock", description: "Cattle, Hogs, Poultry" },
    { id: "dairy", name: "Dairy", description: "Milk, Cheese, Butter" },
    { id: "softs", name: "Soft Commodities", description: "Cotton, Coffee, Sugar" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 pb-20">
      {/* Header with Back Navigation */}
      <header className="bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button
              onClick={() => setLocation('/')}
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20 p-2"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <BarChart3 className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-bold">Commodity Markets</h1>
                <p className="text-green-100 text-sm">Real-time agricultural pricing</p>
              </div>
            </div>
            <div className="ml-auto">
              <Button
                onClick={() => setLocation('/')}
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/20 flex items-center gap-2"
              >
                <Home className="w-4 h-4" />
                Home
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <Button 
              onClick={handleRefresh} 
              disabled={isLoading}
              variant="outline" 
              size="sm"
              className="flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <div className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Live Data
            </div>
          </div>
        </div>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5 h-auto">
          {commodityCategories.map((category) => (
            <TabsTrigger 
              key={category.id} 
              value={category.id}
              className="flex flex-col p-3 h-auto text-left"
            >
              <span className="font-medium text-sm">{category.name}</span>
              <span className="text-xs text-gray-500 hidden sm:block">{category.description}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {commodityCategories.map((category) => (
          <TabsContent key={category.id} value={category.id} className="space-y-6">
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-3"></div>
                      <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : error ? (
              <Card className="border-red-200 bg-red-50">
                <CardContent className="p-6 text-center">
                  <p className="text-red-800">Unable to load market data. Please try refreshing.</p>
                  <Button onClick={handleRefresh} className="mt-4" variant="outline">
                    Try Again
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(commodityData as any)?.prices?.map((commodity: CommodityPrice) => (
                  <Card key={commodity.symbol} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-semibold text-lg text-gray-900">{commodity.name}</h3>
                          <p className="text-sm text-gray-500">{commodity.symbol}</p>
                        </div>
                        {getTrendIcon(commodity.change)}
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl font-bold text-gray-900">
                            {formatPrice(commodity.price, commodity.unit)}
                          </span>
                        </div>
                        
                        <div className={`inline-flex items-center gap-1 px-2 py-1 rounded text-sm font-medium ${getTrendColor(commodity.change)}`}>
                          {formatChange(commodity.change, commodity.changePercent)}
                        </div>
                        
                        {(commodity.high52Week || commodity.low52Week) && (
                          <div className="text-xs text-gray-600 space-y-1">
                            {commodity.high52Week && (
                              <div>52W High: ${commodity.high52Week.toFixed(2)}</div>
                            )}
                            {commodity.low52Week && (
                              <div>52W Low: ${commodity.low52Week.toFixed(2)}</div>
                            )}
                          </div>
                        )}
                        
                        <div className="text-xs text-gray-500">
                          Updated: {new Date(commodity.lastUpdate).toLocaleTimeString()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Market News Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Market News & Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          {newsLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-full mb-1"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {(newsData as any)?.news?.map((article: MarketNews) => (
                <div key={article.id} className="border-l-4 border-green-500 pl-4 py-2">
                  <h4 className="font-semibold text-gray-900 mb-1">{article.title}</h4>
                  <p className="text-gray-600 text-sm mb-2">{article.summary}</p>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>{article.source}</span>
                    <span>•</span>
                    <span>{new Date(article.date).toLocaleDateString()}</span>
                  </div>
                </div>
              )) || (
                <div className="text-center py-8 text-gray-500">
                  <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Market news will appear here when available</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Market Insights */}
      <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <DollarSign className="w-5 h-5" />
            AI Market Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          {(commodityData as any)?.insights ? (
            <div className="prose prose-sm text-green-800">
              <p>{(commodityData as any).insights}</p>
            </div>
          ) : (
            <p className="text-green-700">
              AI-powered market analysis and recommendations will appear here based on current commodity trends and your farming profile.
            </p>
          )}
        </CardContent>
      </Card>
      </div>
      
      {/* Bottom Navigation */}
      <BottomNavigation />
    </div>
  );
}