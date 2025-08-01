import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import { useDataSync } from "@/hooks/useDataSync";
import { useTheme } from "@/hooks/useTheme";
import { useAppUpdates } from "@/hooks/useAppUpdates";
import { useNotifications } from "@/hooks/useNotifications";
import { useLocation } from "wouter";
import { 
  Settings, User, MapPin, Briefcase, LogOut, ArrowLeft, Save, Crown, 
  Bell, Cloud, Palette, Download, Upload, RefreshCw, MessageSquare, 
  HelpCircle, Shield, Database, Sun, Moon, Monitor, Camera, Check,
  Loader2, Star, AlertTriangle, Info
} from "lucide-react";
import BottomNavigation from "@/components/bottom-navigation";
import { ProfilePictureUpload } from "@/components/profile-picture-upload";
import { formatDistanceToNow } from 'date-fns';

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
  const { notifications, unreadCount, addNotification } = useNotifications();
  
  // State for settings sections
  const [activeSection, setActiveSection] = useState('profile');
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackType, setFeedbackType] = useState('suggestion');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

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
    const savedImage = localStorage.getItem('sproutos_profile_picture');
    if (savedImage) {
      setProfileImage(savedImage);
    }

    // Load notification settings
    const notifSettings = localStorage.getItem('sproutos_notification_settings');
    if (notifSettings) {
      const settings = JSON.parse(notifSettings);
      setNotificationsEnabled(settings.enabled);
    }
  }, [currentUser]);

  const handleSaveChanges = async () => {
    setIsLoading(true);
    try {
      await updateUserPreferences(formData);
      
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

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      importData(file);
    }
  };

  const handleFeedbackSubmit = () => {
    if (!feedbackText.trim()) {
      toast({
        title: 'Feedback Required',
        description: 'Please enter your feedback before submitting.',
        variant: 'destructive',
      });
      return;
    }

    // Store feedback locally
    const feedback = {
      id: Date.now().toString(),
      type: feedbackType,
      message: feedbackText,
      timestamp: new Date(),
      userId: currentUser?.id
    };

    const existingFeedback = JSON.parse(localStorage.getItem('agrointel-feedback') || '[]');
    existingFeedback.push(feedback);
    localStorage.setItem('agrointel-feedback', JSON.stringify(existingFeedback));

    toast({
      title: 'Feedback Submitted',
      description: 'Thank you for your feedback! We\'ll review it and get back to you.',
    });

    setFeedbackText('');
  };

  const toggleNotifications = () => {
    const newState = !notificationsEnabled;
    setNotificationsEnabled(newState);
    localStorage.setItem('agrointel-notification-settings', JSON.stringify({
      enabled: newState
    }));

    if (newState) {
      addNotification({
        title: 'Notifications Enabled',
        message: 'You will now receive app notifications for important updates.',
        type: 'success',
        category: 'system'
      });
    }
  };

  const farmTypes = [
    { value: 'grain-crops', label: 'Grain Crops (Corn, Wheat, Rice)' },
    { value: 'vegetable-crops', label: 'Vegetable Crops (Tomatoes, Lettuce, Peppers)' },
    { value: 'fruit-crops', label: 'Fruit Crops (Apples, Berries, Citrus)' },
    { value: 'specialty-crops', label: 'Specialty Crops (Herbs, Spices, Flowers)' },
    { value: 'livestock', label: 'Livestock Farm' },
    { value: 'dairy', label: 'Dairy Farm' },
    { value: 'orchard', label: 'Orchard Farm' },
    { value: 'vineyard', label: 'Vineyard' },
    { value: 'aquaculture', label: 'Aquaculture/Fish Farm' },
    { value: 'greenhouse', label: 'Greenhouse Operations' },
    { value: 'ranch', label: 'Ranch/Cattle' },
    { value: 'mixed', label: 'Mixed Farming' },
    { value: 'organic', label: 'Organic Farm' },
    { value: 'permaculture', label: 'Permaculture' },
    { value: 'home-garden', label: 'Home Garden' },
    { value: 'household-plants', label: 'Household Plants' }
  ];

  const settingsSections = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'data', label: 'Data & Backup', icon: Database },
    { id: 'updates', label: 'Updates', icon: RefreshCw },
    { id: 'feedback', label: 'Feedback & Support', icon: MessageSquare },
    { id: 'privacy', label: 'Privacy & Security', icon: Shield }
  ];

  const renderSectionContent = () => {
    switch (activeSection) {
      case 'profile':
        return (
          <div className="space-y-6">
            {/* Profile Picture */}
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-4">Profile Picture</h3>
              <ProfilePictureUpload 
                currentImage={profileImage}
                onImageChange={setProfileImage}
                size="lg"
              />
            </div>

            <Separator />

            {/* Basic Information */}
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
                placeholder="your@email.com"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                placeholder="City, State"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="farmType">Farm Type</Label>
              <Select value={formData.farmType} onValueChange={(value) => setFormData(prev => ({ ...prev, farmType: value }))}>
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select your farm type" />
                </SelectTrigger>
                <SelectContent>
                  {farmTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button onClick={handleSaveChanges} disabled={isLoading} className="w-full">
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        );

      case 'appearance':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Theme Settings</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <Card className={`p-4 cursor-pointer border-2 ${theme === 'light' ? 'border-green-500 bg-green-50' : 'border-gray-200'}`} onClick={() => changeTheme('light')}>
                    <div className="flex items-center gap-3">
                      <Sun className="w-5 h-5" />
                      <div>
                        <h4 className="font-medium">Light Mode</h4>
                        <p className="text-sm text-gray-600">Clean and bright interface</p>
                      </div>
                      {theme === 'light' && <Check className="w-5 h-5 text-green-600 ml-auto" />}
                    </div>
                  </Card>

                  <Card className={`p-4 cursor-pointer border-2 ${theme === 'dark' ? 'border-green-500 bg-green-50' : 'border-gray-200'}`} onClick={() => changeTheme('dark')}>
                    <div className="flex items-center gap-3">
                      <Moon className="w-5 h-5" />
                      <div>
                        <h4 className="font-medium">Dark Mode</h4>
                        <p className="text-sm text-gray-600">Easy on the eyes for low light</p>
                      </div>
                      {theme === 'dark' && <Check className="w-5 h-5 text-green-600 ml-auto" />}
                    </div>
                  </Card>

                  <Card className={`p-4 cursor-pointer border-2 ${theme === 'system' ? 'border-green-500 bg-green-50' : 'border-gray-200'}`} onClick={() => changeTheme('system')}>
                    <div className="flex items-center gap-3">
                      <Monitor className="w-5 h-5" />
                      <div>
                        <h4 className="font-medium">System Default</h4>
                        <p className="text-sm text-gray-600">Follow your device settings</p>
                      </div>
                      {theme === 'system' && <Check className="w-5 h-5 text-green-600 ml-auto" />}
                    </div>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">App Notifications</h3>
                <p className="text-sm text-gray-600">Get notified about important updates and alerts</p>
              </div>
              <Switch checked={notificationsEnabled} onCheckedChange={toggleNotifications} />
            </div>

            {unreadCount > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-yellow-600" />
                  <span className="font-medium">You have {unreadCount} unread notifications</span>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <h4 className="font-medium">Recent Notifications</h4>
              {notifications.slice(0, 5).map((notification) => (
                <div key={notification.id} className="border rounded-lg p-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h5 className="font-medium text-sm">{notification.title}</h5>
                      <p className="text-xs text-gray-600 mt-1">{notification.message}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
                      </p>
                    </div>
                    <Badge variant={notification.read ? 'secondary' : 'default'} className="text-xs">
                      {notification.category}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'data':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Data Synchronization</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Auto Sync</h4>
                    <p className="text-sm text-gray-600">Automatically backup your data every 5 minutes</p>
                  </div>
                  <Switch checked={autoSync} onCheckedChange={toggleAutoSync} />
                </div>

                {lastSync && (
                  <div className="text-sm text-gray-600">
                    Last sync: {formatDistanceToNow(lastSync, { addSuffix: true })}
                  </div>
                )}

                <div className="flex gap-2">
                  <Button onClick={syncData} disabled={isSyncing} variant="outline">
                    {isSyncing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Syncing...
                      </>
                    ) : (
                      <>
                        <Cloud className="w-4 h-4 mr-2" />
                        Sync Now
                      </>
                    )}
                  </Button>
                  <Button onClick={exportData} variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Export Data
                  </Button>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-lg font-semibold mb-4">Backup & Restore</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="backup-file">Import Backup File</Label>
                  <input
                    id="backup-file"
                    type="file"
                    accept=".json"
                    onChange={handleFileImport}
                    className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                  />
                </div>
                <Button onClick={restoreFromBackup} variant="outline">
                  <Upload className="w-4 h-4 mr-2" />
                  Restore from Backup
                </Button>
              </div>
            </div>
          </div>
        );

      case 'updates':
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Automatic Updates</h3>
                <p className="text-sm text-gray-600">Keep AgroIntel up to date automatically</p>
              </div>
              <Switch checked={autoCheck} onCheckedChange={toggleAutoCheck} />
            </div>

            {updateAvailable && updateInfo && (
              <Card className="border-orange-200 bg-orange-50">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-medium text-orange-800">Update Available</h4>
                      <p className="text-sm text-orange-700 mt-1">
                        Version {updateInfo.version} is ready to install
                      </p>
                      <div className="mt-3 space-y-2">
                        {updateInfo.releaseNotes.map((note, index) => (
                          <div key={index} className="text-xs text-orange-600">
                            • {note}
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button size="sm" onClick={installUpdate}>
                          Install Update
                        </Button>
                        <Button size="sm" variant="outline" onClick={dismissUpdate}>
                          Later
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="flex gap-2">
              <Button onClick={checkForUpdates} disabled={isChecking} variant="outline">
                {isChecking ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Checking...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Check for Updates
                  </>
                )}
              </Button>
              <Button onClick={performMaintenance} variant="outline">
                <Settings className="w-4 h-4 mr-2" />
                Run Maintenance
              </Button>
            </div>
          </div>
        );

      case 'feedback':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Send Feedback</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="feedback-type">Feedback Type</Label>
                  <Select value={feedbackType} onValueChange={setFeedbackType}>
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="suggestion">Suggestion</SelectItem>
                      <SelectItem value="bug">Bug Report</SelectItem>
                      <SelectItem value="feature">Feature Request</SelectItem>
                      <SelectItem value="support">Support</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="feedback-message">Your Message</Label>
                  <Textarea
                    id="feedback-message"
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Tell us about your experience with AgroIntel..."
                    rows={4}
                    className="mt-1"
                  />
                </div>

                <Button onClick={handleFeedbackSubmit} className="w-full">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Submit Feedback
                </Button>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="text-lg font-semibold mb-4">Support Resources</h3>
              <div className="space-y-3">
                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-blue-600" />
                    <div>
                      <h4 className="font-medium">Help Center</h4>
                      <p className="text-sm text-gray-600">Find answers to common questions</p>
                    </div>
                  </div>
                </Card>

                <Card className="p-4">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-5 h-5 text-green-600" />
                    <div>
                      <h4 className="font-medium">Contact Support</h4>
                      <p className="text-sm text-gray-600">Get help from our support team</p>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        );

      case 'privacy':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Privacy Settings</h3>
              <div className="space-y-4">
                <Card className="p-4">
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium">Data Protection</h4>
                      <p className="text-sm text-gray-600 mt-1">
                        Your data is stored securely and never shared with third parties without your consent.
                      </p>
                    </div>
                  </div>
                </Card>

                <Card className="p-4">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium">Data Usage</h4>
                      <p className="text-sm text-gray-600 mt-1">
                        We use your agricultural data to provide personalized recommendations and improve our AI models.
                      </p>
                    </div>
                  </div>
                </Card>
              </div>
            </div>

            <div>
              <Button variant="destructive" onClick={logout} className="w-full">
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        );

      default:
        return <div>Section not found</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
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
                  {profileImage ? (
                    <img src={profileImage} alt="Profile" className="w-12 h-12 rounded-full border-2 border-white/30" />
                  ) : (
                    <div className="bg-white/20 p-3 rounded-full">
                      <User className="w-6 h-6 text-white" />
                    </div>
                  )}
                  {currentUser?.subscription?.isPremium && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full"></div>
                  )}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white drop-shadow-lg">Settings</h1>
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
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Settings Navigation */}
            <div className="lg:col-span-1">
              <Card className="sticky top-6">
                <CardContent className="p-4">
                  <div className="space-y-2">
                    {settingsSections.map((section) => {
                      const Icon = section.icon;
                      return (
                        <Button
                          key={section.id}
                          variant={activeSection === section.id ? 'default' : 'ghost'}
                          className="w-full justify-start"
                          onClick={() => setActiveSection(section.id)}
                        >
                          <Icon className="w-4 h-4 mr-3" />
                          {section.label}
                        </Button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Settings Content */}
            <div className="lg:col-span-3">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    {React.createElement(settingsSections.find(s => s.id === activeSection)?.icon || Settings, {
                      className: "w-5 h-5 text-green-600"
                    })}
                    {settingsSections.find(s => s.id === activeSection)?.label}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  {renderSectionContent()}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <BottomNavigation />
    </div>
  );
}