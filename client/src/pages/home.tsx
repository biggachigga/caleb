import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tractor, Home, Sprout, DollarSign, CloudRain, AlertTriangle, Plus, TrendingUp } from "lucide-react";
import BottomNavigation from "@/components/bottom-navigation";
import CropAdvisoryForm from "@/components/crop-advisor-form";
import { useLocation } from "wouter";

export default function HomePage() {
  const [userMode, setUserMode] = useState<'commercial' | 'home'>('commercial');
  const [, setLocation] = useLocation();

  useEffect(() => {
    const savedMode = localStorage.getItem('agroai_mode') as 'commercial' | 'home' | null;
    if (savedMode) {
      setUserMode(savedMode);
    }
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Sprout className="w-6 h-6" />
              <h1 className="text-xl font-bold">AgroAI</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-secondary px-3 py-1 rounded-full text-sm flex items-center">
                {userMode === 'commercial' ? (
                  <>
                    <Tractor className="w-4 h-4 mr-1" />
                    <span>Commercial Farm</span>
                  </>
                ) : (
                  <>
                    <Home className="w-4 h-4 mr-1" />
                    <span>Home Garden</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 pb-24">
        {/* Dashboard Overview */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            {userMode === 'commercial' ? 'Farm Dashboard' : 'Garden Dashboard'}
          </h2>
          
          {/* Weather Alert */}
          <Card className="mb-6 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
              <CardTitle className="flex items-center gap-2">
                <CloudRain className="w-5 h-5" />
                Weather Alert
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <p className="text-sm text-gray-700">
                Check local weather conditions before planning outdoor activities. 
                Consider current seasonal patterns for optimal plant care.
              </p>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-primary bg-opacity-10 p-3 rounded-full mr-4">
                    <Sprout className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">
                      {userMode === 'commercial' ? 'Active Crops' : 'Plants Growing'}
                    </p>
                    <p className="text-2xl font-bold text-gray-800">--</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="bg-secondary bg-opacity-10 p-3 rounded-full mr-4">
                    <DollarSign className="w-6 h-6 text-secondary" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Monthly Budget</p>
                    <p className="text-2xl font-bold text-gray-800">$0</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Main Features */}
        <section className="space-y-6">
          {/* Quick Action Cards */}
          <div className="grid grid-cols-1 gap-4">
            <Card 
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setLocation('/crop-advisor')}
            >
              <CardHeader className="bg-gradient-to-r from-primary to-green-600 text-white">
                <CardTitle className="flex items-center gap-2">
                  <Sprout className="w-5 h-5" />
                  AI Crop Advisor Chat
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600 mb-3">
                  Chat with AI for detailed farming advice and plant guidance
                </p>
                <Button className="w-full bg-primary hover:bg-green-700 text-white">
                  Start Chat
                </Button>
              </CardContent>
            </Card>
            <Card 
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setLocation('/pest-detection')}
            >
              <CardHeader className="bg-gradient-to-r from-red-500 to-red-600 text-white">
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Pest & Disease Detection
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600 mb-3">
                  AI-powered image analysis for plant health issues
                </p>
                <Button className="w-full bg-red-500 hover:bg-red-600 text-white">
                  Scan Plant
                </Button>
              </CardContent>
            </Card>

            <Card 
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setLocation('/expenses')}
            >
              <CardHeader className="bg-gradient-to-r from-secondary to-amber-600 text-white">
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Budget & Expense Tracker
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600 mb-3">
                  Track expenses and get AI-powered financial insights
                </p>
                <Button className="w-full bg-secondary hover:bg-amber-700 text-white">
                  Manage Budget
                </Button>
              </CardContent>
            </Card>

            <Card 
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setLocation('/financial-advisor')}
            >
              <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  AI Financial Advisor
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600 mb-3">
                  Get personalized financial planning and investment advice
                </p>
                <Button className="w-full bg-blue-600 hover:bg-indigo-700 text-white">
                  Plan Finances
                </Button>
              </CardContent>
            </Card>

            <Card 
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => setLocation('/marketplace')}
            >
              <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-700 text-white">
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Equipment Marketplace
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <p className="text-sm text-gray-600 mb-3">
                  Buy, sell & trade farming equipment with other farmers
                </p>
                <Button className="w-full bg-green-600 hover:bg-emerald-700 text-white">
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
