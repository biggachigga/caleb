import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Plus, Search, Filter, MapPin, Calendar, DollarSign, Loader2, Tractor, Upload, X, Camera, Map, ArrowLeft } from "lucide-react";
import BottomNavigation from "@/components/bottom-navigation";
import { useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { MarketplaceMap } from "@/components/marketplace-map";
import { useMicroInteractions } from "@/hooks/useMicroInteractions";
import { usePermissions } from '@/hooks/usePermissions';

interface MarketplaceItem {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: string;
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor';
  price: number;
  type: 'sell' | 'trade';
  location: string;
  seller: string;
  images?: string[];
  createdAt: string;
}

export default function Marketplace() {
  const [, setLocation] = useLocation();
  const [userMode, setUserMode] = useState<'commercial' | 'home'>('commercial');
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [locationFilter, setLocationFilter] = useState("");
  const [conditionFilter, setConditionFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | undefined>();
  
  const { buttonClickAnimation, refreshAnimation } = useMicroInteractions();
  const { requestLocationPermission, PermissionModal } = usePermissions();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    condition: "",
    price: "",
    type: "sell",
    location: "",
    customCategory: "",
  });
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get user location for distance calculations
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.log('Location access denied:', error);
        }
      );
    }
  }, []);

  useEffect(() => {
    const savedMode = localStorage.getItem('sproutos_mode') as 'commercial' | 'home' | null;
    if (savedMode) {
      setUserMode(savedMode);
    }
  }, []);

  // Fetch marketplace items - Now shows real user-generated listings only
  const { data: items = [], error, isLoading } = useQuery<MarketplaceItem[]>({
    queryKey: ['/api/marketplace/items'],
    retry: false,
  });

  // Handle image selection
  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length + selectedImages.length > 3) {
      toast({
        title: "Too Many Images",
        description: "You can only upload up to 3 images per item",
        variant: "destructive",
      });
      return;
    }

    // Validate file types and sizes
    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Invalid File",
          description: `${file.name} is not a valid image file`,
          variant: "destructive",
        });
        return false;
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          title: "File Too Large",
          description: `${file.name} is too large. Maximum size is 5MB`,
          variant: "destructive",
        });
        return false;
      }
      return true;
    });

    setSelectedImages(prev => [...prev, ...validFiles]);

    // Create previews
    validFiles.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreviews(prev => [...prev, e.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  // Add item mutation
  const addItemMutation = useMutation({
    mutationFn: async (itemData: any) => {
      const formDataToSend = new FormData();
      
      // Add text fields
      Object.keys(itemData).forEach(key => {
        if (key !== 'images') {
          formDataToSend.append(key, itemData[key]);
        }
      });
      
      // Add images
      selectedImages.forEach((file, index) => {
        formDataToSend.append(`image_${index}`, file);
      });

      const response = await fetch('/api/marketplace', {
        method: 'POST',
        body: formDataToSend,
      });
      
      if (!response.ok) {
        throw new Error('Failed to create listing');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace'] });
      setFormData({ 
        title: "", description: "", category: "", condition: "", 
        price: "", type: "sell", location: "", customCategory: "" 
      });
      setSelectedImages([]);
      setImagePreviews([]);
      setShowForm(false);
      toast({
        title: "Item Listed",
        description: "Your item has been added to the marketplace.",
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

  const categories = userMode === 'commercial' 
    ? [
        { value: "tractors", label: "Tractors" },
        { value: "harvesters", label: "Harvesters" },
        { value: "plows", label: "Plows & Tillage" },
        { value: "irrigation", label: "Irrigation Systems" },
        { value: "seeders", label: "Seeders & Planters" },
        { value: "sprayers", label: "Sprayers" },
        { value: "other", label: "Other Equipment" },
      ]
    : [
        { value: "hand-tools", label: "Hand Tools" },
        { value: "power-tools", label: "Power Tools" },
        { value: "containers", label: "Pots & Containers" },
        { value: "irrigation", label: "Watering Equipment" },
        { value: "greenhouse", label: "Greenhouse Supplies" },
        { value: "soil", label: "Soil & Amendments" },
        { value: "other", label: "Other Supplies" },
      ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.category || !formData.condition || !formData.location) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    if (formData.type === 'sell' && !formData.price) {
      toast({
        title: "Validation Error",
        description: "Price is required for items for sale.",
        variant: "destructive",
      });
      return;
    }

    addItemMutation.mutate({
      title: formData.title,
      description: formData.description,
      category: formData.category === 'other' ? formData.customCategory : formData.category,
      condition: formData.condition,
      price: formData.type === 'sell' ? parseFloat(formData.price) : 0,
      type: formData.type,
      location: formData.location,
      userId: 'demo-user',
    });
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !categoryFilter || categoryFilter === 'all' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-amber-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-700 to-green-800 text-white shadow-xl sticky top-0 z-40">
        <div className="container mx-auto px-4 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation('/')}
                className="text-white hover:bg-white/10 p-2"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="bg-white/20 p-2 rounded-lg relative">
                <Tractor className="w-6 h-6" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                  <div className="w-1 h-1 bg-yellow-300 rounded-full"></div>
                </div>
              </div>
              <div>
                <h1 className="text-xl font-bold">SproutOS Marketplace</h1>
                <p className="text-green-100 text-sm">🔒 Exclusive to SproutOS app users</p>
              </div>
            </div>
            <Button
              onClick={() => setShowForm(!showForm)}
              className="bg-amber-500 hover:bg-amber-600 text-white font-medium"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-2" />
              List Item
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 pb-24">
        
        {/* Exclusive Access Notice */}
        <div className="mb-6">
          <Card className="border-2 border-green-200 bg-green-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <Tractor className="w-5 h-5 text-green-700" />
                </div>
                <div>
                  <h3 className="font-bold text-green-800">🌾 Exclusive SproutOS Community</h3>
                  <p className="text-green-700 text-sm">
                    This marketplace is only for verified SproutOS app users. Connect with fellow farmers and gardeners you can trust.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Error handling for access denied */}
        {error && (
          <Card className="border-2 border-red-200 bg-red-50 mb-6">
            <CardContent className="p-6 text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="bg-red-100 p-3 rounded-full">
                  <ShoppingCart className="w-8 h-8 text-red-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-red-800 mb-2">Marketplace Access Required</h3>
                  <p className="text-red-700 mb-4">
                    This marketplace is exclusive to verified SproutOS app users only. 
                    Join our farming community to buy, sell and trade with trusted members.
                  </p>
                  <p className="text-sm text-red-600">
                    You're currently using a demo account. Full marketplace access available to registered users.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-green-600" />
            <span className="ml-2 text-gray-600">Loading marketplace...</span>
          </div>
        )}
        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search equipment..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full md:w-48">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            id="map-toggle-btn"
            variant={showMap ? "default" : "outline"}
            onClick={async () => {
              buttonClickAnimation('map-toggle-btn');
              if (!showMap) {
                // Request location permission when switching to map view
                const granted = await requestLocationPermission('Marketplace Map View');
                if (granted) {
                  setShowMap(true);
                } else {
                  return; // Don't show map if permission denied
                }
              } else {
                setShowMap(false);
              }
            }}
            className="w-full md:w-auto"
          >
            <Map className="w-4 h-4 mr-2" />
            {showMap ? 'List View' : 'Map View'}
          </Button>
        </div>

        {/* Add Item Form */}
        {showForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>List Equipment</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Title *</Label>
                    <Input
                      placeholder="e.g., John Deere Tractor X300"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select 
                      value={formData.category} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category..." />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat.value} value={cat.value}>
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {formData.category === 'other' && (
                      <Input
                        placeholder="Enter custom category..."
                        value={formData.customCategory}
                        onChange={(e) => setFormData(prev => ({ ...prev, customCategory: e.target.value }))}
                      />
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="condition">Condition *</Label>
                    <Select 
                      value={formData.condition} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, condition: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="like-new">Like New</SelectItem>
                        <SelectItem value="good">Good</SelectItem>
                        <SelectItem value="fair">Fair</SelectItem>
                        <SelectItem value="poor">Poor</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="type">Type *</Label>
                    <Select 
                      value={formData.type} 
                      onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sell">For Sale</SelectItem>
                        <SelectItem value="trade">For Trade</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="price">
                      {formData.type === 'sell' ? 'Price ($) *' : 'Price (Optional)'}
                    </Label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.price}
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location *</Label>
                  <Input
                    placeholder="City, State"
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    placeholder="Describe the equipment, its condition, features, etc."
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                  />
                </div>

                {/* Image Upload Section */}
                <div className="space-y-3">
                  <Label className="text-base font-medium">Equipment Photos (Optional)</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-green-400 transition-colors">
                    <div className="text-center">
                      <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <div className="mb-4">
                        <p className="text-lg font-medium text-gray-700 mb-2">Add photos of your equipment</p>
                        <p className="text-sm text-gray-500">Upload up to 3 high-quality photos (max 5MB each)</p>
                      </div>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="hidden"
                        id="image-upload"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById('image-upload')?.click()}
                        className="border-green-300 text-green-700 hover:bg-green-50"
                      >
                        <Upload className="w-4 h-4 mr-2" />
                        Choose Photos
                      </Button>
                    </div>
                  </div>

                  {/* Image Previews */}
                  {imagePreviews.length > 0 && (
                    <div className="grid grid-cols-3 gap-4 mt-4">
                      {imagePreviews.map((preview, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={preview}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg border border-gray-200"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => removeImage(index)}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    type="submit"
                    disabled={addItemMutation.isPending}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {addItemMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Listing...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        List Item
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Map View */}
        {showMap && !error && !isLoading && (
          <div className="mb-6">
            <MarketplaceMap 
              items={filteredItems.map(item => ({
                ...item,
                seller: { name: item.seller, rating: 4.5 },
                coordinates: { 
                  lat: 40.7128 + Math.random() * 0.1 - 0.05, 
                  lng: -74.0060 + Math.random() * 0.1 - 0.05 
                }
              }))}
              userLocation={userLocation}
              onItemSelect={(item) => {
                console.log('Selected item:', item);
              }}
            />
          </div>
        )}

        {/* Marketplace Items */}
        {!showMap && !error && !isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <div className="flex flex-col items-center gap-4">
                  <div className="bg-green-100 p-6 rounded-full">
                    <Tractor className="w-16 h-16 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">No Equipment Found</h3>
                    <p className="text-gray-600 mb-4">
                      {searchTerm || (categoryFilter && categoryFilter !== 'all')
                        ? "Try adjusting your search filters"
                        : "Be the first to list equipment in the AgroIntel marketplace!"
                      }
                    </p>
                    {!showForm && (
                      <Button onClick={() => setShowForm(true)} className="bg-green-600 hover:bg-green-700 text-white font-medium">
                        <Plus className="w-5 h-5 mr-2" />
                        List First Item
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              filteredItems.map((item) => (
                <Card key={item.id} className="hover:shadow-xl transition-all border-2 border-gray-200 hover:border-green-300 card-animate">
                  <CardContent className="p-0">
                    {item.images && item.images.length > 0 ? (
                      <div className="relative h-48 overflow-hidden">
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        {item.images.length > 1 && (
                          <div className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded-full">
                            +{item.images.length - 1} more
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-gradient-to-br from-green-100 to-amber-100 h-48 flex items-center justify-center">
                        <div className="text-center">
                          <Tractor className="w-16 h-16 text-green-600 mx-auto mb-2" />
                          <p className="text-green-700 font-medium">Equipment Photo</p>
                        </div>
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-bold text-lg line-clamp-2 text-gray-800">{item.title}</h3>
                        <Badge variant="secondary" className="ml-2 bg-green-100 text-green-800">
                          {item.condition.replace('-', ' ')}
                        </Badge>
                      </div>
                      
                      {item.price > 0 && (
                        <div className="flex items-center text-2xl font-bold text-green-700 mb-3">
                          <DollarSign className="w-6 h-6" />
                          {item.price.toLocaleString()}
                        </div>
                      )}
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="w-4 h-4 mr-2" />
                          {item.location}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="w-4 h-4 mr-2" />
                          {new Date(item.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      
                      {item.description && (
                        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                          {item.description}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                            {(item.seller || 'U').charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm font-medium text-gray-700">{item.seller || 'Unknown User'}</span>
                        </div>
                        <Badge variant={item.type === 'sell' ? 'default' : 'outline'} className="bg-amber-100 text-amber-800 border-amber-300">
                          {item.type === 'sell' ? 'For Sale' : 'For Trade'}
                        </Badge>
                      </div>
                      <Button className="w-full mt-3 bg-green-600 hover:bg-green-700 text-white font-medium">
                        Contact Seller
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}
      </main>

      <BottomNavigation />
      <PermissionModal />
    </div>
  );
}