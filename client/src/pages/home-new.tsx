import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { 
  MessageCircle, Bug, DollarSign, CloudRain, 
  TrendingUp, ShoppingCart, User, Settings,
  Home, Tractor, Sprout, AlertTriangle,
  Lightbulb, Crown, Zap, Star, Bell, MapPin, Building2
} from "lucide-react";
import BottomNavigation from "@/components/bottom-navigation";
import { NotificationsPanel } from "@/components/notifications-panel";

import { useUserPreferences } from "@/hooks/useUserPreferences";
import { useNotifications } from "@/hooks/useNotifications";
import FarmTypeSelection from "@/components/farm-type-selection";

export default function HomePage() {
  const [, setLocation] = useLocation();
  const [showFarmTypeSelection, setShowFarmTypeSelection] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const { 
    currentUser,
    isPremiumUser
  } = useUserPreferences();
  
  const { unreadCount, generateCropReminder, generateWeatherAlert } = useNotifications();
  
  // Get farm type from localStorage 
  const farmType = localStorage.getItem('sproutos_farm_type') || 'home';

  const isCommercial = farmType && !['home', 'household'].includes(farmType);

  // Check if user needs to select farm type on first visit
  useEffect(() => {
    console.log('Home-new useEffect running');
    console.log('Current farmType:', farmType);
    console.log('Current showFarmTypeSelection:', showFarmTypeSelection);
    
    const storedFarmType = localStorage.getItem('sproutos_farm_type');
    const hasSelectedFarmType = localStorage.getItem('sproutos_farm_type_selected');
    
    console.log('storedFarmType:', storedFarmType);
    console.log('hasSelectedFarmType:', hasSelectedFarmType);
    
    // Show farm type selection if no farm type has been set or if it's the default 'home' and user hasn't explicitly selected it
    if (!storedFarmType || (storedFarmType === 'home' && !hasSelectedFarmType)) {
      console.log('Setting showFarmTypeSelection to true');
      setShowFarmTypeSelection(true);
    } else {
      console.log('Not showing farm type selection');
      setShowFarmTypeSelection(false);
    }
  }, []);

  const getFarmTitle = () => {
    if (farmType === 'grain-crop') return 'Grain Crops Dashboard';
    if (farmType === 'vegetable-crop') return 'Vegetable Farm Dashboard';
    if (farmType === 'fruit-crop') return 'Fruit Farm Dashboard';
    if (farmType === 'specialty-crop') return 'Specialty Crops Dashboard';
    if (farmType === 'livestock') return 'Livestock Farm Dashboard';
    if (farmType === 'dairy') return 'Dairy Farm Dashboard';
    if (farmType === 'orchard') return 'Orchard Management';
    if (farmType === 'vineyard') return 'Vineyard Dashboard';
    if (farmType === 'aquaculture') return 'Aquaculture Management';
    if (farmType === 'greenhouse') return 'Greenhouse Operations';
    if (farmType === 'ranch') return 'Ranch Management';
    if (farmType === 'mixed') return 'Mixed Farm Dashboard';
    if (farmType === 'organic') return 'Organic Farm Dashboard';
    if (farmType === 'permaculture') return 'Permaculture Garden';
    if (farmType === 'home') return 'Home Garden Dashboard';
    if (farmType === 'household') return 'House Plants Care';
    return 'SproutOS Dashboard';
  };

  if (showFarmTypeSelection) {
    return <FarmTypeSelection onSelect={(type) => {
      console.log('Farm type selected in home-new:', type);
      setShowFarmTypeSelection(false);
    }} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-xl">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            {/* SproutOS Logo with Sun */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Sprout className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-xs">☀️</span>
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold">SproutOS</h1>
                <p className="text-green-100 text-sm">Smart Growing Operating System</p>
              </div>
            </div>
            
            {/* User Controls */}
            <div className="flex items-center gap-3">
              {/* Notification Bell */}
              <Button
                variant="ghost"
                size="sm"
                className="relative bg-white/10 hover:bg-white/20 text-white border border-white/20"
                onClick={() => setShowNotifications(true)}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-2 -right-2 w-5 h-5 p-0 flex items-center justify-center text-xs"
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Badge>
                )}
              </Button>
              <Button 
                onClick={() => setShowFarmTypeSelection(true)}
                className="bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 px-4 py-2 flex items-center gap-2"
              >
                {isCommercial ? <Tractor className="w-4 h-4" /> : <Home className="w-4 h-4" />}
                <span className="font-medium">
                  {farmType === 'grain-crop' && 'Grain Crops'}
                  {farmType === 'vegetable-crop' && 'Vegetables'}
                  {farmType === 'fruit-crop' && 'Fruit Crops'}
                  {farmType === 'specialty-crop' && 'Specialty Crops'}
                  {farmType === 'livestock' && 'Livestock'}
                  {farmType === 'dairy' && 'Dairy'}
                  {farmType === 'orchard' && 'Orchard'}
                  {farmType === 'vineyard' && 'Vineyard'}
                  {farmType === 'aquaculture' && 'Aquaculture'}
                  {farmType === 'greenhouse' && 'Greenhouse'}
                  {farmType === 'ranch' && 'Ranch'}
                  {farmType === 'mixed' && 'Mixed Farm'}
                  {farmType === 'organic' && 'Organic'}
                  {farmType === 'permaculture' && 'Permaculture'}
                  {farmType === 'home' && 'Home Garden'}
                  {farmType === 'household' && 'House Plants'}
                </span>
                <Settings className="w-4 h-4" />
              </Button>
              
              {currentUser && (
                <Button 
                  onClick={() => setLocation('/settings')}
                  className="bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 px-3 py-2 flex items-center gap-2"
                >
                  <User className="w-4 h-4" />
                  <span>{currentUser.firstName}</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 pb-24">
        {/* Welcome Banner */}
        <div className="bg-white rounded-3xl p-8 mb-8 shadow-xl border border-green-100">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-green-800 mb-4">
              Welcome{currentUser?.firstName ? `, ${currentUser.firstName}` : ''}
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Your AI-powered farming companion. Get expert advice, track expenses, and grow better crops with intelligent insights.
            </p>
          </div>
        </div>

        {/* User Information Card */}
        <Card className="mb-8 border-0 shadow-lg overflow-hidden bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white pb-4">
            <div className="flex items-center gap-3">
              <User className="w-8 h-8" />
              <div>
                <CardTitle className="text-xl">Your Profile Information</CardTitle>
                <p className="text-blue-100 text-sm">Your saved details for easier farm management</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Name */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Full Name</p>
                  <p className="text-gray-900 font-semibold">
                    {currentUser?.fullName || 'Not provided'}
                  </p>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Location</p>
                  <p className="text-gray-900 font-semibold">
                    {currentUser?.location || 'Not provided'}
                  </p>
                </div>
              </div>

              {/* Address */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Address</p>
                  <p className="text-gray-900 font-semibold">
                    {currentUser?.address || 'Not provided'}
                  </p>
                </div>
              </div>

              {/* Farm Type */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                  {isCommercial ? <Tractor className="w-5 h-5 text-emerald-600" /> : <Home className="w-5 h-5 text-emerald-600" />}
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-medium">Farm Type</p>
                  <p className="text-gray-900 font-semibold">
                    {farmType === 'grain-crop' && 'Grain Crops'}
                    {farmType === 'vegetable-crop' && 'Vegetable Farm'}
                    {farmType === 'fruit-crop' && 'Fruit Farm'}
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
                    {farmType === 'permaculture' && 'Permaculture Garden'}
                    {farmType === 'home' && 'Home Garden'}
                    {farmType === 'household' && 'House Plants'}
                    {!farmType && 'Not selected'}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Update Profile Button */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <Button 
                onClick={() => setLocation('/user-profile')}
                variant="outline"
                className="flex items-center gap-2 text-blue-600 border-blue-200 hover:bg-blue-50"
              >
                <Settings className="w-4 h-4" />
                Update Profile Information
              </Button>
            </div>
          </CardContent>
        </Card>



        {/* Weather Section - Full Width */}
        <div className="mb-8">
          <Card className="border-0 shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-sky-600 p-8 text-white">
              <div className="flex items-center gap-4 mb-6">
                <CloudRain className="w-10 h-10" />
                <div>
                  <h3 className="text-2xl font-bold">Weather & AI Insights</h3>
                  <p className="text-blue-100">Live conditions with smart analysis for your farm</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <p className="text-xl font-semibold mb-2">🌤️ Partly cloudy, 72°F</p>
                  <div className="space-y-1 text-blue-100">
                    <p>Today: High 78°F, Low 65°F</p>
                    <p>Humidity: 65% • Rain chance: 20%</p>
                    <p>Wind: Light SW winds at 8 mph</p>
                  </div>
                </div>
                <div className="bg-blue-600/30 rounded-lg p-4">
                  <p className="font-semibold mb-2">🤖 AI Recommendation:</p>
                  <p className="text-sm text-blue-100">Perfect conditions for planting today. Soil moisture optimal after yesterday's rain. Next 7 days show stable weather - ideal for outdoor work and crop maintenance.</p>
                </div>
              </div>
            </div>
            <div className="p-6 bg-white">
              <Button 
                onClick={() => setLocation('/weather-analysis')}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3"
              >
                View Detailed Analysis
              </Button>
            </div>
          </Card>
        </div>

        {/* Main Feature Cards - Rectangle Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* AI Crop Expert */}
          <Card className="group hover:shadow-2xl card-animate overflow-hidden border-0 shadow-lg">
            <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-8 text-white relative">
              <div className="flex items-center justify-center mb-6">
                <MessageCircle className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-center">AI Crop Expert</h3>
              <p className="text-green-100 text-center">Chat with our farming AI for personalized advice</p>
              <div className="absolute top-4 right-16 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
            </div>
            <CardContent className="p-8">
              <Button 
                onClick={() => setLocation('/crop-advisor')}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-lg font-semibold shadow-lg"
              >
                Start Chat
              </Button>
            </CardContent>
          </Card>

          {/* Budget Tracker */}
          <Card className="group hover:shadow-2xl card-animate overflow-hidden border-0 shadow-lg">
            <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-8 text-white relative">
              <div className="flex items-center justify-center mb-6">
                <DollarSign className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-center">Budget Tracker</h3>
              <p className="text-amber-100 text-center">Track expenses and get insights</p>
              <div className="absolute top-4 right-16 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
            </div>
            <CardContent className="p-8">
              <Button 
                onClick={() => setLocation('/expense-tracker')}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white py-4 text-lg font-semibold shadow-lg"
              >
                Track Budget
              </Button>
            </CardContent>
          </Card>

          {/* Plant Health Scanner */}
          <Card className="group hover:shadow-2xl card-animate overflow-hidden border-0 shadow-lg">
            <div className="bg-gradient-to-br from-red-500 to-rose-600 p-8 text-white relative">
              <div className="flex items-center justify-center mb-6">
                <Bug className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-center">Plant Health Scanner</h3>
              <p className="text-red-100 text-center">Instant pest and disease detection</p>
              <div className="absolute top-4 right-16 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
            </div>
            <CardContent className="p-8">
              <Button 
                onClick={() => setLocation('/pest-detection')}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-4 text-lg font-semibold shadow-lg"
              >
                Scan Plant
              </Button>
            </CardContent>
          </Card>

          {/* Financial Advisor */}
          <Card className="group hover:shadow-2xl card-animate overflow-hidden border-0 shadow-lg">
            <div className="bg-gradient-to-br from-purple-500 to-indigo-600 p-8 text-white relative">
              <div className="flex items-center justify-center mb-6">
                <TrendingUp className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-center">Financial Advisor</h3>
              <p className="text-purple-100 text-center">AI-powered budget planning</p>
              <div className="absolute top-4 right-16 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
            </div>
            <CardContent className="p-8">
              <Button 
                onClick={() => setLocation('/financial-advisor')}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 text-lg font-semibold shadow-lg"
              >
                Get Advice
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Equipment Marketplace */}
          <Card className="border-0 shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 text-white">
              <div className="flex items-center gap-3 mb-4">
                <ShoppingCart className="w-8 h-8" />
                <div>
                  <h3 className="text-xl font-bold">Equipment Marketplace</h3>
                  <p className="text-emerald-100 text-sm">Buy & sell farming equipment with local farmers</p>
                </div>
              </div>
            </div>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">🚜 Latest Equipment Available</p>
                  <p className="text-sm text-gray-600">Connect with your farming community</p>
                </div>
                <Button 
                  onClick={() => setLocation('/marketplace')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3"
                >
                  Browse Market
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Commodity Markets */}
          <Card className="border-0 shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-yellow-500 to-amber-600 p-6 text-white">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="w-8 h-8" />
                <div>
                  <h3 className="text-xl font-bold">Commodity Markets</h3>
                  <p className="text-yellow-100 text-sm">Track real-time agricultural commodity prices</p>
                </div>
              </div>
            </div>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">📈 Live Market Data</p>
                  <p className="text-sm text-gray-600">Corn, wheat, soybeans and more</p>
                </div>
                <Button 
                  onClick={() => setLocation('/commodity-markets')}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white px-6 py-3"
                >
                  View Markets
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>


      </main>

      <BottomNavigation />
      
      {/* Notifications Panel */}
      <NotificationsPanel 
        isOpen={showNotifications} 
        onClose={() => setShowNotifications(false)} 
      />
    </div>
  );
}