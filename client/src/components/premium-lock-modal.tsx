import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, Zap, Star, TrendingUp, Shield, Sparkles, Check } from "lucide-react";
import { useLocation } from "wouter";
import { useUserPreferences } from "@/hooks/useUserPreferences";

interface PremiumLockModalProps {
  isOpen: boolean;
  onClose: () => void;
  featureName: string;
}

export default function PremiumLockModal({ isOpen, onClose, featureName }: PremiumLockModalProps) {
  const [, setLocation] = useLocation();
  const { isPremiumUser } = useUserPreferences();

  const handleUpgrade = () => {
    onClose();
    setLocation('/subscription');
  };

  // Don't show modal if user is already premium
  if (isPremiumUser()) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold text-gray-900">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Crown className="w-8 h-8 text-purple-600" />
              Premium Feature
            </div>
          </DialogTitle>
        </DialogHeader>
        
        <div className="text-center space-y-6">
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {featureName} is Premium Only
            </h3>
            <p className="text-gray-600">
              Upgrade to access this feature with lightning-fast DeepSeek R1 AI models
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-gray-700">
              <Zap className="w-4 h-4 text-purple-600" />
              <span>5x Faster AI</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Star className="w-4 h-4 text-purple-600" />
              <span>Advanced Models</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <TrendingUp className="w-4 h-4 text-purple-600" />
              <span>Priority Processing</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Shield className="w-4 h-4 text-purple-600" />
              <span>Premium Support</span>
            </div>
          </div>

          <div className="space-y-3">
            <Button 
              onClick={handleUpgrade}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-3 text-lg"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Upgrade to Premium
            </Button>
            
            <div className="text-center">
              <Badge className="bg-green-100 text-green-800 font-semibold">
                🎉 14-Day Free Trial Available
              </Badge>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}