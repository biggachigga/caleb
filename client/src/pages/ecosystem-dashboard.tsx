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
  ArrowLeft,
  ExternalLink,
  Mail,
  Phone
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
        throw error;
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
        throw error;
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

  // Supply Chain Analysis Mutation
  const supplyChainMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/ecosystem/supply-chain", {
        farmType: farmType,
        cropData: (ecosystemData as any)?.crops || [],
        marketData: (ecosystemData as any)?.marketData || {}
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Supply Chain Analysis Complete",
        description: "Your supply chain optimization insights are ready.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Analysis Failed",
        description: "Unable to analyze supply chain at this time.",
        variant: "destructive",
      });
    },
  });

  // Resource Sharing Mutation
  const resourceMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("GET", "/api/ecosystem/resources/search?type=equipment&lat=40.7128&lng=-74.0060&radius=50");
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Equipment Found",
        description: `Found ${data.resources?.length || 0} equipment listings`,
      });
    },
  });

  // Knowledge Base Mutation
  const knowledgeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("GET", "/api/ecosystem/knowledge?farmType=" + farmType + "&category=best-practices");
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Knowledge Articles Loaded",
        description: `Found ${data.length || 0} relevant articles`,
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

  const handleSupplyChainAnalysis = () => {
    supplyChainMutation.mutate();
  };

  const handleResourceSharing = () => {
    resourceMutation.mutate();
  };

  const handleKnowledgeAccess = () => {
    knowledgeMutation.mutate();
  };

  const handleNetworkClick = (network: any) => {
    if (network.website) {
      window.open(network.website, '_blank', 'noopener,noreferrer');
    } else if (network.contact_email) {
      window.open(`mailto:${network.contact_email}`, '_self');
    } else if (network.phone) {
      window.open(`tel:${network.phone}`, '_self');
    } else {
      // Show contact info in toast if no direct link
      toast({
        title: "Contact Information",
        description: `To connect with ${network.name}, reach out through local farming communities or agricultural extension services.`,
      });
    }
  };

  const handleCollaborationClick = (opportunity: any) => {
    if (opportunity.contact_info?.website) {
      window.open(opportunity.contact_info.website, '_blank', 'noopener,noreferrer');
    } else if (opportunity.contact_info?.email) {
      window.open(`mailto:${opportunity.contact_info.email}?subject=Interest in ${opportunity.title}`, '_self');
    } else if (opportunity.contact_info?.phone) {
      window.open(`tel:${opportunity.contact_info.phone}`, '_self');
    } else {
      // Show action info in toast for opportunities without direct contact
      toast({
        title: `Join ${opportunity.title}`,
        description: `Contact your local agricultural extension office or farming cooperatives to participate in this opportunity: ${opportunity.description}`,
      });
    }
  };

  const handleSupplyChainClick = (opportunity: any) => {
    if (opportunity.contact_info?.website) {
      window.open(opportunity.contact_info.website, '_blank', 'noopener,noreferrer');
    } else if (opportunity.contact_info?.email) {
      window.open(`mailto:${opportunity.contact_info.email}?subject=Supply Chain Opportunity: ${opportunity.title}`, '_self');
    } else if (opportunity.contact_info?.phone) {
      window.open(`tel:${opportunity.contact_info.phone}`, '_self');
    } else {
      toast({
        title: `${opportunity.title}`,
        description: `Learn more about this supply chain optimization: ${opportunity.description}. Contact agricultural supply chain specialists for implementation guidance.`,
      });
    }
  };

  const handleResourceClick = (resource: any) => {
    if (resource.contact_info?.website) {
      window.open(resource.contact_info.website, '_blank', 'noopener,noreferrer');
    } else if (resource.contact_info?.email) {
      window.open(`mailto:${resource.contact_info.email}?subject=Equipment Sharing: ${resource.name}`, '_self');
    } else if (resource.contact_info?.phone) {
      window.open(`tel:${resource.contact_info.phone}`, '_self');
    } else {
      toast({
        title: `${resource.name}`,
        description: `Contact the equipment owner directly to arrange sharing: ${resource.description}. Check local farming cooperatives for equipment sharing programs.`,
      });
    }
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
                            <Card 
                              key={index} 
                              className="p-4 cursor-pointer hover:shadow-lg transition-shadow duration-200 border-2 hover:border-green-200"
                              onClick={() => handleNetworkClick(network)}
                            >
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-semibold">{network.name}</h4>
                                    <ExternalLink className="w-4 h-4 text-muted-foreground" />
                                  </div>
                                  <p className="text-sm text-muted-foreground">{network.type}</p>
                                </div>
                                <Badge variant="outline">
                                  {network.match_score}% match
                                </Badge>
                              </div>
                              <p className="text-sm mb-3">{network.description}</p>
                              
                              {/* Contact Information */}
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

                              {/* Contact Options */}
                              <div className="flex items-center gap-2 mb-3 text-xs text-muted-foreground">
                                {network.website && (
                                  <span className="flex items-center gap-1">
                                    <ExternalLink className="w-3 h-3" />
                                    Website
                                  </span>
                                )}
                                {network.contact_email && (
                                  <span className="flex items-center gap-1">
                                    <Mail className="w-3 h-3" />
                                    Email
                                  </span>
                                )}
                                {network.phone && (
                                  <span className="flex items-center gap-1">
                                    <Phone className="w-3 h-3" />
                                    Phone
                                  </span>
                                )}
                                {!network.website && !network.contact_email && !network.phone && (
                                  <span className="text-xs">Click for contact info</span>
                                )}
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
                            <Card 
                              key={index} 
                              className="p-4 cursor-pointer hover:shadow-lg transition-shadow duration-200 border-2 hover:border-blue-200"
                              onClick={() => handleCollaborationClick(opp)}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-semibold">{opp.title}</h4>
                                    <ExternalLink className="w-4 h-4 text-muted-foreground" />
                                  </div>
                                  <p className="text-sm text-muted-foreground mb-2">{opp.description}</p>
                                  
                                  {/* Contact Information for Opportunities */}
                                  {opp.contact_info && (
                                    <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
                                      {opp.contact_info.website && (
                                        <span className="flex items-center gap-1">
                                          <ExternalLink className="w-3 h-3" />
                                          Website
                                        </span>
                                      )}
                                      {opp.contact_info.email && (
                                        <span className="flex items-center gap-1">
                                          <Mail className="w-3 h-3" />
                                          Email
                                        </span>
                                      )}
                                      {opp.contact_info.phone && (
                                        <span className="flex items-center gap-1">
                                          <Phone className="w-3 h-3" />
                                          Phone
                                        </span>
                                      )}
                                      {!opp.contact_info?.website && !opp.contact_info?.email && !opp.contact_info?.phone && (
                                        <span className="text-xs">Click for more info</span>
                                      )}
                                    </div>
                                  )}
                                  {!opp.contact_info && (
                                    <div className="text-xs text-muted-foreground mb-2">
                                      <span>Click for more information</span>
                                    </div>
                                  )}
                                  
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
                <Button onClick={() => handleSupplyChainAnalysis()}>
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Analyze Supply Chain
                </Button>
              </CardHeader>
              <CardContent>
                {supplyChainMutation.isPending ? (
                  <div className="text-center py-8">
                    <RefreshCw className="w-8 h-8 mx-auto text-muted-foreground mb-4 animate-spin" />
                    <p className="text-muted-foreground">Analyzing supply chain opportunities...</p>
                  </div>
                ) : supplyChainMutation.data ? (
                  <div className="space-y-6">
                    {/* Supply Chain Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Card className="p-4">
                        <div className="text-center">
                          <h4 className="font-semibold">Traceability Score</h4>
                          <p className="text-2xl font-bold text-blue-600">
                            {supplyChainMutation.data.traceability_score || 65}%
                          </p>
                        </div>
                      </Card>
                      <Card className="p-4">
                        <div className="text-center">
                          <h4 className="font-semibold">Efficiency Rating</h4>
                          <p className="text-2xl font-bold text-green-600">
                            {supplyChainMutation.data.efficiency_rating || 72}%
                          </p>
                        </div>
                      </Card>
                      <Card className="p-4">
                        <div className="text-center">
                          <h4 className="font-semibold">Risk Level</h4>
                          <p className="text-2xl font-bold text-orange-600">
                            {supplyChainMutation.data.risk_level || 'Medium'}
                          </p>
                        </div>
                      </Card>
                    </div>

                    {/* Supply Chain Insights */}
                    <div>
                      <h3 className="text-lg font-semibold mb-4">Supply Chain Analysis</h3>
                      <div className="prose max-w-none">
                        <div className="whitespace-pre-wrap text-sm leading-relaxed">
                          {supplyChainMutation.data.analysis}
                        </div>
                      </div>
                    </div>

                    {/* Optimization Opportunities */}
                    {supplyChainMutation.data.opportunities?.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold mb-4">Optimization Opportunities</h3>
                        <div className="space-y-3">
                          {supplyChainMutation.data.opportunities.map((opp: any, index: number) => (
                            <Card 
                              key={index} 
                              className="p-4 cursor-pointer hover:shadow-lg transition-shadow duration-200 border-2 hover:border-purple-200"
                              onClick={() => handleSupplyChainClick(opp)}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-semibold">{opp.title}</h4>
                                    <ExternalLink className="w-4 h-4 text-muted-foreground" />
                                  </div>
                                  <p className="text-sm text-muted-foreground mb-2">{opp.description}</p>
                                  
                                  {/* Contact Information for Supply Chain Opportunities */}
                                  {opp.contact_info && (
                                    <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
                                      {opp.contact_info.website && (
                                        <span className="flex items-center gap-1">
                                          <ExternalLink className="w-3 h-3" />
                                          Website
                                        </span>
                                      )}
                                      {opp.contact_info.email && (
                                        <span className="flex items-center gap-1">
                                          <Mail className="w-3 h-3" />
                                          Email
                                        </span>
                                      )}
                                      {opp.contact_info.phone && (
                                        <span className="flex items-center gap-1">
                                          <Phone className="w-3 h-3" />
                                          Phone
                                        </span>
                                      )}
                                    </div>
                                  )}
                                  {!opp.contact_info && (
                                    <div className="text-xs text-muted-foreground mb-2">
                                      <span>Click for more information</span>
                                    </div>
                                  )}
                                  
                                  <Badge variant="outline" className="bg-green-50">
                                    <DollarSign className="w-3 h-3 mr-1" />
                                    {opp.potential_savings}
                                  </Badge>
                                </div>
                                <Badge>{opp.category}</Badge>
                              </div>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Truck className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">
                      Click "Analyze Supply Chain" to get insights on your supply chain optimization opportunities.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Resources Tab */}
          <TabsContent value="resources" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Resource Sharing */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Share2 className="w-5 h-5" />
                    Equipment Sharing
                  </CardTitle>
                  <Button onClick={() => handleResourceSharing()} size="sm">
                    <Share2 className="w-4 h-4 mr-2" />
                    Find Equipment
                  </Button>
                </CardHeader>
                <CardContent>
                  {resourceMutation.isPending ? (
                    <div className="text-center py-4">
                      <RefreshCw className="w-6 h-6 mx-auto text-muted-foreground mb-2 animate-spin" />
                      <p className="text-sm text-muted-foreground">Finding available equipment...</p>
                    </div>
                  ) : resourceMutation.data ? (
                    <div className="space-y-3">
                      {resourceMutation.data.resources?.slice(0, 3).map((equipment: any, index: number) => (
                        <Card 
                          key={index} 
                          className="p-3 cursor-pointer hover:shadow-lg transition-shadow duration-200 border-2 hover:border-orange-200"
                          onClick={() => handleResourceClick(equipment)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h4 className="font-medium">{equipment.name}</h4>
                                <ExternalLink className="w-3 h-3 text-muted-foreground" />
                              </div>
                              <p className="text-sm text-muted-foreground">{equipment.type}</p>
                              
                              {/* Contact Information for Resources */}
                              {equipment.contact_info && (
                                <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                  {equipment.contact_info.website && (
                                    <span className="flex items-center gap-1">
                                      <ExternalLink className="w-3 h-3" />
                                      Website
                                    </span>
                                  )}
                                  {equipment.contact_info.email && (
                                    <span className="flex items-center gap-1">
                                      <Mail className="w-3 h-3" />
                                      Email
                                    </span>
                                  )}
                                  {equipment.contact_info.phone && (
                                    <span className="flex items-center gap-1">
                                      <Phone className="w-3 h-3" />
                                      Phone
                                    </span>
                                  )}
                                </div>
                              )}
                              {!equipment.contact_info && (
                                <div className="text-xs text-muted-foreground mt-1">
                                  <span>Click for contact information</span>
                                </div>
                              )}
                            </div>
                            <div>
                              <Badge variant="outline">{equipment.rate || equipment.price || 'Available'}</Badge>
                            </div>
                          </div>
                        </Card>
                      ))}
                      <Button variant="outline" size="sm" onClick={() => setLocation('/marketplace')}>
                        View All Equipment
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <Share2 className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Find equipment to share in your area
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Knowledge Sharing */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5" />
                    Knowledge Base
                  </CardTitle>
                  <Button onClick={() => handleKnowledgeAccess()} size="sm">
                    <Lightbulb className="w-4 h-4 mr-2" />
                    Browse Articles
                  </Button>
                </CardHeader>
                <CardContent>
                  {knowledgeMutation.isPending ? (
                    <div className="text-center py-4">
                      <RefreshCw className="w-6 h-6 mx-auto text-muted-foreground mb-2 animate-spin" />
                      <p className="text-sm text-muted-foreground">Loading knowledge articles...</p>
                    </div>
                  ) : knowledgeMutation.data ? (
                    <div className="space-y-3">
                      {(knowledgeMutation.data.length ? knowledgeMutation.data : [knowledgeMutation.data])?.slice(0, 3).map((article: any, index: number) => (
                        <div key={index} className="border rounded-lg p-3">
                          <div>
                            <h4 className="font-medium">{article.title || 'Knowledge Article'}</h4>
                            <p className="text-sm text-muted-foreground">{article.category || 'Best Practices'}</p>
                            <div className="flex gap-1 mt-2">
                              {(article.tags || [farmType, 'farming'])?.slice(0, 2).map((tag: string, i: number) => (
                                <Badge key={i} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                      <Button variant="outline" size="sm" onClick={() => setLocation('/crop-advisor')}>
                        View All Articles
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <Lightbulb className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Access farming knowledge and best practices
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}