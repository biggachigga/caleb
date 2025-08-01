import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import { useDataSync } from "@/hooks/useDataSync";
import { useTheme } from "@/hooks/useTheme";
import { useAppUpdates } from "@/hooks/useAppUpdates";
import { useNotifications } from "@/hooks/useNotifications";
import { useLocation } from "wouter";
import { Settings, User, MapPin, Briefcase, LogOut, ArrowLeft, Save, Crown, Bell, Cloud, Palette, Download, Upload, RefreshCw, MessageSquare, HelpCircle, Shield, Database, Sun, Moon, Monitor, Camera } from "lucide-react";
import BottomNavigation from "@/components/bottom-navigation";
import { ProfilePictureUpload } from "@/components/profile-picture-upload";

export default function SettingsPage() {
  const { currentUser, updateUserPreferences, logout } = useUserPreferences();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  // New hooks for advanced features
  const { theme, changeTheme, isDark } = useTheme();
  const { 
    isSyncing, 
    lastSync, 
    autoSync, 
    syncData, 
    restoreFromBackup, 
    exportData, 
    importData, 
    toggleAutoSync 
  } = useDataSync();
  const { 
    updateAvailable, 
    updateInfo, 
    isChecking, 
    autoCheck, 
    checkForUpdates, 
    installUpdate, 
    dismissUpdate, 
    toggleAutoCheck,
    performMaintenance 
  } = useAppUpdates();
  const { notifications, unreadCount } = useNotifications();
  
  // State for settings sections
  const [activeSection, setActiveSection] = useState('profile');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackType, setFeedbackType] = useState('suggestion');

  const [formData, setFormData] = useState(() => ({
    firstName: currentUser?.firstName || '',
    lastName: currentUser?.lastName || '',
    email: currentUser?.email || '',
    location: currentUser?.location || '',
    farmType: currentUser?.preferences?.farmType || '',
    experience: currentUser?.preferences?.experience || '',
    interests: currentUser?.preferences?.interests || []
  }));

  // Update form data when currentUser changes
  useEffect(() => {
    if (currentUser) {
      setFormData({
        firstName: currentUser.firstName || '',
        lastName: currentUser.lastName || '',
        email: currentUser.email || '',
        location: currentUser.location || '',
        farmType: currentUser.preferences?.farmType || '',
        experience: currentUser.preferences?.experience || '',
        interests: currentUser.preferences?.interests || []
      });
    }
    
    // Load profile picture
    const savedImage = localStorage.getItem('agrointel-profile-picture');
    if (savedImage) {
      setProfileImage(savedImage);
    }
  }, [currentUser]);

  const handleSaveChanges = async () => {
    setIsLoading(true);
    try {
      console.log('🔧 Settings save started');
      console.log('Current user:', currentUser?.id, currentUser?.firstName);
      console.log('Form data to save:', formData);
      
      // Update via localStorage (our current storage system)
      await updateUserPreferences(formData);
      console.log('✅ localStorage update completed');
      
      // Also make API call for consistency (in production this would be the primary storage)
      if (currentUser?.id) {
        try {
          const response = await fetch('/api/user/profile', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              userId: currentUser.id,
              ...formData
            })
          });
          
          if (!response.ok) {
            console.warn('API profile update failed, but localStorage updated successfully');
          } else {
            console.log('✅ API update completed');
          }
        } catch (apiError) {
          console.warn('API call failed, but localStorage updated:', apiError);
        }
      }
      
      toast({
        title: "Settings Updated",
        description: "Your profile information has been saved successfully.",
      });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: "Unable to save changes. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = () => {
    toast({
      title: "Signed Out",
      description: "You have been successfully signed out.",
    });
    setTimeout(() => {
      logout();
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => setLocation('/')}
                className="bg-white/20 hover:bg-white/30 text-white border border-white/30"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <div className="bg-white/20 p-3 rounded-full">
                    <User className="w-8 h-8 text-white" />
                  </div>
                  {currentUser?.subscription?.isPremium && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full"></div>
                  )}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white drop-shadow-lg">User Profile</h1>
                  <p className="text-green-100 text-sm font-medium">Manage your account and preferences</p>
                  {currentUser?.subscription?.isPremium && (
                    <div className="flex items-center gap-2 mt-1">
                      <Crown className="w-4 h-4 text-yellow-300" />
                      <span className="text-xs text-yellow-300 font-semibold">Premium Member</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 pb-24">
        <div className="max-w-2xl mx-auto space-y-6">
          
          {/* Profile Information */}
          <Card className="border-2 border-green-200 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-green-600 to-green-700 text-white">
              <CardTitle className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-lg">
                  <User className="w-5 h-5" />
                </div>
                Profile Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                    placeholder="Your first name"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                    placeholder="Your last name"
                    className="mt-1"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="your.email@example.com"
                  className="mt-1"
                />
              </div>
              
              <div>
                <Label htmlFor="location" className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Location (City, State/Province)
                </Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="e.g., Toronto, ON or Austin, TX"
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Farm Information */}
          <Card className="border-2 border-amber-200 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-amber-600 to-amber-700 text-white">
              <CardTitle className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-lg">
                  <Briefcase className="w-5 h-5" />
                </div>
                Farm Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <Label htmlFor="farmType">Farm Type</Label>
                <Select value={formData.farmType} onValueChange={(value) => setFormData(prev => ({ ...prev, farmType: value }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select your farm type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="grain-crop">Grain Crops</SelectItem>
                    <SelectItem value="vegetable-crop">Vegetable Crops</SelectItem>
                    <SelectItem value="fruit-crop">Fruit Crops</SelectItem>
                    <SelectItem value="specialty-crop">Specialty Crops</SelectItem>
                    <SelectItem value="livestock">Livestock Farm</SelectItem>
                    <SelectItem value="dairy">Dairy Farm</SelectItem>
                    <SelectItem value="orchard">Orchard</SelectItem>
                    <SelectItem value="vineyard">Vineyard</SelectItem>
                    <SelectItem value="aquaculture">Aquaculture</SelectItem>
                    <SelectItem value="greenhouse">Greenhouse</SelectItem>
                    <SelectItem value="ranch">Ranch</SelectItem>
                    <SelectItem value="mixed">Mixed Farm</SelectItem>
                    <SelectItem value="organic">Organic Farm</SelectItem>
                    <SelectItem value="permaculture">Permaculture</SelectItem>
                    <SelectItem value="home">Home Garden</SelectItem>
                    <SelectItem value="household">House Plants</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="experience">Experience Level</Label>
                <Select value={formData.experience} onValueChange={(value) => setFormData(prev => ({ ...prev, experience: value }))}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select your experience level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner (0-2 years)</SelectItem>
                    <SelectItem value="intermediate">Intermediate (3-10 years)</SelectItem>
                    <SelectItem value="advanced">Advanced (10+ years)</SelectItem>
                    <SelectItem value="expert">Expert/Professional</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-4">
            <Button 
              onClick={handleSaveChanges}
              disabled={isLoading}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 text-lg font-medium"
            >
              <Save className="w-5 h-5 mr-2" />
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
            
            <Button 
              onClick={handleSignOut}
              variant="destructive"
              className="w-full py-3 text-lg font-medium"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Sign Out
            </Button>
          </div>
          
          <div className="text-center text-sm text-gray-500 mt-8">
            <p>Need help? Contact our support team</p>
            <p className="mt-1">Version 1.0 • AgroIntel</p>
          </div>
        </div>
      </main>

      <BottomNavigation />
    </div>
  );
}