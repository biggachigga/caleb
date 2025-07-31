import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect } from "react";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import PestDetection from "@/pages/pest-detection";
import ExpenseTracker from "@/pages/expense-tracker";
import SubscriptionPage from "@/pages/subscription-premium";
import Marketplace from "@/pages/marketplace";
import FinancialAdvisor from "@/pages/financial-advisor";
import CropAdvisor from "@/pages/crop-advisor";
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
      <Route path="/expenses" component={ExpenseTracker} />
      <Route path="/subscription" component={SubscriptionPage} />
      <Route path="/marketplace" component={Marketplace} />
      <Route path="/financial-advisor" component={FinancialAdvisor} />
      <Route path="/crop-advisor" component={CropAdvisor} />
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
  const { currentUser, isLoading } = useUserPreferences();

  useEffect(() => {
    if (isLoading) return;

    const hasAcceptedTerms = localStorage.getItem('agroai_terms_accepted');
    const isLoggedIn = localStorage.getItem('agroai_logged_in');
    const savedMode = localStorage.getItem('agroai_mode') as 'commercial' | 'home' | null;
    const hasVisited = localStorage.getItem('agroai_visited');
    
    if (!hasAcceptedTerms) {
      setShowTermsConsent(true);
    } else if (!isLoggedIn || !currentUser) {
      setShowAuth(true);
    } else if (savedMode) {
      setUserMode(savedMode);
    } else if (!hasVisited) {
      setShowModeSelection(true);
    }
  }, [isLoading, currentUser]);

  const handleTermsAccept = () => {
    setShowTermsConsent(false);
    localStorage.setItem('agroai_terms_accepted', 'true');
    
    const isLoggedIn = localStorage.getItem('agroai_logged_in');
    if (!isLoggedIn || !currentUser) {
      setShowAuth(true);
    } else {
      const savedMode = localStorage.getItem('agroai_mode') as 'commercial' | 'home' | null;
      if (savedMode) {
        setUserMode(savedMode);
      } else {
        setShowModeSelection(true);
      }
    }
  };

  const handleAuthSuccess = (userData: any) => {
    setShowAuth(false);
    
    // Set farm mode based on user's farm type preference
    const farmTypeToMode = (farmType: string) => {
      if (farmType === 'home-garden' || farmType === 'household-plants') {
        return 'home';
      }
      return 'commercial';
    };

    const mode = farmTypeToMode(userData.farmType || userData.preferences?.farmType);
    setUserMode(mode);
    localStorage.setItem('agroai_mode', mode);
    localStorage.setItem('agroai_visited', 'true');
  };

  const handleModeSelect = (mode: 'commercial' | 'home') => {
    setUserMode(mode);
    setShowModeSelection(false);
    localStorage.setItem('agroai_mode', mode);
    localStorage.setItem('agroai_visited', 'true');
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
