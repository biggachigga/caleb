import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect, lazy } from "react";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home-new";
import LoadingScreen from "@/components/loading-screen";
import PestDetection from "@/pages/pest-detection";
import ExpenseTracker from "@/pages/expense-tracker";
import SubscriptionPage from "@/pages/subscription-premium";
import Marketplace from "@/pages/marketplace";
import MarketplacePost from "@/pages/marketplace-post";
import MarketplaceAdvanced from "@/pages/marketplace-advanced";
import UserProfile from "@/pages/user-profile";
import FinancialAdvisor from "@/pages/financial-advisor";
import CropAdvisor from "@/pages/crop-advisor";
import SettingsPage from "@/pages/settings-new";
import DebugPage from "@/pages/debug";
import CommodityMarkets from "@/pages/commodity-markets";
import AdminDiscountCodes from "@/pages/admin-discount-codes";
import SimpleDiscountSetup from "@/pages/simple-discount-setup";
import AdminFirewall from "@/pages/admin-firewall";
import WeatherAnalysis from "@/pages/weather-analysis";
import EmailVerification from "@/pages/email-verification";
import EcosystemDashboard from "@/pages/ecosystem-dashboard";
import EcosystemManager from "@/pages/ecosystem-manager";
import FarmTypeSelection from "@/components/farm-type-selection";

import ModeSelection from "@/components/mode-selection";
import TermsConsent from "@/components/terms-consent";
import AuthScreen from "@/components/auth-screen";
import { useUserPreferences } from "@/hooks/useUserPreferences";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/pest-detection" component={PestDetection} />
      <Route path="/expense-tracker" component={ExpenseTracker} />
      <Route path="/expenses" component={ExpenseTracker} />
      <Route path="/subscription" component={SubscriptionPage} />
      <Route path="/marketplace" component={Marketplace} />
      <Route path="/marketplace/post" component={MarketplacePost} />
      <Route path="/marketplace/advanced" component={MarketplaceAdvanced} />
      <Route path="/profile" component={UserProfile} />
      <Route path="/financial-advisor" component={FinancialAdvisor} />
      <Route path="/crop-advisor" component={CropAdvisor} />
      <Route path="/weather-analysis" component={WeatherAnalysis} />
      <Route path="/commodity-markets" component={CommodityMarkets} />
      <Route path="/settings" component={SettingsPage} />
      <Route path="/debug" component={DebugPage} />
      <Route path="/admin/discount-codes" component={AdminDiscountCodes} />
      <Route path="/admin/simple-discount" component={SimpleDiscountSetup} />
      <Route path="/admin/firewall" component={AdminFirewall} />
      <Route path="/ecosystem" component={EcosystemDashboard} />
      <Route path="/ecosystem/dashboard" component={EcosystemDashboard} />
      <Route path="/ecosystem/manager" component={EcosystemManager} />
      <Route path="/email-verification">
        {() => <EmailVerification mode="verify" email="" />}
      </Route>
      <Route path="/farm-selection">
        {() => <FarmTypeSelection onSelect={() => {}} />}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [userMode, setUserMode] = useState<'commercial' | 'home' | null>(null);
  const [showModeSelection, setShowModeSelection] = useState(false);
  const [showTermsConsent, setShowTermsConsent] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [appLoading, setAppLoading] = useState(true);
  const { currentUser, isLoading } = useUserPreferences();

  useEffect(() => {
    // App loading simulation
    const timer = setTimeout(() => {
      setAppLoading(false);
    }, 2500);
    
    if (isLoading) return () => clearTimeout(timer);

    const hasAcceptedTerms = localStorage.getItem('sproutos_terms_accepted');
    const isLoggedIn = localStorage.getItem('sproutos_logged_in');
    const isFirstTime = !localStorage.getItem('sproutos_app_opened');
    
    // Mark that the app has been opened at least once
    if (isFirstTime) {
      localStorage.setItem('sproutos_app_opened', 'true');
    }

    // Force first-time users through complete flow: Terms → Authentication → Farm Selection
    if (!hasAcceptedTerms) {
      setShowTermsConsent(true);
      setShowAuth(false);
      setShowModeSelection(false);
      setUserMode(null);
    } else if (!isLoggedIn || !currentUser) {
      setShowTermsConsent(false);
      setShowAuth(true);
      setShowModeSelection(false);
      setUserMode(null);
    } else {
      // User is authenticated - check if they need farm selection
      const savedMode = localStorage.getItem('sproutos_mode') as 'commercial' | 'home' | null;
      if (!savedMode) {
        setShowTermsConsent(false);
        setShowAuth(false);
        setShowModeSelection(true);
        setUserMode(null);
      } else {
        // User is fully set up - show main app
        setShowTermsConsent(false);
        setShowAuth(false);
        setShowModeSelection(false);
        setUserMode(savedMode);
      }
    }
    
    return () => clearTimeout(timer);
  }, [isLoading, currentUser]);

  // DEVELOPER MODE: Skip all auth screens and go straight to app
  const devMode = true;
  
  if (devMode && !appLoading) {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <div className="min-h-screen bg-earth-light">
            <Toaster />
            <Router />
          </div>
        </TooltipProvider>
      </QueryClientProvider>
    );
  }

  if (appLoading) {
    return <LoadingScreen />;
  }

  const handleTermsAccept = () => {
    localStorage.setItem('sproutos_terms_accepted', 'true');
    setShowTermsConsent(false);
    // Always require authentication after terms for first-time users
    setShowAuth(true);
  };

  const handleAuthSuccess = (userData: any) => {
    setShowAuth(false);
    
    // Check if user already has a farm type preference
    const existingMode = localStorage.getItem('sproutos_mode');
    if (existingMode) {
      // Returning user - go straight to app
      setUserMode(existingMode as 'commercial' | 'home');
    } else {
      // New user - show farm type selection
      setShowModeSelection(true);
    }
  };

  const handleModeSelect = (mode: 'commercial' | 'home') => {
    setUserMode(mode);
    setShowModeSelection(false);
    localStorage.setItem('sproutos_mode', mode);
    localStorage.setItem('sproutos_onboarding_complete', 'true');
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-earth-light">
          <Toaster />
          {showTermsConsent && (
            <TermsConsent onAccept={handleTermsAccept} />
          )}
          {showAuth && (
            <AuthScreen onAuthSuccess={handleAuthSuccess} />
          )}
          {showModeSelection && (
            <ModeSelection onModeSelect={handleModeSelect} />
          )}
          {!showTermsConsent && !showAuth && !showModeSelection && <Router />}
        </div>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
