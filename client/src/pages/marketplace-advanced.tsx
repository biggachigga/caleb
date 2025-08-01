import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { 
  ShoppingCart, Plus, Search, Filter, MapPin, Calendar, DollarSign, Loader2, 
  Tractor, Star, MessageCircle, User, Phone, Mail, Eye, Heart, 
  Grid, List, SlidersHorizontal, X, ChevronDown
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface MarketplaceItem {
  id: string;
  userId: string;
  sellerName: string;
  sellerEmail: string;
  sellerPhone?: string;
  title: string;
  description: string;
  category: string;
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor';
  price: number;
  location: string;
  imageUrls?: string[];
  views?: number;
  createdAt: string;
}

interface UserProfile {
  id: string;
  username: string;
  email: string;
  farmType: string;
  location: string;
  rating: number;
  reviewCount: number;
  joinedDate: string;
  bio?: string;
  profileImage?: string;
}

export default function MarketplaceAdvanced() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [locationFilter, setLocationFilter] = useState("");
  const [conditionFilter, setConditionFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'newest' | 'price-low' | 'price-high' | 'popular'>('newest');
  const [selectedItem, setSelectedItem] = useState<MarketplaceItem | null>(null);
  const [showContactForm, setShowContactForm] = useState(false);
  const [inquiryMessage, setInquiryMessage] = useState("");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get current user from localStorage
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

  // Fetch marketplace items
  const { data: items = [], isLoading, error } = useQuery<MarketplaceItem[]>({
    queryKey: ['/api/marketplace/items'],
    retry: false,
  });

  // Send inquiry mutation
  const sendInquiryMutation = useMutation({
    mutationFn: async (inquiryData: any) => {
      return apiRequest("POST", "/api/marketplace/inquiries", inquiryData);
    },
    onSuccess: () => {
      toast({
        title: "Inquiry Sent!",
        description: "The seller will receive your message and contact you soon.",
      });
      setShowContactForm(false);
      setInquiryMessage("");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Send Inquiry",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const categories = [
    { value: "all", label: "All Categories" },
    { value: "Tractors", label: "Tractors" },
    { value: "Harvesters", label: "Harvesters" },
    { value: "Planting Equipment", label: "Planting Equipment" },
    { value: "Tillage Equipment", label: "Tillage Equipment" },
    { value: "Sprayers", label: "Sprayers" },
    { value: "Livestock Equipment", label: "Livestock Equipment" },
    { value: "Irrigation Systems", label: "Irrigation Systems" },
    { value: "Hand Tools", label: "Hand Tools" },
    { value: "Seeds & Plants", label: "Seeds & Plants" },
    { value: "Fertilizers", label: "Fertilizers" },
    { value: "Greenhouses", label: "Greenhouses" },
    { value: "Other Equipment", label: "Other Equipment" }
  ];

  const conditionOptions = [
    { value: "all", label: "All Conditions" },
    { value: "new", label: "New" },
    { value: "like-new", label: "Like New" },
    { value: "good", label: "Good" },
    { value: "fair", label: "Fair" },
    { value: "poor", label: "Poor" }
  ];

  // Filter and sort items
  const filteredAndSortedItems = items
    .filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           item.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
      const matchesLocation = !locationFilter || item.location.toLowerCase().includes(locationFilter.toLowerCase());
      const matchesCondition = conditionFilter === 'all' || item.condition === conditionFilter;
      const matchesPriceMin = !priceRange.min || item.price >= parseFloat(priceRange.min);
      const matchesPriceMax = !priceRange.max || item.price <= parseFloat(priceRange.max);

      return matchesSearch && matchesCategory && matchesLocation && matchesCondition && matchesPriceMin && matchesPriceMax;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'popular':
          return (b.views || 0) - (a.views || 0);
        case 'newest':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

  const handleSendInquiry = () => {
    if (!selectedItem || !inquiryMessage.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter a message for the seller.",
        variant: "destructive",
      });
      return;
    }

    sendInquiryMutation.mutate({
      itemId: selectedItem.id,
      buyerUserId: currentUser.id || 'demo-user',
      buyerName: currentUser.username || 'Demo User',
      buyerEmail: currentUser.email || 'demo@example.com',
      buyerPhone: currentUser.phone || '',
      message: inquiryMessage
    });
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'new': return 'bg-green-100 text-green-800';
      case 'like-new': return 'bg-blue-100 text-blue-800';
      case 'good': return 'bg-yellow-100 text-yellow-800';
      case 'fair': return 'bg-orange-100 text-orange-800';
      case 'poor': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const generateSellerInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-green-600" />
          <p className="text-gray-600">Loading marketplace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              <div className="bg-green-600 p-2 rounded-xl">
                <Tractor className="h-6 w-6 text-white" />
              </div>
              Equipment Marketplace
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mt-1">
              Real listings from real farmers • {filteredAndSortedItems.length} items available
            </p>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              size="sm" 
              className="gap-2"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </Button>
            <Link href="/marketplace/post">
              <Button size="sm" className="gap-2 bg-green-600 hover:bg-green-700">
                <Plus className="h-4 w-4" />
                Post Equipment
              </Button>
            </Link>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          {/* Main Search */}
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search equipment..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white/80 dark:bg-gray-800/80"
              />
            </div>
            <Select value={sortBy} onValueChange={(value) => setSortBy(value as any)}>
              <SelectTrigger className="w-48 bg-white/80 dark:bg-gray-800/80">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="price-low">Price: Low to High</SelectItem>
                <SelectItem value="price-high">Price: High to Low</SelectItem>
                <SelectItem value="popular">Most Popular</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardContent className="p-4">
                <div className="grid md:grid-cols-5 gap-4">
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat.value} value={cat.value}>
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="condition">Condition</Label>
                    <Select value={conditionFilter} onValueChange={setConditionFilter}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {conditionOptions.map(opt => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input
                      placeholder="City, State"
                      value={locationFilter}
                      onChange={(e) => setLocationFilter(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="priceMin">Min Price</Label>
                    <Input
                      type="number"
                      placeholder="$0"
                      value={priceRange.min}
                      onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="priceMax">Max Price</Label>
                    <Input
                      type="number"
                      placeholder="No limit"
                      value={priceRange.max}
                      onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="flex justify-end mt-4 gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      setCategoryFilter('all');
                      setConditionFilter('all');
                      setLocationFilter('');
                      setPriceRange({ min: '', max: '' });
                    }}
                  >
                    Clear Filters
                  </Button>
                  <Button size="sm" onClick={() => setShowFilters(false)}>
                    Apply Filters
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Results */}
        {filteredAndSortedItems.length === 0 ? (
          <Card className="shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardContent className="p-12 text-center">
              <Tractor className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300 mb-2">
                No Equipment Found
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                Try adjusting your search criteria or browse all available equipment.
              </p>
              <Link href="/marketplace/post">
                <Button className="bg-green-600 hover:bg-green-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Post the First Listing
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className={viewMode === 'grid' 
            ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
            : "space-y-4"
          }>
            {filteredAndSortedItems.map((item) => (
              <Card 
                key={item.id} 
                className={`shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 cursor-pointer ${
                  viewMode === 'list' ? 'flex flex-row' : ''
                }`}
                onClick={() => setSelectedItem(item)}
              >
                <div className={viewMode === 'list' ? 'w-1/3' : ''}>
                  {item.imageUrls && item.imageUrls.length > 0 ? (
                    <img 
                      src={item.imageUrls[0]} 
                      alt={item.title}
                      className={`object-cover ${
                        viewMode === 'list' 
                          ? 'w-full h-full rounded-l-lg' 
                          : 'w-full h-48 rounded-t-lg'
                      }`}
                    />
                  ) : (
                    <div className={`bg-gradient-to-br from-green-100 to-blue-100 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center ${
                      viewMode === 'list' 
                        ? 'w-full h-full rounded-l-lg' 
                        : 'w-full h-48 rounded-t-lg'
                    }`}>
                      <Tractor className="h-12 w-12 text-green-600 dark:text-green-400" />
                    </div>
                  )}
                </div>

                <div className={`p-4 ${viewMode === 'list' ? 'flex-1' : ''}`}>
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-lg text-gray-900 dark:text-white line-clamp-1">
                      {item.title}
                    </h3>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Eye className="h-3 w-3" />
                      {item.views || 0}
                    </div>
                  </div>

                  <div className="space-y-2 mb-3">
                    <div className="flex items-center gap-2">
                      <Badge className={getConditionColor(item.condition)}>
                        {item.condition}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {item.category}
                      </Badge>
                    </div>

                    <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2">
                      {item.description}
                    </p>

                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {item.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(item.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="bg-green-100 text-green-700 text-xs">
                          {generateSellerInitials(item.sellerName)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {item.sellerName}
                        </p>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-yellow-400 fill-current" />
                          <span className="text-xs text-gray-500">4.8 (12)</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                        ${item.price.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Item Detail Dialog */}
        <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            {selectedItem && (
              <div className="space-y-6">
                <DialogHeader>
                  <DialogTitle className="text-2xl">{selectedItem.title}</DialogTitle>
                  <DialogDescription>
                    Listed by {selectedItem.sellerName} in {selectedItem.location}
                  </DialogDescription>
                </DialogHeader>

                {selectedItem.imageUrls && selectedItem.imageUrls.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedItem.imageUrls.map((url, index) => (
                      <img 
                        key={index}
                        src={url} 
                        alt={`${selectedItem.title} - Image ${index + 1}`}
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    ))}
                  </div>
                )}

                <div className="grid md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 space-y-4">
                    <div>
                      <h3 className="font-semibold mb-2">Description</h3>
                      <p className="text-gray-600 dark:text-gray-300">{selectedItem.description}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-sm text-gray-500 uppercase tracking-wide">Category</h4>
                        <p className="font-medium">{selectedItem.category}</p>
                      </div>
                      <div>
                        <h4 className="font-medium text-sm text-gray-500 uppercase tracking-wide">Condition</h4>
                        <Badge className={getConditionColor(selectedItem.condition)}>
                          {selectedItem.condition}
                        </Badge>
                      </div>
                      <div>
                        <h4 className="font-medium text-sm text-gray-500 uppercase tracking-wide">Location</h4>
                        <p className="font-medium">{selectedItem.location}</p>
                      </div>
                      <div>
                        <h4 className="font-medium text-sm text-gray-500 uppercase tracking-wide">Posted</h4>
                        <p className="font-medium">{new Date(selectedItem.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                      <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-2">
                        ${selectedItem.price.toLocaleString()}
                      </div>
                      <Button 
                        className="w-full bg-green-600 hover:bg-green-700"
                        onClick={() => setShowContactForm(true)}
                      >
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Contact Seller
                      </Button>
                    </div>

                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <Avatar>
                            <AvatarFallback className="bg-green-100 text-green-700">
                              {generateSellerInitials(selectedItem.sellerName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h4 className="font-semibold">{selectedItem.sellerName}</h4>
                            <div className="flex items-center gap-1">
                              <Star className="h-3 w-3 text-yellow-400 fill-current" />
                              <span className="text-sm text-gray-500">4.8 (12 reviews)</span>
                            </div>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          AgroIntel member since 2023 • Commercial farmer
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Contact Form Dialog */}
        <Dialog open={showContactForm} onOpenChange={setShowContactForm}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Contact Seller</DialogTitle>
              <DialogDescription>
                Send a message to {selectedItem?.sellerName} about "{selectedItem?.title}"
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="message">Your Message</Label>
                <Textarea
                  id="message"
                  placeholder="Hi, I'm interested in your equipment. Is it still available?"
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                  rows={4}
                />
              </div>
              
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setShowContactForm(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleSendInquiry}
                  disabled={sendInquiryMutation.isPending}
                  className="flex-1"
                >
                  {sendInquiryMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <MessageCircle className="h-4 w-4 mr-2" />
                  )}
                  Send Message
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}