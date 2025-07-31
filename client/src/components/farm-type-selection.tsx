import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tractor, Home, Wheat, Apple, Bird, Leaf, Sprout } from "lucide-react";

type FarmType = 'crop' | 'livestock' | 'orchard' | 'mixed' | 'organic' | 'home';

interface FarmTypeSelectionProps {
  onSelect: (type: FarmType) => void;
}

export default function FarmTypeSelection({ onSelect }: FarmTypeSelectionProps) {
  const [selectedType, setSelectedType] = useState<FarmType | null>(null);

  const commercialFarmTypes = [
    {
      type: 'crop' as FarmType,
      icon: <Wheat className="w-8 h-8" />,
      title: "Crop Farm",
      description: "Grain, vegetables, and row crops",
      examples: "Corn, soybeans, wheat, vegetables"
    },
    {
      type: 'livestock' as FarmType,
      icon: <Bird className="w-8 h-8" />,
      title: "Livestock Farm",
      description: "Cattle, poultry, and animal husbandry",
      examples: "Dairy, beef, poultry, pork"
    },
    {
      type: 'orchard' as FarmType,
      icon: <Apple className="w-8 h-8" />,
      title: "Orchard/Vineyard",
      description: "Fruit trees and specialty crops",
      examples: "Apples, grapes, citrus, nuts"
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
    }
  ];

  const handleSelect = (type: FarmType) => {
    setSelectedType(type);
    localStorage.setItem('agroai_farm_type', type);
    onSelect(type);
  };

  useEffect(() => {
    const savedType = localStorage.getItem('agroai_farm_type') as FarmType | null;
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
        </div>

        {/* Commercial Farms */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-green-700 mb-6 text-center">Commercial Farms</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
          <h2 className="text-2xl font-bold text-amber-700 mb-6 text-center">Home Gardening</h2>
          <div className="max-w-md mx-auto">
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
          </div>
        </div>

        {selectedType && (
          <div className="text-center">
            <Button 
              onClick={() => window.location.href = '/'}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-bold px-8 py-3 text-lg"
            >
              Continue to Dashboard
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}