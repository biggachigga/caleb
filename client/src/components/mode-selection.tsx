import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tractor, Home } from "lucide-react";

interface ModeSelectionProps {
  onModeSelect: (mode: 'commercial' | 'home') => void;
}

export default function ModeSelection({ onModeSelect }: ModeSelectionProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-4 bg-primary rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L13.09 8.26L22 9L13.09 9.74L12 16L10.91 9.74L2 9L10.91 8.26L12 2Z"/>
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome to SproutOS</h2>
          <p className="text-gray-600">Choose your farming type to get personalized advice</p>
        </div>
        
        <div className="space-y-4">
          <Button 
            onClick={() => onModeSelect('commercial')}
            className="w-full h-auto p-6 bg-primary hover:bg-secondary text-white flex flex-col items-center space-y-3"
            size="lg"
          >
            <Tractor className="w-8 h-8" />
            <div className="text-center">
              <h3 className="text-lg font-semibold">Commercial Farm</h3>
              <p className="text-sm opacity-90 mt-2">Large-scale farming operations, crop management, livestock</p>
            </div>
          </Button>
          
          <Button 
            onClick={() => onModeSelect('home')}
            className="w-full h-auto p-6 bg-white hover:bg-accent text-primary border-2 border-primary flex flex-col items-center space-y-3"
            variant="outline"
            size="lg"
          >
            <Home className="w-8 h-8" />
            <div className="text-center">
              <h3 className="text-lg font-semibold">Home Garden</h3>
              <p className="text-sm opacity-90 mt-2">Backyard gardens, small plots, home vegetables</p>
            </div>
          </Button>
        </div>
      </Card>
    </div>
  );
}
