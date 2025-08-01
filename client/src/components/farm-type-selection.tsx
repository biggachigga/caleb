import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tractor, Home, Wheat, Apple, Bird, Leaf, Sprout, Fish, Building, TreePine, Mountain, Milk, Grape, Carrot, Flower2, House } from "lucide-react";
import { useLocation } from "wouter";

type FarmType = 'grain-crop' | 'vegetable-crop' | 'fruit-crop' | 'specialty-crop' | 'livestock' | 'dairy' | 'orchard' | 'vineyard' | 'aquaculture' | 'greenhouse' | 'mixed' | 'organic' | 'permaculture' | 'ranch' | 'home' | 'household';

interface FarmTypeSelectionProps {
  onSelect?: (type: FarmType) => void;
}

export default function FarmTypeSelection({ onSelect }: FarmTypeSelectionProps) {
  const [selectedType, setSelectedType] = useState<FarmType | null>(null);
  const [, setLocation] = useLocation();

  const commercialFarmTypes = [
    {
      type: 'grain-crop' as FarmType,
      icon: <Wheat className="w-8 h-8" />,
      title: "Grain Crops",
      description: "Cereal grains and commodity crops",
      examples: "Corn, wheat, soybeans, rice, barley"
    },
    {
      type: 'vegetable-crop' as FarmType,
      icon: <Carrot className="w-8 h-8" />,
      title: "Vegetable Crops",
      description: "Fresh market vegetables",
      examples: "Tomatoes, lettuce, carrots, peppers"
    },
    {
      type: 'fruit-crop' as FarmType,
      icon: <Apple className="w-8 h-8" />,
      title: "Fruit Crops",
      description: "Berry farms and fruit production",
      examples: "Strawberries, blueberries, melons"
    },
    {
      type: 'specialty-crop' as FarmType,
      icon: <Flower2 className="w-8 h-8" />,
      title: "Specialty Crops",
      description: "Herbs, flowers, and niche crops",
      examples: "Herbs, flowers, medicinal plants"
    },
    {
      type: 'livestock' as FarmType,
      icon: <Bird className="w-8 h-8" />,
      title: "Livestock Farm",
      description: "Cattle, poultry, and animal husbandry",
      examples: "Beef, poultry, pork, sheep"
    },
    {
      type: 'dairy' as FarmType,
      icon: <Milk className="w-8 h-8" />,
      title: "Dairy Farm",
      description: "Milk production and dairy cattle",
      examples: "Milk, cheese, dairy products"
    },
    {
      type: 'orchard' as FarmType,
      icon: <Apple className="w-8 h-8" />,
      title: "Orchard",
      description: "Fruit trees and nut production",
      examples: "Apples, citrus, nuts, stone fruits"
    },
    {
      type: 'vineyard' as FarmType,
      icon: <Grape className="w-8 h-8" />,
      title: "Vineyard",
      description: "Grape growing and wine production",
      examples: "Wine grapes, table grapes"
    },
    {
      type: 'aquaculture' as FarmType,
      icon: <Fish className="w-8 h-8" />,
      title: "Aquaculture",
      description: "Fish and seafood farming",
      examples: "Fish, shrimp, oysters, seaweed"
    },
    {
      type: 'greenhouse' as FarmType,
      icon: <Building className="w-8 h-8" />,
      title: "Greenhouse",
      description: "Controlled environment agriculture",
      examples: "Vegetables, flowers, hydroponic crops"
    },
    {
      type: 'ranch' as FarmType,
      icon: <Mountain className="w-8 h-8" />,
      title: "Ranch",
      description: "Large-scale livestock grazing",
      examples: "Cattle ranching, sheep stations"
    },
    {
      type: 'mixed' as FarmType,
      icon: <Tractor className="w-8 h-8" />,
      title: "Mixed Farm",
      description: "Combination of crops and livestock",
      examples: "Diversified operations"
    },
    {
      type: 'organic' as FarmType,
      icon: <Leaf className="w-8 h-8" />,
      title: "Organic Farm",
      description: "Certified organic production",
      examples: "Organic crops, sustainable practices"
    },
    {
      type: 'permaculture' as FarmType,
      icon: <TreePine className="w-8 h-8" />,
      title: "Permaculture",
      description: "Sustainable design principles",
      examples: "Food forests, regenerative systems"
    }
  ];

  const handleSelect = (type: FarmType) => {
    console.log('Farm type selected:', type);
    
    try {
      setSelectedType(type);
      localStorage.setItem('sproutos_farm_type', type);
      localStorage.setItem('sproutos_farm_type_selected', 'true');
      console.log('Farm type saved to localStorage');
      
      // Update AI memory and user preferences immediately
      const currentUser = JSON.parse(localStorage.getItem('sproutos_current_user') || '{}');
      if (currentUser.id) {
        // Update user preferences with new farm type
        const userPrefs = JSON.parse(localStorage.getItem('sproutos-user-preferences') || '{}');
        userPrefs.farmType = type;
        userPrefs.lastUpdated = new Date().toISOString();
        localStorage.setItem('sproutos-user-preferences', JSON.stringify(userPrefs));
        
        // Update AI learning profile
        const aiProfile = JSON.parse(localStorage.getItem(`sproutos-ai-profile-${currentUser.id}`) || '{}');
        if (aiProfile) {
          aiProfile.farmType = type;
          aiProfile.lastUpdated = new Date().toISOString();
          localStorage.setItem(`sproutos-ai-profile-${currentUser.id}`, JSON.stringify(aiProfile));
        }
        
        // Notify all AI agents about the farm type change
        const aiNotification = {
          type: 'farm_type_update',
          farmType: type,
          userId: currentUser.id,
          timestamp: new Date().toISOString(),
          message: `User selected ${type} as their farm type`
        };
        
        // Store notification for AI agents
        const aiNotifications = JSON.parse(localStorage.getItem('sproutos-ai-notifications') || '[]');
        aiNotifications.push(aiNotification);
        localStorage.setItem('sproutos-ai-notifications', JSON.stringify(aiNotifications));
        console.log('AI agents notified');
      }
      
      if (onSelect) {
        onSelect(type);
      }
      
      console.log('Navigating to home page...');
      
      // Try multiple navigation approaches to ensure it works
      setLocation('/');
      
      // Also use window.location as backup
      setTimeout(() => {
        if (window.location.pathname !== '/') {
          window.location.href = '/';
        }
      }, 100);
      
      console.log('Navigation called');
      
    } catch (error) {
      console.error('Error in handleSelect:', error);
    }
  };

  useEffect(() => {
    const savedType = localStorage.getItem('sproutos_farm_type') as FarmType | null;
    if (savedType) {
      setSelectedType(savedType);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-amber-50 p-4">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-green-800 mb-4">Choose Your Farm Type</h1>
          <p className="text-xl text-gray-600">
            Select your farming operation to get personalized AI recommendations
          </p>
          
          {/* Temporary skip button for debugging */}
          <div className="mt-4">
            <Button 
              variant="outline" 
              onClick={() => {
                console.log('Skip button clicked');
                localStorage.setItem('sproutos_farm_type', 'home');
                setLocation('/');
                setTimeout(() => {
                  if (window.location.pathname !== '/') {
                    window.location.href = '/';
                  }
                }, 100);
              }}
              className="bg-gray-100 hover:bg-gray-200"
            >
              Skip for Now (Go to Dashboard)
            </Button>
          </div>
        </div>

        {/* Commercial Farms */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-green-700 mb-6 text-center">Commercial Farming Operations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {commercialFarmTypes.map((farm) => (
              <Card 
                key={farm.type}
                className={`cursor-pointer transition-all duration-300 border-2 hover:shadow-xl transform hover:-translate-y-1 ${
                  selectedType === farm.type 
                    ? 'border-green-500 bg-green-50 shadow-lg' 
                    : 'border-gray-200 hover:border-green-300'
                }`}
                onClick={() => handleSelect(farm.type)}
              >
                <CardHeader className="text-center">
                  <div className={`mx-auto p-4 rounded-full mb-4 ${
                    selectedType === farm.type 
                      ? 'bg-green-500 text-white' 
                      : 'bg-green-100 text-green-600'
                  }`}>
                    {farm.icon}
                  </div>
                  <CardTitle className="text-xl text-green-800">{farm.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-gray-700 mb-3 font-medium">{farm.description}</p>
                  <p className="text-sm text-gray-600 italic">{farm.examples}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Home Gardens */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-amber-700 mb-6 text-center">Home & Personal Growing</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <Card 
              className={`cursor-pointer transition-all duration-300 border-2 hover:shadow-xl transform hover:-translate-y-1 ${
                selectedType === 'home' 
                  ? 'border-amber-500 bg-amber-50 shadow-lg' 
                  : 'border-gray-200 hover:border-amber-300'
              }`}
              onClick={() => handleSelect('home')}
            >
              <CardHeader className="text-center">
                <div className={`mx-auto p-4 rounded-full mb-4 ${
                  selectedType === 'home' 
                    ? 'bg-amber-500 text-white' 
                    : 'bg-amber-100 text-amber-600'
                }`}>
                  <Sprout className="w-8 h-8" />
                </div>
                <CardTitle className="text-xl text-amber-800">Home Garden</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-700 mb-3 font-medium">
                  Backyard gardens and personal growing
                </p>
                <p className="text-sm text-gray-600 italic">
                  Vegetables, herbs, flowers, small plots
                </p>
              </CardContent>
            </Card>

            <Card 
              className={`cursor-pointer transition-all duration-300 border-2 hover:shadow-xl transform hover:-translate-y-1 ${
                selectedType === 'household' 
                  ? 'border-pink-500 bg-pink-50 shadow-lg' 
                  : 'border-gray-200 hover:border-pink-300'
              }`}
              onClick={() => handleSelect('household')}
            >
              <CardHeader className="text-center">
                <div className={`mx-auto p-4 rounded-full mb-4 ${
                  selectedType === 'household' 
                    ? 'bg-pink-500 text-white' 
                    : 'bg-pink-100 text-pink-600'
                }`}>
                  <House className="w-8 h-8" />
                </div>
                <CardTitle className="text-xl text-pink-800">Household Plants</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-700 mb-3 font-medium">
                  Indoor plants and container growing
                </p>
                <p className="text-sm text-gray-600 italic">
                  Houseplants, herbs, windowsill gardens
                </p>
              </CardContent>
            </Card>
          </div>
        </div>


      </div>
    </div>
  );
}