import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { 
  MessageCircle, Bug, DollarSign, CloudRain, 
  TrendingUp, ShoppingCart, User, Settings,
  Home, Tractor, Sprout, AlertTriangle,
  Lightbulb, Crown, Zap, Star
} from "lucide-react";
import BottomNavigation from "@/components/bottom-navigation";

import { useUserPreferences } from "@/hooks/useUserPreferences";
import FarmTypeSelection from "@/components/farm-type-selection";

export default function HomePage() {
  const [, setLocation] = useLocation();
  const [showFarmTypeSelection, setShowFarmTypeSelection] = useState(false);
  const { 
    currentUser,
    userPreferences
  } = useUserPreferences();
  
  const farmType = userPreferences?.farmType || 'home';

  const isCommercial = farmType && !['home', 'household'].includes(farmType);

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
    return 'AgroIntel Dashboard';
  };

  if (showFarmTypeSelection) {
    return <FarmTypeSelection onBack={() => setShowFarmTypeSelection(false)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-xl sticky top-0 z-40">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            {/* Enhanced Logo */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-xl flex items-center justify-center shadow-lg transform rotate-12 hover:rotate-0 transition-transform duration-300">
                  <Tractor className="w-7 h-7 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full animate-pulse"></div>
              </div>
              <div>
                <h1 className="text-2xl font-bold">AgroIntel</h1>
                <p className="text-green-100 text-sm">Smart Farming Assistant</p>
              </div>
            </div>
            
            {/* User Controls */}
            <div className="flex items-center gap-3">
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
              Welcome to {getFarmTitle()}
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Your AI-powered farming companion. Get expert advice, track expenses, and grow better crops with intelligent insights.
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-green-100 text-center">
            <div className="text-3xl font-bold text-green-600 mb-2">24/7</div>
            <div className="text-sm text-gray-600">AI Support</div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-blue-100 text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">Fast</div>
            <div className="text-sm text-gray-600">Pest Detection</div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-purple-100 text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">Smart</div>
            <div className="text-sm text-gray-600">Budget Tools</div>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-orange-100 text-center">
            <div className="text-3xl font-bold text-orange-600 mb-2">Live</div>
            <div className="text-sm text-gray-600">Weather Data</div>
          </div>
        </div>

        {/* Main Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 mb-8">
          {/* AI Crop Expert */}
          <Card className="group hover:shadow-2xl transition-all duration-300 overflow-hidden border-0 shadow-lg">
            <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-8 text-white relative">
              <div className="flex items-center justify-between mb-6">
                <MessageCircle className="w-10 h-10" />
                {!currentUser?.subscription?.isPremium && (
                  <Badge className="bg-yellow-400 text-yellow-900 font-semibold px-3 py-1">
                    Premium
                  </Badge>
                )}
              </div>
              <h3 className="text-2xl font-bold mb-3">AI Crop Expert</h3>
              <p className="text-green-100">Chat with our farming AI for personalized advice</p>
              <div className="absolute top-4 right-16 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
            </div>
            <CardContent className="p-8">
              <Button 
                onClick={() => setLocation('/crop-advisor')}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-lg font-semibold group-hover:scale-105 transition-transform shadow-lg"
              >
                Start Chat
              </Button>
            </CardContent>
          </Card>

          {/* Pest Detection */}
          <Card className="group hover:shadow-2xl transition-all duration-300 overflow-hidden border-0 shadow-lg">
            <div className="bg-gradient-to-br from-red-500 to-rose-600 p-8 text-white relative">
              <div className="flex items-center justify-between mb-6">
                <Bug className="w-10 h-10" />
                <Badge className="bg-white/20 text-white font-semibold px-3 py-1">
                  AI Vision
                </Badge>
              </div>
              <h3 className="text-2xl font-bold mb-3">Plant Health Scanner</h3>
              <p className="text-red-100">Instant pest and disease detection</p>
              <div className="absolute top-4 right-16 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
            </div>
            <CardContent className="p-8">
              <Button 
                onClick={() => setLocation('/pest-detection')}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-4 text-lg font-semibold group-hover:scale-105 transition-transform shadow-lg"
              >
                Scan Plant
              </Button>
            </CardContent>
          </Card>

          {/* Expense Tracker */}
          <Card className="group hover:shadow-2xl transition-all duration-300 overflow-hidden border-0 shadow-lg">
            <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-8 text-white relative">
              <div className="flex items-center justify-between mb-6">
                <DollarSign className="w-10 h-10" />
                <Badge className="bg-white/20 text-white font-semibold px-3 py-1">
                  Smart
                </Badge>
              </div>
              <h3 className="text-2xl font-bold mb-3">Budget Tracker</h3>
              <p className="text-amber-100">Track expenses and get insights</p>
              <div className="absolute top-4 right-16 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
            </div>
            <CardContent className="p-8">
              <Button 
                onClick={() => setLocation('/expense-tracker')}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white py-4 text-lg font-semibold group-hover:scale-105 transition-transform shadow-lg"
              >
                Track Budget
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Secondary Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Weather & AI */}
          <Card className="border-0 shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-sky-600 p-6 text-white">
              <div className="flex items-center gap-3 mb-4">
                <CloudRain className="w-8 h-8" />
                <div>
                  <h3 className="text-xl font-bold">Weather & AI Insights</h3>
                  <p className="text-blue-100 text-sm">Live conditions with smart analysis</p>
                </div>
              </div>
            </div>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div>
                  <p className="font-medium text-gray-800">🌤️ Partly cloudy, 72°F</p>
                  <p className="text-sm text-gray-600">Perfect planting conditions today</p>
                </div>
                <Button 
                  onClick={() => setLocation('/weather-analysis')}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  View Analysis
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Financial Advisor */}
          <Card className="border-0 shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 to-indigo-600 p-6 text-white">
              <div className="flex items-center gap-3 mb-4">
                <TrendingUp className="w-8 h-8" />
                <div>
                  <h3 className="text-xl font-bold">Financial Advisor</h3>
                  <p className="text-purple-100 text-sm">AI-powered budget planning</p>
                </div>
              </div>
            </div>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div>
                  <p className="font-medium text-gray-800">💡 Smart Investment Tips</p>
                  <p className="text-sm text-gray-600">Optimize your farm finances</p>
                </div>
                <Button 
                  onClick={() => setLocation('/financial-advisor')}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Get Advice
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Premium Upgrade Banner */}
        {!currentUser?.subscription?.isPremium && (
          <Card className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white border-0 shadow-2xl overflow-hidden">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Crown className="w-12 h-12" />
                  <div>
                    <h3 className="text-2xl font-bold mb-2">Upgrade to Premium</h3>
                    <p className="text-yellow-100">Get faster AI responses, advanced features, and priority support</p>
                  </div>
                </div>
                <Button 
                  onClick={() => setLocation('/subscription')}
                  className="bg-white text-yellow-600 hover:bg-gray-100 font-bold px-8 py-3 text-lg shadow-lg"
                >
                  Upgrade Now
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      <BottomNavigation />
    </div>
  );
}