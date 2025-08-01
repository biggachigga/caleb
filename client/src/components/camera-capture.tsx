import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Upload, X } from "lucide-react";
import { useCamera } from "@/hooks/use-camera";

interface CameraCaptureProps {
  onImageCapture: (file: File) => void;
  onClose?: () => void;
}

export default function CameraCapture({ onImageCapture, onClose }: CameraCaptureProps) {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { videoRef, canvasRef, startCamera, stopCamera, captureImage, isActive } = useCamera();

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
      // Show preview first
      const reader = new FileReader();
      reader.onload = (e) => {
        setCapturedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      
      // Store file for later analysis
      setSelectedFile(file);
      
      // Reset input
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
      await startCamera();
    } catch (error) {
      console.error("Camera access denied:", error);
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
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    Camera
                  </Button>
                  <Button 
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload
                  </Button>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <canvas ref={canvasRef} className="hidden" />
          </div>
        )}
      </div>
    </div>
  );
}