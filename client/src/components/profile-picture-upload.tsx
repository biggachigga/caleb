import { useState, useRef } from 'react';
import { Camera, Upload, User, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';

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
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      localStorage.setItem('agrointel-profile-picture', result);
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

  const removeImage = () => {
    setPreviewImage(null);
    localStorage.removeItem('agrointel-profile-picture');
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

        <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
          <Camera className="w-6 h-6 text-white" />
        </div>
      </div>

      <div className="flex gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
        
        <Button
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="flex items-center gap-2"
        >
          <Upload className="w-4 h-4" />
          {isUploading ? 'Uploading...' : 'Upload Photo'}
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
        Upload a profile picture to personalize your AgroIntel experience. 
        Supported formats: JPG, PNG, GIF (max 5MB)
      </p>
    </div>
  );
}