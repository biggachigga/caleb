import { Tractor, Sprout, Loader2 } from "lucide-react";

export default function LoadingScreen() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center">
      <div className="text-center">
        {/* Animated Logo */}
        <div className="mb-8 relative">
          <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-2xl mx-auto animate-bounce">
            <Sprout className="w-12 h-12 text-white" />
          </div>
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full animate-pulse flex items-center justify-center">
            <div className="w-3 h-3 bg-yellow-300 rounded-full"></div>
          </div>
          
          {/* Floating Elements */}
          <div className="absolute -left-8 top-4">
            <Sprout className="w-6 h-6 text-green-500 animate-pulse" style={{animationDelay: '0.5s'}} />
          </div>
          <div className="absolute -right-8 top-8">
            <Sprout className="w-4 h-4 text-emerald-500 animate-pulse" style={{animationDelay: '1s'}} />
          </div>
        </div>

        {/* App Name */}
        <h1 className="text-4xl font-bold text-green-800 mb-2">
          SproutOS
        </h1>
        <p className="text-lg text-green-600 mb-2">
          Smart Growing Operating System
        </p>
        <p className="text-sm text-green-500 italic mb-8">
          Made with farmers, used by farmers
        </p>

        {/* Loading Animation */}
        <div className="flex items-center justify-center space-x-2 mb-6">
          <Loader2 className="w-6 h-6 text-green-600 animate-spin" />
          <span className="text-green-700 font-medium">Loading your farm dashboard...</span>
        </div>

        {/* Progress Dots */}
        <div className="flex justify-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
          <div className="w-3 h-3 bg-green-300 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
        </div>

        {/* Feature Preview */}
        <div className="mt-12 max-w-md mx-auto">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-white/50 backdrop-blur-sm rounded-xl p-4 border border-green-100">
              <div className="text-2xl mb-2">🌱</div>
              <div className="text-sm text-green-700 font-medium">AI Crop Advice</div>
            </div>
            <div className="bg-white/50 backdrop-blur-sm rounded-xl p-4 border border-green-100">
              <div className="text-2xl mb-2">🐛</div>
              <div className="text-sm text-green-700 font-medium">Pest Detection</div>
            </div>
            <div className="bg-white/50 backdrop-blur-sm rounded-xl p-4 border border-green-100">
              <div className="text-2xl mb-2">💰</div>
              <div className="text-sm text-green-700 font-medium">Budget Tracking</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}