import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Plus, Search, Filter, MapPin, Calendar, DollarSign, Loader2, Tractor } from "lucide-react";
import BottomNavigation from "@/components/bottom-navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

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
  images?: string[];
  createdAt: string;
}

export default function Marketplace() {
  const [userMode, setUserMode] = useState<'commercial' | 'home'>('commercial');
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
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
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    const savedMode = localStorage.getItem('agroai_mode') as 'commercial' | 'home' | null;
    if (savedMode) {
      setUserMode(savedMode);
    }
  }, []);

  // Fetch marketplace items
  const { data: items = [] } = useQuery<MarketplaceItem[]>({
    queryKey: ['/api/marketplace'],
  });

  // Add item mutation
  const addItemMutation = useMutation({
    mutationFn: async (itemData: any) => {
      const response = await apiRequest("POST", "/api/marketplace", itemData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace'] });
      setFormData({ 
        title: "", description: "", category: "", condition: "", 
        price: "", type: "sell", location: "", customCategory: "" 
      });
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
    const matchesCategory = !categoryFilter || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-600 to-emerald-700 text-white shadow-lg sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" />
                Equipment Marketplace
              </h1>
              <p className="text-sm opacity-90">Buy, sell & trade farming equipment</p>
            </div>
            <Button
              onClick={() => setShowForm(!showForm)}
              className="bg-white text-green-600 hover:bg-gray-100"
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
              <SelectItem value="">All Categories</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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

        {/* Marketplace Items */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <Tractor className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">No equipment found</h3>
              <p className="text-gray-500 mb-4">
                {searchTerm || categoryFilter ? 'Try adjusting your search criteria' : 'Be the first to list equipment!'}
              </p>
              {!showForm && (
                <Button onClick={() => setShowForm(true)} className="bg-green-600 hover:bg-green-700">
                  <Plus className="w-4 h-4 mr-2" />
                  List First Item
                </Button>
              )}
            </div>
          ) : (
            filteredItems.map((item) => (
              <Card key={item.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-semibold text-lg line-clamp-2">{item.title}</h3>
                    <Badge variant={item.type === 'sell' ? 'default' : 'secondary'}>
                      {item.type === 'sell' ? 'For Sale' : 'For Trade'}
                    </Badge>
                  </div>
                  
                  {item.price > 0 && (
                    <div className="flex items-center text-2xl font-bold text-green-600 mb-2">
                      <DollarSign className="w-5 h-5" />
                      {item.price.toFixed(2)}
                    </div>
                  )}
                  
                  <div className="space-y-2 mb-4">
                    <div className="text-sm text-gray-600 capitalize">
                      <strong>Condition:</strong> {item.condition.replace('-', ' ')}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mr-1" />
                      {item.location}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date(item.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  
                  {item.description && (
                    <p className="text-sm text-gray-700 mb-4 line-clamp-3">
                      {item.description}
                    </p>
                  )}
                  
                  <Button className="w-full" variant="outline">
                    Contact Seller
                  </Button>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>

      <BottomNavigation />
    </div>
  );
}