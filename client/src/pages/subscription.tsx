import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Check, Star, Zap, Crown, ArrowLeft } from "lucide-react";
import BottomNavigation from "@/components/bottom-navigation";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { useUserPreferences } from "@/hooks/useUserPreferences";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const SubscribeForm = ({ onSuccess }: { onSuccess: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin + '/subscription?success=true',
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
      setIsLoading(false);
    } else {
      // Success is handled by the return_url
      toast({
        title: "Payment Successful",
        description: "Welcome to AgroIntel Premium!",
      });
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button 
        type="submit" 
        disabled={!stripe || isLoading}
        className="w-full bg-primary hover:bg-secondary text-white"
      >
        {isLoading ? "Processing..." : "Subscribe to Premium"}
      </Button>
    </form>
  );
};

export default function SubscriptionPage() {
  const [showPayment, setShowPayment] = useState(false);
  const [clientSecret, setClientSecret] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { currentUser, subscribeToPremium } = useUserPreferences();
  
  // Check if user already has premium
  const hasPremium = currentUser?.subscription?.isPremium || false;

  // Check for success parameter in URL
  useState(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('success') === 'true') {
      subscribeToPremium();
      toast({
        title: "Welcome to Premium!",
        description: "Your subscription is now active. Enjoy all premium features!",
        duration: 5000,
      });
      // Clean up URL
      window.history.replaceState({}, document.title, '/subscription');
      setTimeout(() => setLocation('/'), 2000);
    }
  });

  const handleTestSubscribe = () => {
    subscribeToPremium();
    toast({
      title: "Welcome to Premium!",
      description: "You now have access to all premium features.",
      duration: 3000,
    });
    setTimeout(() => setLocation('/'), 1000);
  };

  const handleUpgrade = async () => {
    try {
      const response = await fetch('/api/create-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId: 'demo-user' }),
      });

      if (!response.ok) {
        throw new Error('Failed to create subscription');
      }

      const data = await response.json();
      setClientSecret(data.clientSecret);
      setShowPayment(true);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to initialize payment. Please try again.",
        variant: "destructive",
      });
    }
  };

  const premiumFeatures = [
    {
      icon: <Zap className="w-5 h-5" />,
      title: "Advanced AI Analysis",
      description: "Get detailed soil analysis, weather integration, and personalized crop rotation recommendations"
    },
    {
      icon: <Star className="w-5 h-5" />,
      title: "Priority Pest Detection",
      description: "Faster processing and more accurate pest identification with treatment severity levels"
    },
    {
      icon: <Crown className="w-5 h-5" />,
      title: "Enhanced Budget Insights",
      description: "Advanced financial analytics, profit forecasting, and market trend analysis"
    }
  ];

  const freeFeatures = [
    "Basic crop recommendations",
    "Simple pest detection",
    "Basic expense tracking",
    "Standard AI responses"
  ];

  const premiumPlan = [
    "Everything in Free",
    "Advanced AI analysis with weather data",
    "Priority pest detection processing",
    "Enhanced budget insights & forecasting",
    "Detailed soil & crop rotation advice",
    "Market trend analysis",
    "Priority customer support"
  ];

  if (showPayment && clientSecret) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="bg-gradient-to-r from-primary to-secondary text-white shadow-lg sticky top-0 z-40">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowPayment(false)}
                className="text-white hover:bg-white/20"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <h1 className="text-xl font-bold">Complete Your Subscription</h1>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-6 pb-24">
          <Card>
            <CardHeader>
              <CardTitle>Upgrade to AgroAI Premium</CardTitle>
              <p className="text-gray-600">$19.99/month - Cancel anytime</p>
            </CardHeader>
            <CardContent>
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <SubscribeForm onSuccess={() => setLocation('/')} />
              </Elements>
            </CardContent>
          </Card>
        </main>

        <BottomNavigation />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-primary to-secondary text-white shadow-lg sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => setLocation('/')}
              className="text-white hover:bg-white/20"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-xl font-bold">Subscription Plans</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 pb-24">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            Unlock Advanced AI Farming Features
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Get more detailed recommendations, faster processing, and advanced analytics to maximize your farming success.
          </p>
        </div>

        {/* Premium Features Highlight */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {premiumFeatures.map((feature, index) => (
            <Card key={index} className="text-center">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Pricing Plans */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* Free Plan */}
          <Card className="relative">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Free Plan
                <Badge variant="secondary">Current</Badge>
              </CardTitle>
              <div className="text-3xl font-bold">$0<span className="text-lg text-gray-500">/month</span></div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 mb-6">
                {freeFeatures.map((feature, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-green-500" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button disabled className="w-full" variant="outline">
                Current Plan
              </Button>
            </CardContent>
          </Card>

          {/* Premium Plan */}
          <Card className="relative border-primary border-2">
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <Badge className="bg-primary text-white">Most Popular</Badge>
            </div>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Premium Plan
                <Crown className="w-5 h-5 text-primary" />
              </CardTitle>
              <div className="text-3xl font-bold">$19.99<span className="text-lg text-gray-500">/month</span></div>
              <p className="text-sm text-gray-600">Cancel anytime</p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 mb-6">
                {premiumPlan.map((feature, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-green-500" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              {hasPremium ? (
                <div className="w-full bg-green-100 border border-green-300 rounded-lg p-3 text-center">
                  <div className="flex items-center justify-center gap-2 text-green-700">
                    <Check className="w-5 h-5" />
                    <span className="font-semibold">Premium Active</span>
                  </div>
                  <p className="text-sm text-green-600 mt-1">You have access to all premium features</p>
                </div>
              ) : (
                <Button 
                  onClick={handleTestSubscribe}
                  className="w-full premium-button text-white"
                >
                  Upgrade to Premium (Demo)
                </Button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* FAQ Section */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">Can I cancel anytime?</h4>
              <p className="text-sm text-gray-600">Yes, you can cancel your subscription at any time. You'll continue to have access to premium features until the end of your billing period.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">What's the difference between Free and Premium?</h4>
              <p className="text-sm text-gray-600">Premium includes advanced AI analysis with weather integration, priority processing, detailed financial insights, and priority support.</p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Is my payment information secure?</h4>
              <p className="text-sm text-gray-600">Yes, all payments are processed securely through Stripe, a trusted payment processor used by millions of businesses worldwide.</p>
            </div>
          </CardContent>
        </Card>
      </main>

      <BottomNavigation />
    </div>
  );
}