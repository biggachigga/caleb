import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  User, MapPin, Calendar, Star, MessageCircle, Tractor, 
  Package, DollarSign, Eye, Edit, Save, X, Camera
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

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

interface MarketplaceItem {
  id: string;
  title: string;
  price: number;
  condition: string;
  category: string;
  views: number;
  createdAt: string;
  imageUrls?: string[];
}

export default function UserProfile() {
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState<UserProfile>({
    id: 'demo-user',
    username: 'John Smith',
    email: 'john@farm.com',
    farmType: 'Commercial Farm',
    location: 'Cedar Falls, IA',
    rating: 4.8,
    reviewCount: 12,
    joinedDate: '2023-03-15',
    bio: 'Third-generation farmer specializing in corn and soybeans. Always looking for quality equipment to improve efficiency on our 500-acre operation.',
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get user from localStorage
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

  // Fetch user's marketplace listings
  const { data: userListings = [], isLoading } = useQuery<MarketplaceItem[]>({
    queryKey: ['/api/marketplace/my-items', currentUser.id || 'demo-user'],
    retry: false,
  });

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (updatedProfile: Partial<UserProfile>) => {
      return apiRequest("PUT", `/api/users/${profileData.id}`, updatedProfile);
    },
    onSuccess: () => {
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
      });
      setIsEditing(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleSaveProfile = () => {
    updateProfileMutation.mutate(profileData);
  };

  const generateInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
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

  const totalEarnings = userListings.reduce((sum, item) => sum + item.price, 0);
  const totalViews = userListings.reduce((sum, item) => sum + (item.views || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-green-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">My Profile</h1>
            <p className="text-gray-600 dark:text-gray-300">Manage your AgroIntel marketplace profile</p>
          </div>
          <div className="flex gap-3">
            <Link href="/marketplace">
              <Button variant="outline" size="sm">
                Back to Marketplace
              </Button>
            </Link>
            <Link href="/marketplace/post">
              <Button size="sm" className="bg-green-600 hover:bg-green-700">
                Post New Item
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="md:col-span-1">
            <Card className="shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="text-center mb-6">
                  <div className="relative inline-block">
                    <Avatar className="w-24 h-24 mx-auto">
                      <AvatarImage src={profileData.profileImage} />
                      <AvatarFallback className="bg-green-100 text-green-700 text-2xl">
                        {generateInitials(profileData.username)}
                      </AvatarFallback>
                    </Avatar>
                    {isEditing && (
                      <Button
                        size="sm"
                        className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0"
                      >
                        <Camera className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  
                  {isEditing ? (
                    <div className="space-y-3 mt-4">
                      <Input
                        value={profileData.username}
                        onChange={(e) => setProfileData(prev => ({ ...prev, username: e.target.value }))}
                        className="text-center font-semibold"
                      />
                      <Input
                        value={profileData.location}
                        onChange={(e) => setProfileData(prev => ({ ...prev, location: e.target.value }))}
                        className="text-center text-sm"
                      />
                    </div>
                  ) : (
                    <>
                      <h2 className="text-xl font-semibold text-gray-900 dark:text-white mt-4">
                        {profileData.username}
                      </h2>
                      <div className="flex items-center justify-center gap-1 text-gray-600 dark:text-gray-300 text-sm">
                        <MapPin className="h-4 w-4" />
                        {profileData.location}
                      </div>
                    </>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Rating</span>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="font-medium">{profileData.rating}</span>
                      <span className="text-sm text-gray-500">({profileData.reviewCount} reviews)</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Farm Type</span>
                    <Badge variant="outline">{profileData.farmType}</Badge>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Member Since</span>
                    <span className="text-sm font-medium">
                      {new Date(profileData.joinedDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <Separator className="my-4" />

                <div>
                  <Label htmlFor="bio" className="text-sm font-medium">Bio</Label>
                  {isEditing ? (
                    <Textarea
                      id="bio"
                      value={profileData.bio || ''}
                      onChange={(e) => setProfileData(prev => ({ ...prev, bio: e.target.value }))}
                      placeholder="Tell other farmers about yourself..."
                      rows={4}
                      className="mt-2"
                    />
                  ) : (
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2">
                      {profileData.bio || 'No bio added yet.'}
                    </p>
                  )}
                </div>

                <div className="mt-6">
                  {isEditing ? (
                    <div className="flex gap-2">
                      <Button 
                        onClick={handleSaveProfile}
                        disabled={updateProfileMutation.isPending}
                        className="flex-1"
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Save
                      </Button>
                      <Button variant="outline" onClick={() => setIsEditing(false)}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <Button onClick={() => setIsEditing(true)} className="w-full">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Profile
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="md:col-span-2">
            <Tabs defaultValue="listings" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="listings">My Listings</TabsTrigger>
                <TabsTrigger value="stats">Statistics</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>

              <TabsContent value="listings" className="space-y-4">
                {userListings.length === 0 ? (
                  <Card className="shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                    <CardContent className="p-12 text-center">
                      <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300 mb-2">
                        No Listings Yet
                      </h3>
                      <p className="text-gray-500 dark:text-gray-400 mb-4">
                        Start by posting your first piece of equipment to the marketplace.
                      </p>
                      <Link href="/marketplace/post">
                        <Button className="bg-green-600 hover:bg-green-700">
                          Post Your First Item
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {userListings.map((item) => (
                      <Card key={item.id} className="shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                        <CardContent className="p-4">
                          <div className="flex gap-4">
                            {item.imageUrls && item.imageUrls.length > 0 ? (
                              <img 
                                src={item.imageUrls[0]} 
                                alt={item.title}
                                className="w-24 h-24 object-cover rounded-lg"
                              />
                            ) : (
                              <div className="w-24 h-24 bg-gradient-to-br from-green-100 to-blue-100 dark:from-gray-700 dark:to-gray-600 rounded-lg flex items-center justify-center">
                                <Tractor className="h-8 w-8 text-green-600 dark:text-green-400" />
                              </div>
                            )}
                            
                            <div className="flex-1">
                              <div className="flex justify-between items-start mb-2">
                                <h3 className="font-semibold text-lg text-gray-900 dark:text-white">
                                  {item.title}
                                </h3>
                                <div className="text-right">
                                  <p className="text-xl font-bold text-green-600 dark:text-green-400">
                                    ${item.price.toLocaleString()}
                                  </p>
                                </div>
                              </div>
                              
                              <div className="flex items-center gap-2 mb-2">
                                <Badge className={getConditionColor(item.condition)}>
                                  {item.condition}
                                </Badge>
                                <Badge variant="outline">
                                  {item.category}
                                </Badge>
                              </div>
                              
                              <div className="flex items-center justify-between text-sm text-gray-500">
                                <div className="flex items-center gap-4">
                                  <div className="flex items-center gap-1">
                                    <Eye className="h-4 w-4" />
                                    {item.views || 0} views
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Calendar className="h-4 w-4" />
                                    {new Date(item.createdAt).toLocaleDateString()}
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <Button size="sm" variant="outline">
                                    Edit
                                  </Button>
                                  <Button size="sm" variant="outline">
                                    View
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="stats" className="space-y-4">
                <div className="grid md:grid-cols-3 gap-4">
                  <Card className="shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                    <CardContent className="p-6 text-center">
                      <Package className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {userListings.length}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300">Active Listings</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                    <CardContent className="p-6 text-center">
                      <Eye className="h-8 w-8 text-green-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {totalViews.toLocaleString()}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300">Total Views</p>
                    </CardContent>
                  </Card>
                  
                  <Card className="shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                    <CardContent className="p-6 text-center">
                      <DollarSign className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        ${totalEarnings.toLocaleString()}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300">Total Value Listed</p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="reviews" className="space-y-4">
                <Card className="shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                  <CardContent className="p-8 text-center">
                    <MessageCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300 mb-2">
                      No Reviews Yet
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400">
                      Complete your first sale to start receiving reviews from buyers.
                    </p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}