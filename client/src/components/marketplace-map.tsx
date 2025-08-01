import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Navigation, Car, Clock, DollarSign } from 'lucide-react';

interface MarketplaceItem {
  id: string;
  title: string;
  price: number;
  location: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  seller: {
    name: string;
    rating: number;
  };
  distance?: number;
}

interface MarketplaceMapProps {
  items: MarketplaceItem[];
  userLocation?: {
    lat: number;
    lng: number;
  };
  onItemSelect?: (item: MarketplaceItem) => void;
}

export function MarketplaceMap({ items, userLocation, onItemSelect }: MarketplaceMapProps) {
  const [selectedItem, setSelectedItem] = useState<MarketplaceItem | null>(null);
  const [mapItems, setMapItems] = useState<MarketplaceItem[]>([]);

  useEffect(() => {
    // Calculate distances if user location is available
    if (userLocation) {
      const itemsWithDistance = items.map(item => {
        if (item.coordinates) {
          const distance = calculateDistance(
            userLocation.lat,
            userLocation.lng,
            item.coordinates.lat,
            item.coordinates.lng
          );
          return { ...item, distance };
        }
        return item;
      });
      
      // Sort by distance
      itemsWithDistance.sort((a, b) => (a.distance || 999) - (b.distance || 999));
      setMapItems(itemsWithDistance);
    } else {
      setMapItems(items);
    }
  }, [items, userLocation]);

  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return Math.round(R * c * 10) / 10; // Round to 1 decimal place
  };

  const formatDistance = (distance?: number): string => {
    if (!distance) return 'Distance unknown';
    if (distance < 1) return `${Math.round(distance * 1000)}m away`;
    return `${distance}km away`;
  };

  const getEstimatedTravelTime = (distance?: number): string => {
    if (!distance) return 'Unknown';
    const timeInMinutes = Math.round(distance * 2); // Rough estimate: 2 minutes per km
    if (timeInMinutes < 60) return `${timeInMinutes} min drive`;
    const hours = Math.floor(timeInMinutes / 60);
    const minutes = timeInMinutes % 60;
    return `${hours}h ${minutes}m drive`;
  };

  const openInMaps = (item: MarketplaceItem) => {
    if (!item.coordinates) return;
    
    // Try to open in native maps app
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    
    if (isMobile) {
      // For mobile devices, try to open in native maps
      const url = `https://maps.google.com/maps?q=${item.coordinates.lat},${item.coordinates.lng}`;
      window.open(url, '_blank');
    } else {
      // For desktop, open in Google Maps
      const url = `https://www.google.com/maps/search/?api=1&query=${item.coordinates.lat},${item.coordinates.lng}`;
      window.open(url, '_blank');
    }
  };

  return (
    <div className="space-y-4">
      {/* Map Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-green-600" />
            Nearby Items
            {userLocation && (
              <Badge variant="secondary" className="ml-auto">
                <Navigation className="w-3 h-3 mr-1" />
                Location enabled
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
      </Card>

      {/* Mock Map Display */}
      <Card className="relative">
        <div className="h-64 bg-gradient-to-br from-green-100 to-blue-100 dark:from-green-900 dark:to-blue-900 rounded-t-lg relative overflow-hidden">
          {/* Mock map background */}
          <div className="absolute inset-0 opacity-20">
            <div className="w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8ZGVmcz4KICAgIDxwYXR0ZXJuIGlkPSJncmlkIiB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiPgogICAgICA8cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMDAwIiBzdHJva2Utd2lkdGg9IjEiLz4KICAgIDwvcGF0dGVybj4KICA8L2RlZnM+CiAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIgLz4KPC9zdmc+')] bg-repeat"></div>
          </div>

          {/* User location marker */}
          {userLocation && (
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <div className="w-4 h-4 bg-blue-600 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-blue-200 rounded-full opacity-50 animate-ping"></div>
            </div>
          )}

          {/* Item markers */}
          {mapItems.slice(0, 8).map((item, index) => (
            <div
              key={item.id}
              className={`absolute w-8 h-8 cursor-pointer transition-transform hover:scale-110 ${
                selectedItem?.id === item.id ? 'z-10' : 'z-0'
              }`}
              style={{
                top: `${20 + (index % 4) * 15}%`,
                left: `${25 + (index % 3) * 20}%`
              }}
              onClick={() => setSelectedItem(item)}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-lg ${
                selectedItem?.id === item.id 
                  ? 'bg-red-600 animate-bounce' 
                  : 'bg-green-600'
              }`}>
                ${item.price >= 1000 ? `${Math.round(item.price / 1000)}k` : item.price}
              </div>
              {item.distance && (
                <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs bg-white dark:bg-gray-800 px-2 py-1 rounded shadow whitespace-nowrap">
                  {formatDistance(item.distance)}
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Item List */}
      <div className="space-y-3">
        {mapItems.slice(0, 5).map((item) => (
          <Card 
            key={item.id}
            className={`cursor-pointer transition-all card-animate ${
              selectedItem?.id === item.id ? 'ring-2 ring-green-500 bg-green-50 dark:bg-green-900/20' : ''
            }`}
            onClick={() => {
              setSelectedItem(item);
              onItemSelect?.(item);
            }}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {item.seller.name} • ⭐ {item.seller.rating}
                  </p>
                  <div className="flex items-center gap-4 mt-2">
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <MapPin className="w-3 h-3" />
                      {item.location}
                    </div>
                    {item.distance && (
                      <>
                        <div className="flex items-center gap-1 text-sm text-blue-600">
                          <Car className="w-3 h-3" />
                          {formatDistance(item.distance)}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-gray-500">
                          <Clock className="w-3 h-3" />
                          {getEstimatedTravelTime(item.distance)}
                        </div>
                      </>
                    )}
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-lg font-bold text-green-600">
                    ${item.price.toLocaleString()}
                  </div>
                  {item.coordinates && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        openInMaps(item);
                      }}
                    >
                      <Navigation className="w-3 h-3 mr-1" />
                      Directions
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* No location message */}
      {!userLocation && (
        <Card className="border-dashed border-yellow-300 bg-yellow-50 dark:bg-yellow-900/20">
          <CardContent className="p-4 text-center">
            <MapPin className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              Enable location to see distances and get directions to items near you
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => {
                if (navigator.geolocation) {
                  navigator.geolocation.getCurrentPosition(
                    (position) => {
                      console.log('Location enabled:', position.coords);
                      // This would be handled by the parent component
                    },
                    (error) => {
                      console.error('Location error:', error);
                    }
                  );
                }
              }}
            >
              <Navigation className="w-3 h-3 mr-1" />
              Enable Location
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}