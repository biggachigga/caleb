import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tractor, Home, Sprout, DollarSign, CloudRain, AlertTriangle, Plus, TrendingUp, Settings, LogOut, User, Crown } from "lucide-react";
import BottomNavigation from "@/components/bottom-navigation";
import CropAdvisoryForm from "@/components/crop-advisor-form";
import FarmTypeSelection from "@/components/farm-type-selection";
import { useLocation } from "wouter";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import { useNotifications } from "@/hooks/useNotifications";
import { useDataSync } from "@/hooks/useDataSync";
import { useAppUpdates } from "@/hooks/useAppUpdates";
import { useSeamlessUpdates } from "@/hooks/useSeamlessUpdates";
import { useMicroInteractions } from "@/hooks/useMicroInteractions";
import { usePermissions } from "@/hooks/usePermissions";

export default function HomePage() {
  const [farmType, setFarmType] = useState<'grain-crop' | 'vegetable-crop' | 'fruit-crop' | 'specialty-crop' | 'livestock' | 'dairy' | 'orchard' | 'vineyard' | 'aquaculture' | 'greenhouse' | 'mixed' | 'organic' | 'permaculture' | 'ranch' | 'home' | 'household'>('grain-crop');
  const [showFarmTypeSelection, setShowFarmTypeSelection] = useState(false);
  const [, setLocation] = useLocation();
  
  // Core hooks
  const { currentUser, trackActivity, getPersonalizedRecommendations, logout } = useUserPreferences();
  const { unreadCount } = useNotifications();
  const { isSyncing, lastSync, syncData } = useDataSync();
  const { updateAvailable, installUpdate } = useAppUpdates();
  const { updateAvailable: seamlessUpdateAvailable, installUpdate: installSeamlessUpdate } = useSeamlessUpdates();
  const { buttonClickAnimation, refreshAnimation, cardHoverAnimation } = useMicroInteractions();
  const { requestNotificationPermission, PermissionModal } = usePermissions();

  useEffect(() => {
    const savedType = localStorage.getItem('sproutos_farm_type') as 'grain-crop' | 'vegetable-crop' | 'fruit-crop' | 'specialty-crop' | 'livestock' | 'dairy' | 'orchard' | 'vineyard' | 'aquaculture' | 'greenhouse' | 'mixed' | 'organic' | 'permaculture' | 'ranch' | 'home' | 'household' | null;
    if (savedType) {
      setFarmType(savedType);
    }
    
    // Track home page visit and request notifications permission
    if (currentUser) {
      trackActivity('visit_home_page', { farmType: savedType || farmType });
      
      // Request notification permission on first visit
      const hasRequestedNotifications = localStorage.getItem('sproutos-notifications-requested');
      if (!hasRequestedNotifications) {
        setTimeout(() => {
          requestNotificationPermission('Weather alerts and farming reminders');
          localStorage.setItem('sproutos-notifications-requested', 'true');
        }, 3000); // Wait 3 seconds before asking
      }
    }
  }, [currentUser, farmType, trackActivity, requestNotificationPermission]);

  const isCommercial = farmType !== 'home' && farmType !== 'household';
  
  const getFarmTitle = () => {
    switch (farmType) {
      case 'grain-crop': return 'Grain Crop Farm Dashboard';
      case 'vegetable-crop': return 'Vegetable Farm Dashboard';
      case 'fruit-crop': return 'Fruit Farm Dashboard';
      case 'specialty-crop': return 'Specialty Crop Dashboard';
      case 'livestock': return 'Livestock Farm Dashboard';
      case 'dairy': return 'Dairy Farm Dashboard';
      case 'orchard': return 'Orchard Management';
      case 'vineyard': return 'Vineyard Management';
      case 'aquaculture': return 'Aquaculture Dashboard';
      case 'greenhouse': return 'Greenhouse Management';
      case 'ranch': return 'Ranch Management';
      case 'mixed': return 'Mixed Farm Dashboard';
      case 'organic': return 'Organic Farm Dashboard';
      case 'permaculture': return 'Permaculture Dashboard';
      case 'home': return 'Garden Management Hub';
      case 'household': return 'Household Plants Hub';
      default: return 'Farm Dashboard';
    }
  };

  const handleFarmTypeChange = (newType: typeof farmType) => {
    setFarmType(newType);
    setShowFarmTypeSelection(false);
    // Force a page refresh to update all components
    window.location.reload();
  };

  if (showFarmTypeSelection) {
    return <FarmTypeSelection onSelect={handleFarmTypeChange} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50">
      {/* Header */}
      <header className="premium-gradient text-white shadow-xl sticky top-0 z-50 premium-shadow">
        <div className="container mx-auto px-4 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="bg-gradient-to-br from-white/40 to-white/20 p-4 rounded-2xl glass-card floating-element shadow-2xl border-2 border-white/30 backdrop-blur-md">
                  <div className="relative">
                    <Sprout className="w-12 h-12 text-green-300 icon-glow filter brightness-125 contrast-150 drop-shadow-2xl" />
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                      <div className="w-3 h-3 bg-yellow-300 rounded-full animate-pulse"></div>
                    </div>
                  </div>
                </div>
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse opacity-30"></div>
              </div>
              <div>
                <h1 className="text-3xl font-bold tracking-wide text-white drop-shadow-lg">
                  <span className="bg-gradient-to-r from-white to-green-100 bg-clip-text text-transparent">
                    Sprout
                  </span>
                  <span className="text-yellow-300">OS</span>
                </h1>
                <p className="text-green-100 text-sm font-medium">Smart Growing Operating System</p>
                {currentUser?.subscription?.isPremium && (
                  <div className="flex items-center gap-2 mt-1">
                    <Crown className="w-4 h-4 text-yellow-300 animate-pulse" />
                    <span className="text-xs text-yellow-300 font-semibold">Premium Member</span>
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {/* Combined Farm Type and Change Button */}
              <Button 
                onClick={() => setShowFarmTypeSelection(true)}
                className="bg-amber-500/90 hover:bg-amber-600/90 text-white px-4 py-2 text-sm flex items-center shadow-lg smooth-button"
              >
                {isCommercial ? <Tractor className="w-4 h-4 mr-2" /> : <Home className="w-4 h-4 mr-2" />}
                <span className="font-medium mr-2">
                  {farmType === 'grain-crop' && 'Grain Crops'}
                  {farmType === 'vegetable-crop' && 'Vegetables'}
                  {farmType === 'fruit-crop' && 'Fruit Crops'}
                  {farmType === 'specialty-crop' && 'Specialty Crops'}
                  {farmType === 'livestock' && 'Livestock Farm'}
                  {farmType === 'dairy' && 'Dairy Farm'}
                  {farmType === 'orchard' && 'Orchard'}
                  {farmType === 'vineyard' && 'Vineyard'}
                  {farmType === 'aquaculture' && 'Aquaculture'}
                  {farmType === 'greenhouse' && 'Greenhouse'}
                  {farmType === 'ranch' && 'Ranch'}
                  {farmType === 'mixed' && 'Mixed Farm'}
                  {farmType === 'organic' && 'Organic Farm'}
                  {farmType === 'permaculture' && 'Permaculture'}
                  {farmType === 'home' && 'Home Garden'}
                  {farmType === 'household' && 'House Plants'}
                </span>
                <Settings className="w-4 h-4" />
              </Button>
              
              {/* Combined User Profile Button */}
              {currentUser && (
                <Button 
                  onClick={() => setLocation('/settings')}
                  className="bg-white/20 hover:bg-white/30 text-white border border-white/30 px-3 py-2 text-sm flex items-center gap-2 smooth-button"
                >
                  <User className="w-4 h-4" />
                  <span className="font-medium">{currentUser.firstName} {currentUser.lastName}</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 pb-24">
        {/* Dashboard Overview */}
        <section className="mb-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-green-800 mb-1">
              {getFarmTitle()}
            </h2>
            <p className="text-gray-600">
              Your intelligent {isCommercial ? 'farming' : 'gardening'} companion
            </p>
          </div>
          
          {/* Weather with AI Insights */}
          <Card 
            className="mb-6 overflow-hidden border-2 border-blue-200 shadow-lg interactive-card cursor-pointer"
            onClick={() => {
              trackActivity('view_weather', { farmType });
              setLocation('/weather-analysis');
            }}
          >
            <CardHeader className="bg-gradient-to-r from-blue-600 to-sky-600 text-white">
              <CardTitle className="flex items-center gap-2">
                <CloudRain className="w-6 h-6 floating-element" />
                Weather & AI Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5">
              <div className="mb-3">
                <p className="text-gray-700 font-medium mb-2">
                  🌤️ Current: Partly cloudy, 72°F, light winds from SW
                </p>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="transform hover:scale-105 transition-transform">Today: High 78°F, Low 65°F</span>
                  <span>•</span>
                  <span className="transform hover:scale-105 transition-transform">Humidity: 65%</span>
                  <span>•</span>
                  <span className="transform hover:scale-105 transition-transform">Chance of rain: 20%</span>
                </div>
              </div>
              <div className="bg-blue-50 p-3 rounded-md border-l-4 border-blue-400 transform hover:scale-[1.01] transition-transform">
                <p className="text-sm text-blue-800 font-medium">
                  <span className="font-semibold">🤖 AI Insight:</span> Perfect conditions for planting today. 
                  Soil moisture optimal after yesterday's rain. Next 7 days show stable weather - ideal for outdoor work.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <Card className="border-2 border-green-200 shadow-lg interactive-card">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-green-100 p-4 rounded-xl mr-4 floating-element">
                    <Sprout className="w-7 h-7 text-green-700" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 font-medium">
                      {isCommercial ? 'Active Crops' : 'Plants Growing'}
                    </p>
                    <p className="text-3xl font-bold text-green-800 loading-pulse">--</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card 
              className="border-2 border-amber-200 shadow-lg interactive-card cursor-pointer"
              onClick={() => {
                trackActivity('view_expenses', { farmType });
                setLocation('/expense-tracker');
              }}
            >
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-amber-100 p-4 rounded-xl mr-4 floating-element">
                    <DollarSign className="w-7 h-7 text-amber-700" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Monthly Budget</p>
                    <p className="text-3xl font-bold text-amber-800">$0</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Personalized Recommendations */}
          {currentUser && getPersonalizedRecommendations().length > 0 && (
            <Card className="mb-6 border-2 border-purple-200 shadow-lg">
              <CardHeader className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-6 h-6" />
                  Personalized for You
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <div className="space-y-3">
                  {getPersonalizedRecommendations().map((rec, index) => (
                    <div key={index} className="bg-purple-50 p-3 rounded-lg border border-purple-200">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-medium text-purple-800 mb-1">{rec.title}</h4>
                          <p className="text-sm text-purple-600">{rec.description}</p>
                        </div>
                        <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                          {rec.type === 'feature' ? 'Feature' : 'Topic'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </section>

        {/* Main Features */}
        <section className="space-y-4">
          {/* AI Crop Advisor - Form and Chat */}
          <CropAdvisoryForm userMode={isCommercial ? 'commercial' : 'home'} />
          


          {/* Quick Action Cards */}
          <div className="grid grid-cols-1 gap-4">
            <Card 
              className="cursor-pointer interactive-card border-2 border-green-300 hover:border-green-400"
              onClick={() => {
                trackActivity('use_crop_advisor', { farmType });
                setLocation('/crop-advisor');
              }}
            >
              <CardHeader className="bg-gradient-to-r from-green-600 to-green-700 text-white">
                <CardTitle className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-lg floating-element">
                    <Sprout className="w-5 h-5" />
                  </div>
                  Chat with AI Expert
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <p className="text-gray-700 mb-4 font-medium">
                  💬 Have detailed conversations about your crops and growing challenges
                </p>
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3 smooth-button">
                  Start Conversation
                </Button>
              </CardContent>
            </Card>
            <Card 
              className="cursor-pointer interactive-card border-2 border-red-300 hover:border-red-400"
              onClick={() => {
                trackActivity('use_pest_detection', { farmType });
                setLocation('/pest-detection');
              }}
            >
              <CardHeader className="bg-gradient-to-r from-red-600 to-red-700 text-white">
                <CardTitle className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-lg floating-element">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  Plant Health Scanner
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <p className="text-gray-700 mb-4 font-medium">
                  📸 AI-powered detection of pests, diseases, and plant problems
                </p>
                <Button className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-3 smooth-button">
                  Scan Plant
                </Button>
              </CardContent>
            </Card>

            <Card 
              className="cursor-pointer interactive-card border-2 border-amber-300 hover:border-amber-400"
              onClick={() => {
                trackActivity('use_expense_tracker', { farmType, category: 'budget' });
                setLocation('/expenses');
              }}
            >
              <CardHeader className="bg-gradient-to-r from-amber-600 to-amber-700 text-white">
                <CardTitle className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-lg floating-element">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  Budget Tracker
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <p className="text-gray-700 mb-4 font-medium">
                  💰 Track expenses and get smart financial insights
                </p>
                <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-3 smooth-button">
                  Manage Budget
                </Button>
              </CardContent>
            </Card>

            <Card 
              className="cursor-pointer interactive-card border-2 border-blue-300 hover:border-blue-400"
              onClick={() => {
                trackActivity('use_financial_advisor', { farmType, category: 'finance' });
                setLocation('/financial-advisor');
              }}
            >
              <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                <CardTitle className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-lg floating-element">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  Financial Advisor
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <p className="text-gray-700 mb-4 font-medium">
                  📈 Personalized financial planning and investment strategies
                </p>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 smooth-button">
                  Plan Finances
                </Button>
              </CardContent>
            </Card>



            <Card 
              className="cursor-pointer interactive-card border-2 border-emerald-300 hover:border-emerald-400"
              onClick={() => {
                trackActivity('use_marketplace', { farmType, category: 'equipment' });
                setLocation('/marketplace');
              }}
            >
              <CardHeader className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white">
                <CardTitle className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-lg floating-element relative">
                    <Tractor className="w-5 h-5" />
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full flex items-center justify-center">
                      <div className="w-1 h-1 bg-yellow-300 rounded-full"></div>
                    </div>
                  </div>
                  Equipment Marketplace
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <p className="text-gray-700 mb-4 font-medium">
                  🚜 Buy, sell & trade farming equipment with other farmers
                </p>
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 smooth-button">
                  Browse Equipment
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      {/* Floating Action Button */}
      <Button
        className="fixed bottom-20 right-4 w-14 h-14 rounded-full bg-primary hover:bg-secondary shadow-lg z-30 smooth-button floating-element"
        onClick={() => setLocation('/pest-detection')}
      >
        <Plus className="w-6 h-6" />
      </Button>

      <BottomNavigation />
      <PermissionModal />
    </div>
  );
}
