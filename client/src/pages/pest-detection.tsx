import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Camera, Upload, AlertTriangle, CheckCircle, Loader2, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import CameraCapture from "@/components/camera-capture";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { usePermissions } from "@/hooks/usePermissions";

interface DetectionResult {
  detection: string;
  confidence: number;
  treatment: string;
  severity: 'low' | 'medium' | 'high';
}

export default function PestDetection() {
  const [showCamera, setShowCamera] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const { toast } = useToast();
  const { requestCameraPermission, hasPermission, PermissionModal } = usePermissions();
  const [, setLocation] = useLocation();

  const detectionMutation = useMutation({
    mutationFn: async (file: File) => {
      console.log('Starting image analysis with file:', file.name, file.type, file.size);
      
      // Validate file before sending
      if (!file) {
        throw new Error('No file selected');
      }
      
      if (file.size > 10 * 1024 * 1024) {
        throw new Error('Image file is too large. Please select an image under 10MB.');
      }

      const formData = new FormData();
      formData.append('image', file);
      formData.append('userId', 'demo-user');
      formData.append('isPremium', 'false'); // Add premium status
      formData.append('farmType', localStorage.getItem('sproutos_farm_type') || 'general'); // Add farm type context

      console.log('Sending FormData to /api/pest-detection');

      const response = await fetch('/api/pest-detection', {
        method: 'POST',
        body: formData,
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: `Server error: ${response.status}` }));
        throw new Error(error.message || 'Failed to analyze image');
      }

      const result = await response.json();
      console.log('Analysis result:', result);
      return result;
    },
    onSuccess: (data) => {
      setResult(data);
      setShowCamera(false);
      toast({
        title: "Analysis Complete",
        description: `Detected: ${data.detection}`,
      });
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: error.message,
        variant: "destructive",
      });
      setShowCamera(false);
    },
  });

  const handleImageCapture = (file: File) => {
    console.log('Handling image capture:', file);
    if (!file) {
      toast({
        title: "No Image Selected",
        description: "Please select an image to analyze.",
        variant: "destructive",
      });
      return;
    }
    detectionMutation.mutate(file);
  };

  const handleCameraClick = async () => {
    const granted = await requestCameraPermission('Pest Detection Camera');
    if (granted) {
      setShowCamera(true);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-50 border-red-200 text-red-800';
      case 'medium': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'low': return 'bg-green-50 border-green-200 text-green-800';
      default: return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'medium': return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case 'low': return <CheckCircle className="w-5 h-5 text-green-600" />;
      default: return <AlertTriangle className="w-5 h-5 text-gray-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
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
              <div>
                <h1 className="text-xl font-bold flex items-center gap-2">
                  <div className="relative">
                    <Camera className="w-5 h-5" />
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                      <div className="w-1 h-1 bg-yellow-300 rounded-full"></div>
                    </div>
                  </div>
                  Pest & Disease Detection
                </h1>
                <p className="text-sm opacity-90">AI-powered plant health analysis</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 pb-24">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Plant Health Scanner</CardTitle>
          </CardHeader>
          <CardContent>
            {detectionMutation.isPending ? (
              <div className="text-center py-8">
                <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
                <p className="text-gray-600">Analyzing your plant image...</p>
                <p className="text-sm text-gray-500 mt-2">This may take a few moments</p>
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center">
                <div className="relative mx-auto mb-4 w-fit">
                  <Camera className="w-12 h-12 text-gray-400" />
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-yellow-300 rounded-full"></div>
                  </div>
                </div>
                <p className="text-gray-600 mb-4">Take a photo of the affected plant or upload an image</p>
                <div className="flex gap-3 justify-center">
                  <Button 
                    onClick={handleCameraClick}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    Take Photo
                  </Button>
                  <Button 
                    onClick={() => {
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = 'image/*';
                      input.onchange = (e) => {
                        const file = (e.target as HTMLInputElement).files?.[0];
                        if (file) handleImageCapture(file);
                      };
                      input.click();
                    }}
                    variant="outline"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Image
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Analysis Results */}
        {result && (
          <Card>
            <CardHeader>
              <CardTitle>Analysis Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert className={getSeverityColor(result.severity)}>
                <div className="flex items-start space-x-3">
                  {getSeverityIcon(result.severity)}
                  <div className="flex-1">
                    <h4 className="font-semibold">Detected: {result.detection}</h4>
                    <p className="text-sm mt-1">
                      Confidence: {Math.round(result.confidence * 100)}%
                    </p>
                    <p className="text-sm mt-1">
                      Severity: <span className="capitalize font-medium">{result.severity}</span>
                    </p>
                  </div>
                </div>
              </Alert>

              {result.treatment && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-800 mb-2">Recommended Treatment:</h4>
                  <p className="text-sm text-blue-700">{result.treatment}</p>
                </div>
              )}

              <Button 
                onClick={() => {
                  setResult(null);
                  setShowCamera(true);
                }}
                className="w-full"
                variant="outline"
              >
                Scan Another Plant
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Tips */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Photography Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="text-sm text-gray-600 space-y-2">
              <li>• Ensure good lighting for clear images</li>
              <li>• Focus on the affected area of the plant</li>
              <li>• Include surrounding healthy tissue for comparison</li>
              <li>• Take multiple angles if the issue is unclear</li>
              <li>• Clean the camera lens for best results</li>
            </ul>
          </CardContent>
        </Card>
      </main>

      {/* Camera Modal */}
      {showCamera && (
        <CameraCapture 
          onImageCapture={handleImageCapture}
          onClose={() => setShowCamera(false)}
        />
      )}

      <PermissionModal />
    </div>
  );
}
