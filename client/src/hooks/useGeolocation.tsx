import { useState, useEffect } from "react";

interface GeolocationState {
  location: {
    latitude: number;
    longitude: number;
    city?: string;
    state?: string;
    country?: string;
  } | null;
  isLoading: boolean;
  error: string | null;
  hasPermission: boolean;
}

interface UseGeolocationOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
  autoRequest?: boolean;
}

export function useGeolocation(options: UseGeolocationOptions = {}) {
  const {
    enableHighAccuracy = true,
    timeout = 10000,
    maximumAge = 600000, // 10 minutes
    autoRequest = false
  } = options;

  const [state, setState] = useState<GeolocationState>({
    location: null,
    isLoading: false,
    error: null,
    hasPermission: false
  });

  const requestLocation = async () => {
    if (!navigator.geolocation) {
      setState(prev => ({
        ...prev,
        error: "Geolocation is not supported by this browser",
        isLoading: false
      }));
      return;
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // Check permission status first
      if ('permissions' in navigator) {
        const permission = await navigator.permissions.query({ name: 'geolocation' });
        
        if (permission.state === 'denied') {
          setState(prev => ({
            ...prev,
            error: "Location access denied. Please enable location permissions in your browser settings.",
            isLoading: false,
            hasPermission: false
          }));
          return;
        }
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          try {
            // Reverse geocoding to get city/state info
            const response = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
            );
            
            let locationData = {
              latitude,
              longitude,
              city: undefined as string | undefined,
              state: undefined as string | undefined,
              country: undefined as string | undefined
            };

            if (response.ok) {
              const geocodeData = await response.json();
              locationData.city = geocodeData.city || geocodeData.locality;
              locationData.state = geocodeData.principalSubdivision;
              locationData.country = geocodeData.countryName;
            }

            setState(prev => ({
              ...prev,
              location: locationData,
              isLoading: false,
              hasPermission: true,
              error: null
            }));
          } catch (geocodeError) {
            // Still provide coordinates even if reverse geocoding fails
            setState(prev => ({
              ...prev,
              location: { latitude, longitude },
              isLoading: false,
              hasPermission: true,
              error: null
            }));
          }
        },
        (error) => {
          let errorMessage = "Unable to retrieve your location";
          
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = "Location access denied. Please enable location permissions to use this feature.";
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = "Location information is unavailable. Please check your GPS settings.";
              break;
            case error.TIMEOUT:
              errorMessage = "Location request timed out. Please try again.";
              break;
          }

          setState(prev => ({
            ...prev,
            error: errorMessage,
            isLoading: false,
            hasPermission: error.code !== error.PERMISSION_DENIED
          }));
        },
        {
          enableHighAccuracy,
          timeout,
          maximumAge
        }
      );
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: "Failed to access location services",
        isLoading: false
      }));
    }
  };

  useEffect(() => {
    if (autoRequest) {
      requestLocation();
    }
  }, [autoRequest]);

  const getLocationString = () => {
    if (!state.location) return "";
    
    const { city, state: stateCode, country } = state.location;
    const parts = [city, stateCode, country].filter(Boolean);
    return parts.join(", ");
  };

  return {
    ...state,
    requestLocation,
    getLocationString,
    coordinates: state.location ? {
      lat: state.location.latitude,
      lng: state.location.longitude
    } : null
  };
}