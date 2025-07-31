import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tractor, Home, Sprout, DollarSign, CloudRain, AlertTriangle, Plus, TrendingUp, Crown } from "lucide-react";
import BottomNavigation from "@/components/bottom-navigation";
import CropAdvisoryForm from "@/components/crop-advisor-form";
import { useLocation } from "wouter";

export default function HomePage() {
  const [farmType, setFarmType] = useState<'crop' | 'livestock' | 'orchard' | 'mixed' | 'organic' | 'home'>('crop');
  const [, setLocation] = useLocation();

  useEffect(() => {
    const savedType = localStorage.getItem('agroai_farm_type') as 'crop' | 'livestock' | 'orchard' | 'mixed' | 'organic' | 'home' | null;
    if (savedType) {
      setFarmType(savedType);
    }
  }, []);

  const isCommercial = farmType !== 'home';
  
  const getFarmTitle = () => {
    switch (farmType) {
      case 'crop': return 'Crop Farm Dashboard';
      case 'livestock': return 'Livestock Farm Dashboard';
      case 'orchard': return 'Orchard Management';
      case 'mixed': return 'Mixed Farm Dashboard';
      case 'organic': return 'Organic Farm Dashboard';
      case 'home': return 'Garden Management Hub';
      default: return 'Farm Dashboard';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-amber-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-700 to-green-800 text-white shadow-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <Tractor className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-wide">AgroIntel</h1>
                <p className="text-green-100 text-sm">Smart Farming Intelligence</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-amber-500/90 px-4 py-2 rounded-full text-sm flex items-center shadow-lg">
                {isCommercial ? <Tractor className="w-4 h-4 mr-2" /> : <Home className="w-4 h-4 mr-2" />}
                <span className="font-medium">
                  {farmType === 'crop' && 'Crop Farm'}
                  {farmType === 'livestock' && 'Livestock Farm'}
                  {farmType === 'orchard' && 'Orchard/Vineyard'}
                  {farmType === 'mixed' && 'Mixed Farm'}
                  {farmType === 'organic' && 'Organic Farm'}
                  {farmType === 'home' && 'Home Garden'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 pb-24">
        {/* Dashboard Overview */}
        <section className="mb-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-green-800 mb-2">
              {getFarmTitle()}
            </h2>
            <p className="text-gray-600 text-lg">
              Your intelligent {isCommercial ? 'farming' : 'gardening'} companion
            </p>
          </div>
          
          {/* Weather with AI Insights */}
          <Card className="mb-6 overflow-hidden border-2 border-blue-200 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-sky-600 text-white">
              <CardTitle className="flex items-center gap-2">
                <CloudRain className="w-6 h-6" />
                Weather & AI Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5">
              <div className="mb-3">
                <p className="text-gray-700 font-medium mb-2">
                  🌤️ Current: Partly cloudy, 72°F, light winds from SW
                </p>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span>Today: High 78°F, Low 65°F</span>
                  <span>•</span>
                  <span>Humidity: 65%</span>
                  <span>•</span>
                  <span>Chance of rain: 20%</span>
                </div>
              </div>
              <div className="bg-blue-50 p-3 rounded-md border-l-4 border-blue-400">
                <p className="text-sm text-blue-800 font-medium">
                  <span className="font-semibold">🤖 AI Insight:</span> Perfect conditions for planting today. 
                  Soil moisture optimal after yesterday's rain. Next 7 days show stable weather - ideal for outdoor work.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <Card className="border-2 border-green-200 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-green-100 p-4 rounded-xl mr-4">
                    <Sprout className="w-7 h-7 text-green-700" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 font-medium">
                      {isCommercial ? 'Active Crops' : 'Plants Growing'}
                    </p>
                    <p className="text-3xl font-bold text-green-800">--</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-2 border-amber-200 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-amber-100 p-4 rounded-xl mr-4">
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
        </section>

        {/* Main Features */}
        <section className="space-y-6">
          {/* AI Crop Advisor - Form and Chat */}
          <CropAdvisoryForm userMode={isCommercial ? 'commercial' : 'home'} />
          
          {/* Quick Action Cards */}
          {/* Premium Upgrade Banner */}
          <Card className="border-4 border-gradient-to-r from-emerald-400 to-green-400 shadow-2xl mb-6 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-green-500 p-1">
              <div className="bg-gradient-to-br from-emerald-50 to-green-50 p-6 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-r from-emerald-500 to-green-500 p-3 rounded-full">
                      <Crown className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-emerald-800 mb-1">
                        Upgrade to AgroIntel Premium
                      </h3>
                      <p className="text-emerald-700 font-medium">
                        Unlock all features • Advanced AI • Priority support
                      </p>
                    </div>
                  </div>
                  <Button 
                    onClick={() => setLocation('/subscription')}
                    className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-bold px-6 py-3 text-lg shadow-xl transform hover:scale-105 transition-all duration-300"
                  >
                    Go Premium
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            <Card 
              className="cursor-pointer hover:shadow-xl transition-all border-2 border-green-300 hover:border-green-400"
              onClick={() => setLocation('/crop-advisor')}
            >
              <CardHeader className="bg-gradient-to-r from-green-600 to-green-700 text-white">
                <CardTitle className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <Sprout className="w-5 h-5" />
                  </div>
                  Chat with AI Expert
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <p className="text-gray-700 mb-4 font-medium">
                  💬 Have detailed conversations about your crops and growing challenges
                </p>
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-3">
                  Start Conversation
                </Button>
              </CardContent>
            </Card>
            <Card className="relative cursor-pointer hover:shadow-xl transition-all border-2 border-red-300 hover:border-red-400 opacity-60">
              <div className="absolute inset-0 bg-gray-900/20 rounded-lg flex items-center justify-center z-10">
                <div className="bg-white px-6 py-3 rounded-full shadow-lg">
                  <div className="flex items-center gap-2">
                    <Crown className="w-5 h-5 text-emerald-600" />
                    <span className="font-bold text-emerald-800">Premium Only</span>
                  </div>
                </div>
              </div>
              <CardHeader className="bg-gradient-to-r from-red-600 to-red-700 text-white">
                <CardTitle className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  Plant Health Scanner
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <p className="text-gray-700 mb-4 font-medium">
                  📸 AI-powered detection of pests, diseases, and plant problems
                </p>
                <Button className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-3">
                  Premium Feature
                </Button>
              </CardContent>
            </Card>

            <Card className="relative cursor-pointer hover:shadow-xl transition-all border-2 border-amber-300 hover:border-amber-400 opacity-60">
              <div className="absolute inset-0 bg-gray-900/20 rounded-lg flex items-center justify-center z-10">
                <div className="bg-white px-6 py-3 rounded-full shadow-lg">
                  <div className="flex items-center gap-2">
                    <Crown className="w-5 h-5 text-emerald-600" />
                    <span className="font-bold text-emerald-800">Premium Only</span>
                  </div>
                </div>
              </div>
              <CardHeader className="bg-gradient-to-r from-amber-600 to-amber-700 text-white">
                <CardTitle className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  Budget Tracker
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <p className="text-gray-700 mb-4 font-medium">
                  💰 Track expenses and get smart financial insights
                </p>
                <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-3">
                  Premium Feature
                </Button>
              </CardContent>
            </Card>

            <Card className="relative cursor-pointer hover:shadow-xl transition-all border-2 border-blue-300 hover:border-blue-400 opacity-60">
              <div className="absolute inset-0 bg-gray-900/20 rounded-lg flex items-center justify-center z-10">
                <div className="bg-white px-6 py-3 rounded-full shadow-lg">
                  <div className="flex items-center gap-2">
                    <Crown className="w-5 h-5 text-emerald-600" />
                    <span className="font-bold text-emerald-800">Premium Only</span>
                  </div>
                </div>
              </div>
              <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                <CardTitle className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  Financial Advisor
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <p className="text-gray-700 mb-4 font-medium">
                  📈 Personalized financial planning and investment strategies
                </p>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3">
                  Premium Feature
                </Button>
              </CardContent>
            </Card>



            <Card className="relative cursor-pointer hover:shadow-xl transition-all border-2 border-emerald-300 hover:border-emerald-400 opacity-60">
              <div className="absolute inset-0 bg-gray-900/20 rounded-lg flex items-center justify-center z-10">
                <div className="bg-white px-6 py-3 rounded-full shadow-lg">
                  <div className="flex items-center gap-2">
                    <Crown className="w-5 h-5 text-emerald-600" />
                    <span className="font-bold text-emerald-800">Premium Only</span>
                  </div>
                </div>
              </div>
              <CardHeader className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white">
                <CardTitle className="flex items-center gap-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <Tractor className="w-5 h-5" />
                  </div>
                  Equipment Marketplace
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                <p className="text-gray-700 mb-4 font-medium">
                  🚜 Buy, sell & trade farming equipment with other farmers
                </p>
                <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3">
                  Browse Equipment
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      {/* Floating Action Button */}
      <Button
        className="fixed bottom-20 right-4 w-14 h-14 rounded-full bg-primary hover:bg-secondary shadow-lg z-30"
        onClick={() => setLocation('/pest-detection')}
      >
        <Plus className="w-6 h-6" />
      </Button>

      <BottomNavigation />
    </div>
  );
}
