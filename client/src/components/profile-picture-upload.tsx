import { useState, useRef } from 'react';
import { Camera, Upload, User, X, ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useCamera } from '@/hooks/use-camera';

interface ProfilePictureUploadProps {
  currentImage?: string;
  onImageChange: (imageUrl: string | null) => void;
  size?: 'sm' | 'md' | 'lg';
}

export function ProfilePictureUpload({ 
  currentImage, 
  onImageChange, 
  size = 'md' 
}: ProfilePictureUploadProps) {
  const [previewImage, setPreviewImage] = useState<string | null>(currentImage || null);
  const [isUploading, setIsUploading] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { 
    videoRef, 
    canvasRef, 
    startCamera, 
    stopCamera, 
    isActive, 
    hasPermission 
  } = useCamera();

  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-32 h-32'
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Invalid File',
        description: 'Please select an image file.',
        variant: 'destructive',
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: 'File Too Large',
        description: 'Please select an image under 5MB.',
        variant: 'destructive',
      });
      return;
    }

    setIsUploading(true);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setPreviewImage(result);
      
      // Store in localStorage for persistence
      localStorage.setItem('sproutos_profile_picture', result);
      onImageChange(result);
      
      setIsUploading(false);
      
      toast({
        title: 'Profile Picture Updated',
        description: 'Your profile picture has been saved.',
      });
    };

    reader.onerror = () => {
      setIsUploading(false);
      toast({
        title: 'Upload Failed',
        description: 'Unable to process the image. Please try again.',
        variant: 'destructive',
      });
    };

    reader.readAsDataURL(file);
  };

  const handleCameraCapture = async () => {
    try {
      setShowOptions(false);
      setIsUploading(true);
      
      await startCamera();
      // Give camera time to start
      setTimeout(async () => {
        // Use canvas to capture the image
        if (videoRef.current && canvasRef.current) {
          const canvas = canvasRef.current;
          const video = videoRef.current;
          const ctx = canvas.getContext('2d');
          
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx?.drawImage(video, 0, 0);
          
          const imageData = canvas.toDataURL('image/jpeg');
          setPreviewImage(imageData);
          localStorage.setItem('sproutos_profile_picture', imageData);
          onImageChange(imageData);
          
          toast({
            title: 'Photo Captured',
            description: 'Your profile picture has been updated.',
          });
        }
        stopCamera();
        setIsUploading(false);
      }, 1000);
    } catch (error) {
      setIsUploading(false);
      toast({
        title: 'Camera Error',
        description: 'Unable to access camera. Please try uploading from gallery.',
        variant: 'destructive',
      });
    }
  };

  const handleGallerySelect = () => {
    setShowOptions(false);
    fileInputRef.current?.click();
  };

  const removeImage = () => {
    setPreviewImage(null);
    localStorage.removeItem('sproutos_profile_picture');
    onImageChange(null);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    toast({
      title: 'Profile Picture Removed',
      description: 'Your profile picture has been removed.',
    });
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative group">
        <div className={`${sizeClasses[size]} rounded-full overflow-hidden border-4 border-white shadow-lg bg-gradient-to-br from-green-400 to-emerald-500`}>
          {previewImage ? (
            <img
              src={previewImage}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white">
              <User className={`${size === 'sm' ? 'w-6 h-6' : size === 'md' ? 'w-8 h-8' : 'w-12 h-12'}`} />
            </div>
          )}
        </div>

        {previewImage && (
          <Button
            variant="destructive"
            size="sm"
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={removeImage}
          >
            <X className="w-3 h-3" />
          </Button>
        )}

        <div 
          className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
          onClick={() => setShowOptions(true)}
        >
          <Camera className="w-6 h-6 text-white" />
        </div>
      </div>

      {/* Photo Options Modal */}
      {showOptions && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-80 mx-4">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4 text-center">Choose Photo Source</h3>
              <div className="space-y-3">
                <Button
                  onClick={handleCameraCapture}
                  disabled={isUploading}
                  className="w-full flex items-center gap-3 justify-start"
                  variant="outline"
                >
                  <Camera className="w-5 h-5" />
                  Take Photo with Camera
                </Button>
                <Button
                  onClick={handleGallerySelect}
                  disabled={isUploading}
                  className="w-full flex items-center gap-3 justify-start"
                  variant="outline"
                >
                  <ImageIcon className="w-5 h-5" />
                  Choose from Gallery
                </Button>
                <Button
                  onClick={() => setShowOptions(false)}
                  variant="ghost"
                  className="w-full"
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
      
      {/* Camera Elements */}
      <video ref={videoRef} className="hidden" autoPlay />
      <canvas ref={canvasRef} className="hidden" />

      <div className="text-center">
        <Button
          onClick={() => setShowOptions(true)}
          disabled={isUploading}
          className="mb-2"
        >
          {isUploading ? 'Processing...' : previewImage ? 'Change Photo' : 'Add Photo'}
        </Button>
        
        {previewImage && (
          <Button
            variant="outline"
            size="sm"
            onClick={removeImage}
            className="flex items-center gap-2"
          >
            <X className="w-4 h-4" />
            Remove
          </Button>
        )}
      </div>

      <p className="text-xs text-gray-500 text-center max-w-xs">
        Upload a profile picture to personalize your SproutOS experience. 
        Supported formats: JPG, PNG, GIF (max 5MB)
      </p>
    </div>
  );
}