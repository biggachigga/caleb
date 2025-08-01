import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Brain, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CropAdvisoryFormProps {
  userMode: 'commercial' | 'home';
}

export default function CropAdvisoryForm({ userMode }: CropAdvisoryFormProps) {
  const [formData, setFormData] = useState({
    cropType: "",
    soilType: "",
    fieldSize: "",
    gardenSize: "",
    customCropType: "",
    customSoilType: "",
    customGardenSize: "",
  });
  const [recommendation, setRecommendation] = useState<string | null>(null);
  const { toast } = useToast();

  const advisoryMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/crop-advisory", data);
      return response.json();
    },
    onSuccess: (data) => {
      setRecommendation(data.recommendation);
      toast({
        title: "Recommendation Generated",
        description: "Your personalized crop advice is ready!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error", 
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Get the selected farm type from localStorage
    const selectedFarmType = localStorage.getItem('sproutos_farm_type') || 'general';
    const currentUser = JSON.parse(localStorage.getItem('sproutos_current_user') || '{}');
    
    const payload = {
      cropType: formData.cropType === 'other' ? formData.customCropType : formData.cropType,
      soilType: userMode === 'commercial' ? (formData.soilType === 'other' ? formData.customSoilType : formData.soilType) : null,
      fieldSize: userMode === 'commercial' ? parseFloat(formData.fieldSize) : null,
      gardenSize: userMode === 'home' ? (formData.gardenSize === 'other' ? formData.customGardenSize : formData.gardenSize) : null,
      userId: currentUser?.id || `demo-user-${Date.now()}`,
      farmType: selectedFarmType, // Include the specific farm type
      conditions: { 
        userMode,
        farmType: selectedFarmType,
        timestamp: new Date().toISOString()
      }
    };

    advisoryMutation.mutate(payload);
  };

  const cropOptions = userMode === 'commercial' 
    ? [
        { value: "corn", label: "Corn" },
        { value: "wheat", label: "Wheat" },
        { value: "soybeans", label: "Soybeans" },
        { value: "cotton", label: "Cotton" },
        { value: "rice", label: "Rice" },
        { value: "other", label: "Other" },
      ]
    : [
        { value: "tomatoes", label: "Tomatoes" },
        { value: "lettuce", label: "Lettuce" },
        { value: "carrots", label: "Carrots" },
        { value: "peppers", label: "Peppers" },
        { value: "herbs", label: "Herbs" },
        { value: "other", label: "Other" },
      ];

  return (
    <Card className="overflow-hidden">
      <CardHeader className="earth-gradient text-white">
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5" />
          AI Crop Advisor
        </CardTitle>
        <p className="text-sm opacity-90">Get personalized farming recommendations</p>
      </CardHeader>
      
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cropType">
                {userMode === 'commercial' ? 'Crop Type' : 'Plant Type'}
              </Label>
              <Select value={formData.cropType} onValueChange={(value) => setFormData(prev => ({ ...prev, cropType: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select..." />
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
                  placeholder={`Enter custom ${userMode === 'commercial' ? 'crop' : 'plant'} type...`}
                  value={formData.customCropType}
                  onChange={(e) => setFormData(prev => ({ ...prev, customCropType: e.target.value }))}
                />
              )}
            </div>
            
            {userMode === 'commercial' ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="soilType">Soil Type</Label>
                  <Select value={formData.soilType} onValueChange={(value) => setFormData(prev => ({ ...prev, soilType: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="clay">Clay</SelectItem>
                      <SelectItem value="loam">Loam</SelectItem>
                      <SelectItem value="sandy">Sandy</SelectItem>
                      <SelectItem value="silt">Silt</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {formData.soilType === 'other' && (
                    <Input
                      placeholder="Enter custom soil type..."
                      value={formData.customSoilType}
                      onChange={(e) => setFormData(prev => ({ ...prev, customSoilType: e.target.value }))}
                    />
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="fieldSize">Field Size (acres)</Label>
                  <Input 
                    type="number" 
                    placeholder="50"
                    value={formData.fieldSize}
                    onChange={(e) => setFormData(prev => ({ ...prev, fieldSize: e.target.value }))}
                  />
                </div>
              </>
            ) : (
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="gardenSize">Garden Size</Label>
                <Select value={formData.gardenSize} onValueChange={(value) => setFormData(prev => ({ ...prev, gardenSize: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select garden size..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small (under 100 sq ft)</SelectItem>
                    <SelectItem value="medium">Medium (100-500 sq ft)</SelectItem>
                    <SelectItem value="large">Large (500+ sq ft)</SelectItem>
                    <SelectItem value="containers">Container Garden</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {formData.gardenSize === 'other' && (
                  <Input
                    placeholder="Describe your garden size..."
                    value={formData.customGardenSize}
                    onChange={(e) => setFormData(prev => ({ ...prev, customGardenSize: e.target.value }))}
                  />
                )}
              </div>
            )}
          </div>
          
          <Button
            type="submit"
            disabled={!formData.cropType || (formData.cropType === 'other' && !formData.customCropType) || advisoryMutation.isPending}
            className="w-full bg-primary hover:bg-secondary text-white"
          >
            {advisoryMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating Recommendations...
              </>
            ) : (
              <>
                <Brain className="w-4 h-4 mr-2" />
                Get AI Recommendations
              </>
            )}
          </Button>
        </form>
        
        {recommendation && (
          <div className="mt-6 p-4 bg-accent rounded-lg border-l-4 border-primary">
            <h4 className="font-semibold text-gray-800 mb-2">AI Recommendation:</h4>
            <p className="text-gray-700 text-sm whitespace-pre-wrap">{recommendation}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
