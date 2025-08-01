import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CloudRain, Sun, Thermometer, Droplets, AlertTriangle, CheckCircle, Clock, MapPin, Loader2, Navigation, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useGeolocation } from "@/hooks/useGeolocation";
import { 
  getUnitSystemFromLocation, 
  getUnitSystemFromLocale, 
  formatWithUnits,
  type UnitSystem
} from "@/lib/units";

interface WeatherAnalysis {
  summary: string;
  cropImpact: {
    positive: string[];
    negative: string[];
    recommendations: string[];
  };
  seasonalTrends: {
    trend: string;
    description: string;
  };
  riskAssessment: {
    level: 'low' | 'medium' | 'high';
    factors: string[];
  };
  actionItems: string[];
}

export default function WeatherAnalysis() {
  const [userMode, setUserMode] = useState<'commercial' | 'home'>('commercial');
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState({
    cropType: "",
    location: "",
    customCrop: ""
  });
  const [analysis, setAnalysis] = useState<WeatherAnalysis | null>(null);
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  const { toast } = useToast();
  const { 
    location, 
    isLoading: locationLoading, 
    error: locationError, 
    requestLocation, 
    getLocationString,
    hasPermission: hasLocationPermission 
  } = useGeolocation();

  useEffect(() => {
    const savedMode = localStorage.getItem('sproutos_mode') as 'commercial' | 'home' | null;
    if (savedMode) {
      setUserMode(savedMode);
    }
  }, []);

  // Auto-fill location and detect unit system when detected
  useEffect(() => {
    if (location && !formData.location) {
      const locationStr = getLocationString();
      if (locationStr) {
        setFormData(prev => ({ ...prev, location: locationStr }));
        // Detect unit system from location
        const detectedUnits = getUnitSystemFromLocation(locationStr);
        setUnitSystem(detectedUnits);
      }
    }
  }, [location, getLocationString]);

  // Set unit system from browser locale on mount
  useEffect(() => {
    const browserUnits = getUnitSystemFromLocale();
    setUnitSystem(browserUnits);
  }, []);

  const analysisMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/weather-analysis", data);
      return response.json();
    },
    onSuccess: (data) => {
      setAnalysis(data.analysis);
      toast({
        title: "Weather Analysis Complete",
        description: "AI has analyzed weather patterns for your crop.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Analysis Failed",
        description: error.message || "Failed to analyze weather data",
        variant: "destructive",
      });
    },
  });

  const cropOptions = userMode === 'commercial' 
    ? [
        { value: "corn", label: "Corn" },
        { value: "soybeans", label: "Soybeans" },
        { value: "wheat", label: "Wheat" },
        { value: "cotton", label: "Cotton" },
        { value: "rice", label: "Rice" },
        { value: "potatoes", label: "Potatoes" },
        { value: "other", label: "Other Crop" },
      ]
    : [
        { value: "tomatoes", label: "Tomatoes" },
        { value: "lettuce", label: "Lettuce" },
        { value: "carrots", label: "Carrots" },
        { value: "peppers", label: "Peppers" },
        { value: "herbs", label: "Herbs" },
        { value: "flowers", label: "Flowers" },
        { value: "other", label: "Other Plant" },
      ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.cropType) {
      toast({
        title: "Validation Error",
        description: "Please select a crop type.",
        variant: "destructive",
      });
      return;
    }

    if (formData.cropType === 'other' && !formData.customCrop) {
      toast({
        title: "Validation Error",
        description: "Please specify your custom crop.",
        variant: "destructive",
      });
      return;
    }

    // Update unit system based on location input
    const locationUnits = getUnitSystemFromLocation(formData.location);
    setUnitSystem(locationUnits);

    analysisMutation.mutate({
      cropType: formData.cropType === 'other' ? formData.customCrop : formData.cropType,
      location: formData.location || "General Region",
      userType: userMode,
      farmType: localStorage.getItem('sproutos_farm_type') || 'general',
      unitSystem: locationUnits,
    });
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800 border-green-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'high': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-xl sticky top-0 z-40">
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
                <CloudRain className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Weather Analysis</h1>
                <p className="text-blue-100 text-sm">AI-powered weather insights for crops</p>
              </div>
            </div>
            <Badge className="bg-blue-500/90 px-4 py-2">
              {userMode === 'commercial' ? 'Commercial' : 'Home Garden'}
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 pb-24">
        {/* Analysis Form */}
        <Card className="mb-6 border-2 border-blue-200 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-100 to-sky-100">
            <CardTitle className="flex items-center gap-2 text-blue-800">
              <Thermometer className="w-5 h-5" />
              Weather Impact Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cropType">Crop/Plant Type *</Label>
                  <Select 
                    value={formData.cropType} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, cropType: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select crop..." />
                    </SelectTrigger>
                    <SelectContent>
                      {cropOptions.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {formData.cropType === 'other' && (
                    <Input
                      placeholder="Enter custom crop/plant..."
                      value={formData.customCrop}
                      onChange={(e) => setFormData(prev => ({ ...prev, customCrop: e.target.value }))}
                    />
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="location">Location (Optional)</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g., Des Moines, IA"
                      value={formData.location}
                      onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        try {
                          await requestLocation();
                          // Wait a moment for location to be updated
                          setTimeout(() => {
                            const locationStr = getLocationString();
                            if (locationStr) {
                              setFormData(prev => ({ ...prev, location: locationStr }));
                              toast({
                                title: "Location Detected",
                                description: `Location filled: ${locationStr}`,
                              });
                            }
                          }, 1000);
                        } catch (error) {
                          toast({
                            title: "Location Access",
                            description: "Please enable location permissions to auto-detect your location.",
                            variant: "destructive",
                          });
                        }
                      }}
                      disabled={locationLoading}
                      className="px-3"
                    >
                      {locationLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Navigation className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                  {locationError && (
                    <Alert className="mt-2">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription className="text-sm">
                        {locationError}
                      </AlertDescription>
                    </Alert>
                  )}
                  {location && getLocationString() && (
                    <div className="text-sm text-green-600 flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" />
                      Current location: {getLocationString()}
                    </div>
                  )}
                  <div className="text-xs text-gray-500 mt-1">
                    Units: {unitSystem === 'imperial' ? 'Imperial (°F, inches, mph)' : 'Metric (°C, mm, km/h)'}
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={analysisMutation.isPending}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3"
              >
                {analysisMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Analyzing Weather Patterns...
                  </>
                ) : (
                  <>
                    <CloudRain className="w-5 h-5 mr-2" />
                    Analyze Weather Impact
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Analysis Results */}
        {analysis && (
          <div className="space-y-6">
            {/* Summary */}
            <Card className="border-2 border-blue-200 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-blue-100 to-sky-100">
                <CardTitle className="flex items-center gap-2 text-blue-800">
                  <Sun className="w-5 h-5" />
                  Weather Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-gray-700 text-lg leading-relaxed">{analysis.summary}</p>
              </CardContent>
            </Card>

            {/* Risk Assessment */}
            <Card className="border-2 border-gray-200 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-800">
                  <AlertTriangle className="w-5 h-5" />
                  Risk Assessment
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Badge className={`px-4 py-2 text-lg font-medium ${getRiskColor(analysis.riskAssessment.level)}`}>
                    {analysis.riskAssessment.level.toUpperCase()} RISK
                  </Badge>
                </div>
                {analysis.riskAssessment.factors.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Risk Factors:</h4>
                    <ul className="space-y-1">
                      {analysis.riskAssessment.factors.map((factor, index) => (
                        <li key={index} className="flex items-center gap-2 text-gray-700">
                          <AlertTriangle className="w-4 h-4 text-orange-500" />
                          {factor}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Crop Impact */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Positive Impacts */}
              <Card className="border-2 border-green-200 shadow-lg">
                <CardHeader className="bg-green-50">
                  <CardTitle className="flex items-center gap-2 text-green-800">
                    <CheckCircle className="w-5 h-5" />
                    Positive Factors
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ul className="space-y-2">
                    {analysis.cropImpact.positive.map((item, index) => (
                      <li key={index} className="flex items-start gap-2 text-green-700">
                        <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Negative Impacts */}
              <Card className="border-2 border-red-200 shadow-lg">
                <CardHeader className="bg-red-50">
                  <CardTitle className="flex items-center gap-2 text-red-800">
                    <AlertTriangle className="w-5 h-5" />
                    Challenges
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ul className="space-y-2">
                    {analysis.cropImpact.negative.map((item, index) => (
                      <li key={index} className="flex items-start gap-2 text-red-700">
                        <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Seasonal Trends */}
            <Card className="border-2 border-purple-200 shadow-lg">
              <CardHeader className="bg-purple-50">
                <CardTitle className="flex items-center gap-2 text-purple-800">
                  <Clock className="w-5 h-5" />
                  Seasonal Trends
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <h4 className="font-semibold text-purple-800 mb-2">{analysis.seasonalTrends.trend}</h4>
                <p className="text-gray-700">{analysis.seasonalTrends.description}</p>
              </CardContent>
            </Card>

            {/* Recommendations & Action Items */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Recommendations */}
              <Card className="border-2 border-amber-200 shadow-lg">
                <CardHeader className="bg-amber-50">
                  <CardTitle className="flex items-center gap-2 text-amber-800">
                    <Droplets className="w-5 h-5" />
                    Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ul className="space-y-2">
                    {analysis.cropImpact.recommendations.map((item, index) => (
                      <li key={index} className="flex items-start gap-2 text-amber-700">
                        <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Action Items */}
              <Card className="border-2 border-indigo-200 shadow-lg">
                <CardHeader className="bg-indigo-50">
                  <CardTitle className="flex items-center gap-2 text-indigo-800">
                    <Clock className="w-5 h-5" />
                    Action Items
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ul className="space-y-2">
                    {analysis.actionItems.map((item, index) => (
                      <li key={index} className="flex items-start gap-2 text-indigo-700">
                        <Clock className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}