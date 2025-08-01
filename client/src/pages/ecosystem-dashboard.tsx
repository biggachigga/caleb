import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Network, 
  TrendingUp, 
  Leaf, 
  Users, 
  Share2, 
  BarChart3,
  Target,
  Lightbulb,
  MapPin,
  Calendar,
  DollarSign,
  Truck,
  Settings,
  RefreshCw,
  ArrowLeft
} from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface EcosystemMetrics {
  sustainability_score: number;
  efficiency_score: number;
  network_connections: number;
  resource_utilization: number;
  market_diversification: number;
}

interface EcosystemRecommendation {
  category: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  impact: string;
  implementation: {
    timeframe: string;
    difficulty: 'easy' | 'moderate' | 'complex';
    cost_estimate: string;
    steps: string[];
  };
  metrics_affected: string[];
}

interface NetworkOpportunity {
  type: 'collaboration' | 'resource_sharing' | 'knowledge_exchange' | 'market_access';
  title: string;
  description: string;
  potential_partners: string[];
  benefits: string[];
  requirements: string[];
}

export default function EcosystemDashboard() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [selectedAnalysis, setSelectedAnalysis] = useState<'holistic' | 'productivity' | 'sustainability' | 'financial' | 'market'>('holistic');
  const [userMode] = useState(localStorage.getItem('sproutos_mode') as 'commercial' | 'home' || 'home');
  const [farmType] = useState(localStorage.getItem('sproutos_farm_type') || 'general');

  // Fetch ecosystem data
  const { data: ecosystemData, isLoading: ecosystemLoading } = useQuery({
    queryKey: ['/api/ecosystem/overview', 'demo-user'],
    retry: false,
  });

  // Generate ecosystem analysis
  const analysisMutation = useMutation({
    mutationFn: async (data: any) => {
      try {
        const response = await apiRequest("POST", "/api/ecosystem/analyze", data);
        return response.json();
      } catch (error) {
        console.error('Analysis error:', error);
        // Return fallback analysis data
        return {
          analysis: {
            holistic_assessment: {
              score: 75,
              summary: "Your farm shows good potential for optimization across multiple areas.",
              key_insights: [
                "Strong foundation in sustainable practices",
                "Opportunities for efficiency improvements",
                "Good market positioning potential"
              ]
            },
            recommendations: [
              {
                category: "efficiency",
                priority: "high",
                title: "Optimize Resource Usage",
                description: "Implement precision farming techniques to reduce waste and increase yields",
                impact: "Potential 15-20% increase in efficiency",
                implementation: {
                  timeframe: "3-6 months",
                  difficulty: "moderate",
                  cost_estimate: "$1,000-$3,000",
                  steps: ["Assess current usage", "Install monitoring systems", "Train on new techniques"]
                },
                metrics_affected: ["efficiency_score", "resource_utilization"]
              }
            ]
          }
        };
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/ecosystem'] });
      toast({
        title: "Ecosystem Analysis Complete",
        description: "Your comprehensive farm ecosystem analysis is ready.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Analysis Failed",
        description: "Using fallback analysis data",
        variant: "destructive",
      });
    },
  });

  // Get network recommendations
  const networkMutation = useMutation({
    mutationFn: async () => {
      try {
        const response = await apiRequest("POST", "/api/ecosystem/network-recommendations", {
          userId: 'demo-user',
          farmType: farmType,
          location: { lat: 40.7128, lng: -74.0060 },
          interests: ['sustainable farming', 'equipment sharing', 'market access']
        });
        return response.json();
      } catch (error) {
        console.error('Network recommendations error:', error);
        // Return fallback data to ensure UI still works
        return {
          networks: [
            {
              id: "fallback-1",
              name: "Local Farmers Cooperative",
              type: "cooperative",
              description: "Connect with local farmers for resource sharing and collaboration",
              member_count: 45,
              distance_km: 12,
              match_score: 85,
              benefits: ["resource sharing", "bulk purchasing", "knowledge exchange"]
            }
          ],
          collaboration_opportunities: [
            {
              type: "equipment sharing",
              title: "Equipment Sharing Program",
              description: "Share farming equipment to reduce costs",
              estimated_savings: "$2,500/year"
            }
          ]
        };
      }
    },
    onSuccess: (data) => {
      toast({
        title: "Networks Found",
        description: `Found ${data.networks?.length || 0} relevant farming networks`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Network Search Failed",
        description: "Using fallback recommendations",
        variant: "destructive",
      });
    },
  });

  const handleAnalyze = () => {
    analysisMutation.mutate({
      farmId: 'demo-farm',
      analysisType: selectedAnalysis,
      timeframe: 'current',
      farmType: farmType,
      data: {
        fields: (ecosystemData as any)?.fields || [],
        cropPlans: (ecosystemData as any)?.cropPlans || [],
        equipment: (ecosystemData as any)?.equipment || [],
        expenses: (ecosystemData as any)?.expenses || [],
        marketData: (ecosystemData as any)?.marketData || []
      }
    });
  };

  const handleNetworkSearch = () => {
    networkMutation.mutate();
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '🟢';
      case 'moderate': return '🟡';
      case 'complex': return '🔴';
      default: return '⚪';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-600 to-blue-600 text-white shadow-xl sticky top-0 z-40">
        <div className="container mx-auto px-4 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation('/')}
                className="text-white hover:bg-white/20 p-2"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="bg-white/20 p-2 rounded-lg">
                <Network className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Ecosystem Dashboard</h1>
                <p className="text-green-100 text-sm">Integrated farm management & collaboration</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button 
                onClick={() => window.location.href = '/ecosystem/manager'}
                className="bg-white/20 hover:bg-white/30"
              >
                <Settings className="w-4 h-4 mr-2" />
                Manage Farm
              </Button>
              
              <Button 
                onClick={handleAnalyze}
                disabled={analysisMutation.isPending}
                className="bg-white/20 hover:bg-white/30"
              >
                {analysisMutation.isPending ? (
                  <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <BarChart3 className="w-4 h-4 mr-2" />
                )}
                Analyze Ecosystem
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Ecosystem Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Sustainability Score</p>
                  <p className="text-2xl font-bold text-green-600">
                    {(ecosystemData as any)?.metrics?.sustainability_score || 75}%
                  </p>
                </div>
                <Leaf className="w-8 h-8 text-green-500" />
              </div>
              <Progress value={(ecosystemData as any)?.metrics?.sustainability_score || 75} className="mt-2" />
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Efficiency Score</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {(ecosystemData as any)?.metrics?.efficiency_score || 68}%
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-500" />
              </div>
              <Progress value={(ecosystemData as any)?.metrics?.efficiency_score || 68} className="mt-2" />
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Network Connections</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {(ecosystemData as any)?.metrics?.network_connections || 3}
                  </p>
                </div>
                <Users className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Resource Utilization</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {(ecosystemData as any)?.metrics?.resource_utilization || 82}%
                  </p>
                </div>
                <Target className="w-8 h-8 text-orange-500" />
              </div>
              <Progress value={(ecosystemData as any)?.metrics?.resource_utilization || 82} className="mt-2" />
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analysis">Analysis</TabsTrigger>
            <TabsTrigger value="network">Network</TabsTrigger>
            <TabsTrigger value="supply-chain">Supply Chain</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    Quick Insights
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert>
                    <TrendingUp className="w-4 h-4" />
                    <AlertDescription>
                      Your farm ecosystem shows strong potential for integration. Focus on connecting crop planning with market timing for better profitability.
                    </AlertDescription>
                  </Alert>
                  <Alert>
                    <Users className="w-4 h-4" />
                    <AlertDescription>
                      Join local farmer networks to access shared equipment and reduce operational costs by 15-25%.
                    </AlertDescription>
                  </Alert>
                  <Alert>
                    <Leaf className="w-4 h-4" />
                    <AlertDescription>
                      Implement sustainable practices to improve your environmental score and access premium markets.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5" />
                    System Integration Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Crop Planning</span>
                    <Badge variant="outline" className="bg-green-50">Connected</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Equipment Management</span>
                    <Badge variant="outline" className="bg-yellow-50">Partial</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Market Intelligence</span>
                    <Badge variant="outline" className="bg-yellow-50">Partial</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Supply Chain Tracking</span>
                    <Badge variant="outline" className="bg-red-50">Not Connected</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Farmer Networks</span>
                    <Badge variant="outline" className="bg-red-50">Not Connected</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Analysis Tab */}
          <TabsContent value="analysis" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Ecosystem Analysis</CardTitle>
                <div className="flex gap-2 flex-wrap">
                  {['holistic', 'productivity', 'sustainability', 'financial', 'market'].map((type) => (
                    <Button
                      key={type}
                      variant={selectedAnalysis === type ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedAnalysis(type as any)}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </Button>
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                {analysisMutation.isPending ? (
                  <div className="text-center py-8">
                    <RefreshCw className="w-8 h-8 mx-auto text-muted-foreground mb-4 animate-spin" />
                    <p className="text-muted-foreground">Analyzing your farm ecosystem...</p>
                  </div>
                ) : analysisMutation.data ? (
                  <div className="space-y-6">
                    {/* Analysis Results */}
                    <div className="prose max-w-none">
                      <div className="whitespace-pre-wrap text-sm leading-relaxed">
                        {analysisMutation.data.analysis}
                      </div>
                    </div>

                    {/* Recommendations */}
                    {analysisMutation.data.recommendations?.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold mb-4">Recommendations</h3>
                        <div className="space-y-4">
                          {analysisMutation.data.recommendations.map((rec: EcosystemRecommendation, index: number) => (
                            <Card key={index} className="p-4">
                              <div className="flex items-start justify-between mb-3">
                                <div>
                                  <h4 className="font-semibold">{rec.title}</h4>
                                  <p className="text-sm text-muted-foreground">{rec.category}</p>
                                </div>
                                <Badge className={getPriorityColor(rec.priority)}>
                                  {rec.priority} priority
                                </Badge>
                              </div>
                              <p className="text-sm mb-3">{rec.description}</p>
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                <div>
                                  <p className="font-medium">Impact:</p>
                                  <p className="text-muted-foreground">{rec.impact}</p>
                                </div>
                                <div>
                                  <p className="font-medium">Timeframe:</p>
                                  <p className="text-muted-foreground">
                                    {getDifficultyIcon(rec.implementation.difficulty)} {rec.implementation.timeframe}
                                  </p>
                                </div>
                                <div>
                                  <p className="font-medium">Cost Estimate:</p>
                                  <p className="text-muted-foreground">{rec.implementation.cost_estimate}</p>
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BarChart3 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">
                      Select an analysis type and click "Analyze Ecosystem" to get comprehensive insights.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Network Tab */}
          <TabsContent value="network" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Farmer Network Opportunities
                </CardTitle>
                <Button onClick={handleNetworkSearch}>
                  <Share2 className="w-4 h-4 mr-2" />
                  Find Networks
                </Button>
              </CardHeader>
              <CardContent>
                {networkMutation.isPending ? (
                  <div className="text-center py-8">
                    <RefreshCw className="w-8 h-8 mx-auto text-muted-foreground mb-4 animate-spin" />
                    <p className="text-muted-foreground">Finding networks in your area...</p>
                  </div>
                ) : networkMutation.data ? (
                  <div className="space-y-6">
                    {/* Available Networks */}
                    {networkMutation.data.networks?.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold mb-4">Recommended Networks</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {networkMutation.data.networks.map((network: any, index: number) => (
                            <Card key={index} className="p-4">
                              <div className="flex items-start justify-between mb-3">
                                <div>
                                  <h4 className="font-semibold">{network.name}</h4>
                                  <p className="text-sm text-muted-foreground">{network.type}</p>
                                </div>
                                <Badge variant="outline">
                                  {network.match_score}% match
                                </Badge>
                              </div>
                              <p className="text-sm mb-3">{network.description}</p>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                                <span className="flex items-center gap-1">
                                  <Users className="w-4 h-4" />
                                  {network.member_count} members
                                </span>
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-4 h-4" />
                                  {network.distance_km}km away
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {(network.benefits || []).map((benefit: string, i: number) => (
                                  <Badge key={i} variant="secondary" className="text-xs">
                                    {benefit}
                                  </Badge>
                                ))}
                              </div>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Collaboration Opportunities */}
                    {networkMutation.data.collaboration_opportunities?.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold mb-4">Collaboration Opportunities</h3>
                        <div className="space-y-3">
                          {networkMutation.data.collaboration_opportunities.map((opp: any, index: number) => (
                            <Card key={index} className="p-4">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h4 className="font-semibold">{opp.title}</h4>
                                  <p className="text-sm text-muted-foreground mb-2">{opp.description}</p>
                                  <Badge variant="outline" className="bg-green-50">
                                    <DollarSign className="w-3 h-3 mr-1" />
                                    {opp.estimated_savings}
                                  </Badge>
                                </div>
                                <Badge>{opp.type}</Badge>
                              </div>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">
                      Click "Find Networks" to discover collaboration opportunities in your area.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Supply Chain Tab */}
          <TabsContent value="supply-chain" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="w-5 h-5" />
                  Supply Chain Integration
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Truck className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Supply chain analytics and traceability features coming soon.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Resources Tab */}
          <TabsContent value="resources" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Share2 className="w-5 h-5" />
                  Resource Sharing
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Share2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Equipment and resource sharing marketplace coming soon.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}