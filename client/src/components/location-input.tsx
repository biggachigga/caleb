import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Navigation, Loader2, CheckCircle, AlertTriangle } from "lucide-react";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useToast } from "@/hooks/use-toast";

interface LocationInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

export default function LocationInput({
  value,
  onChange,
  label = "Location",
  placeholder = "e.g., Des Moines, IA",
  required = false,
  className = ""
}: LocationInputProps) {
  const { toast } = useToast();
  const { 
    location, 
    isLoading: locationLoading, 
    error: locationError, 
    requestLocation, 
    getLocationString 
  } = useGeolocation();

  const handleAutoLocation = async () => {
    try {
      await requestLocation();
      if (location) {
        const locationStr = getLocationString();
        onChange(locationStr);
        toast({
          title: "Location Detected",
          description: `Using your current location: ${locationStr}`,
        });
      }
    } catch (error) {
      toast({
        title: "Location Access",
        description: "Please enable location permissions to auto-detect your location.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <Label htmlFor="location">
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      <div className="flex gap-2">
        <Input
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1"
          required={required}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAutoLocation}
          disabled={locationLoading}
          className="px-3 min-w-[44px]"
          title="Auto-detect your location"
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
            <div className="mt-2 text-xs">
              <strong>To enable location access:</strong>
              <ol className="mt-1 ml-4 list-decimal">
                <li>Click the location icon in your browser's address bar</li>
                <li>Select "Allow" for location access</li>
                <li>Try the auto-locate button again</li>
              </ol>
            </div>
          </AlertDescription>
        </Alert>
      )}
      
      {location && getLocationString() && value === getLocationString() && (
        <div className="text-sm text-green-600 flex items-center gap-1">
          <CheckCircle className="w-4 h-4" />
          Location auto-detected: {getLocationString()}
        </div>
      )}
    </div>
  );
}