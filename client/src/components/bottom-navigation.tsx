import { useLocation } from "wouter";
import { Home, Camera, BarChart3, Crown, Settings, Network } from "lucide-react";
import { useUserPreferences } from "@/hooks/useUserPreferences";

export default function BottomNavigation() {
  const [location, setLocation] = useLocation();
  const { currentUser } = useUserPreferences();
  
  const isPremium = currentUser?.subscription?.isPremium;

  const navItems = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/pest-detection", icon: Camera, label: "Scan" },
    { path: "/ecosystem", icon: Network, label: "Ecosystem" },
    { path: "/expenses", icon: BarChart3, label: "Expenses" },
    // Only show premium button if user is not already subscribed
    ...(isPremium ? [] : [{ path: "/subscription", icon: Crown, label: "Premium" }]),
    { path: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 z-40">
      <div className="flex justify-evenly items-center w-full max-w-lg mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;
          
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={`flex flex-col items-center py-2 px-4 smooth-button transform hover:scale-110 flex-1 ${
                isActive ? "text-primary" : "text-gray-500 hover:text-primary"
              }`}
            >
              <Icon className={`w-5 h-5 mb-1 ${isActive ? 'floating-element' : ''}`} />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
