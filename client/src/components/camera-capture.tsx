import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Upload, X, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useCamera } from "@/hooks/use-camera";

interface CameraCaptureProps {
  onImageCapture: (file: File) => void;
  onClose?: () => void;
}

export default function CameraCapture({ onImageCapture, onClose }: CameraCaptureProps) {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { videoRef, canvasRef, startCamera, stopCamera, captureImage, requestPermission, isActive, error, hasPermission } = useCamera();

  const handleCapture = () => {
    const imageDataUrl = captureImage();
    if (imageDataUrl) {
      setCapturedImage(imageDataUrl);
      // Convert data URL to File and store for analysis
      fetch(imageDataUrl)
        .then(res => res.blob())
        .then(blob => {
          const file = new File([blob], 'captured-image.jpg', { type: 'image/jpeg' });
          setSelectedFile(file);
        });
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/heic', 'image/heif'];
      if (!validTypes.includes(file.type) && !file.name.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp|heic|heif)$/)) {
        setCameraError('Please select a valid image file (JPG, PNG, GIF, WebP, HEIC)');
        return;
      }

      // Validate file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        setCameraError('Image file is too large. Please select an image under 10MB.');
        return;
      }

      setCameraError(null);
      
      // Show preview first
      const reader = new FileReader();
      reader.onload = (e) => {
        setCapturedImage(e.target?.result as string);
      };
      reader.onerror = () => {
        setCameraError('Error reading the image file. Please try another image.');
      };
      reader.readAsDataURL(file);
      
      // Store file for later analysis
      setSelectedFile(file);
      
      // Reset input for next selection
      event.target.value = '';
    }
  };

  const handleAnalyze = () => {
    if (selectedFile) {
      onImageCapture(selectedFile);
    }
  };

  const handleStartCamera = async () => {
    try {
      setCameraError(null);
      
      // First request permission if not granted
      if (!hasPermission) {
        await requestPermission();
      }
      
      // Then start camera
      await startCamera();
    } catch (error: any) {
      console.error("Camera access error:", error);
      setCameraError(error.message || "Unable to access camera. Please enable camera permissions in your browser settings.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Capture Plant Image</h3>
          {onClose && (
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>

        {/* Error Display */}
        {(cameraError || error) && (
          <Alert className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {cameraError || error}
              {(cameraError || error)?.includes('permission') && (
                <div className="mt-2 text-sm">
                  <strong>To fix this:</strong>
                  <ol className="mt-1 ml-4 list-decimal">
                    <li>Click the camera icon in your browser's address bar</li>
                    <li>Select "Allow" for camera access</li>
                    <li>Refresh the page and try again</li>
                  </ol>
                </div>
              )}
            </AlertDescription>
          </Alert>
        )}

        {capturedImage ? (
          <div className="space-y-4">
            <img 
              src={capturedImage} 
              alt="Captured plant" 
              className="w-full h-64 object-cover rounded-lg"
            />
            <div className="flex gap-2">
              <Button 
                onClick={() => {
                  setCapturedImage(null);
                  setSelectedFile(null);
                  setCameraError(null);
                }}
                variant="outline"
                className="flex-1"
              >
                Retake
              </Button>
              <Button 
                onClick={handleAnalyze}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                Analyze Plant
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {isActive ? (
              <div className="relative">
                <video 
                  ref={videoRef}
                  className="w-full h-64 object-cover rounded-lg bg-gray-200"
                  autoPlay
                  playsInline
                />
                <Button
                  onClick={handleCapture}
                  className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white text-primary hover:bg-gray-100 rounded-full w-16 h-16"
                >
                  <Camera className="w-6 h-6" />
                </Button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">Take a photo of the affected plant</p>
                <div className="flex gap-3 justify-center">
                  <Button 
                    onClick={handleStartCamera}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    disabled={isActive}
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    {isActive ? 'Camera Active' : 'Open Camera'}
                  </Button>
                  <Button 
                    onClick={() => {
                      setCameraError(null);
                      console.log('Upload button clicked'); // Debug log
                      if (fileInputRef.current) {
                        fileInputRef.current.click();
                      } else {
                        console.error('File input ref not found');
                      }
                    }}
                    variant="outline"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Photo
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-3">
                  Camera not working? Try uploading a photo instead
                </p>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,image/heic,image/heif,.jpg,.jpeg,.png,.gif,.webp"
              onChange={handleFileUpload}
              className="hidden"
              capture="environment"
              multiple={false}
            />
            <canvas ref={canvasRef} className="hidden" />
          </div>
        )}
      </div>
    </div>
  );
}