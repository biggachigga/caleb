import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Check, Star, Zap, Crown, ArrowLeft, Sparkles, Shield, TrendingUp, Loader2, Tag, Percent } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  const [, setLocation] = useLocation();
  const { subscribeToPremium } = useUserPreferences();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);

    try {
      // Check if this is a trial setup or regular payment
      const isTrialSetup = sessionStorage.getItem('isTrialSetup') === 'true';
      
      if (isTrialSetup) {
        // For trial setup, confirm the setup intent
        const { error } = await stripe.confirmSetup({
          elements,
          confirmParams: {
            return_url: window.location.origin + '/subscription?success=true',
          },
        });

        if (error) {
          toast({
            title: "Setup Failed",
            description: error.message,
            variant: "destructive",
          });
        } else {
          // Mark user as premium and redirect  
          subscribeToPremium();
          toast({
            title: "Welcome to SproutOS Premium!",
            description: "Your 2-week free trial has started. The page will refresh to apply changes.",
          });
          setTimeout(() => {
            window.location.href = '/';
          }, 2000);
        }
      } else {
        // For regular payment, confirm the payment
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
        } else {
          // Mark user as premium and redirect
          subscribeToPremium();
          toast({
            title: "Welcome to AgroIntel Premium!",
            description: "Your subscription is now active.",
          });
          setTimeout(() => setLocation('/'), 2000);
        }
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button 
        type="submit" 
        disabled={!stripe || isLoading}
        className="w-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-semibold py-4 text-lg shadow-lg transition-all duration-300"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Starting Your Free Trial...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5 mr-2" />
            Start 2-Week Free Trial
          </>
        )}
      </Button>
      <p className="text-center text-sm text-gray-500">
        No charges for 14 days. Cancel anytime during trial.
      </p>
    </form>
  );
};

export default function SubscriptionPage() {
  const [showPayment, setShowPayment] = useState(false);
  const [clientSecret, setClientSecret] = useState("");
  const [discountCode, setDiscountCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<{code: string, percent: number, amount?: number, stripeId?: string} | null>(null);
  const [discountError, setDiscountError] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { currentUser, subscribeToPremium, isPremiumUser } = useUserPreferences();

  // Redirect premium users to home page
  if (isPremiumUser()) {
    setLocation('/');
    return null;
  }

  // Apply discount code
  const applyDiscountCode = async () => {
    if (!discountCode.trim()) {
      setDiscountError("Please enter a discount code");
      return;
    }
    
    setDiscountError("");
    console.log('Applying discount code:', discountCode.trim());
    
    try {
      const response = await fetch('/api/validate-discount', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: discountCode.trim().toUpperCase() }),
      });

      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', data);
      
      if (!response.ok) {
        setDiscountError(data.message || "Invalid discount code");
        toast({
          title: "Invalid Code",
          description: data.message || "Please check your discount code and try again",
          variant: "destructive",
        });
        return;
      }

      if (data.valid) {
        setAppliedDiscount({
          code: data.code,
          percent: data.discountPercent,
          amount: data.discountAmount,
          stripeId: data.stripeId // Store Stripe coupon ID for checkout
        });
        
        toast({
          title: "Discount Applied! 🎉",
          description: `${data.discountPercent}% off your subscription - ${data.description}`,
        });
        setDiscountCode(""); // Clear the input after successful application
      } else {
        setDiscountError("Invalid discount code");
        toast({
          title: "Invalid Code",
          description: "Please check your discount code and try again",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Discount validation error:', error);
      setDiscountError("Failed to validate discount code");
      toast({
        title: "Connection Error",
        description: "Unable to validate discount code. Please try again.",
        variant: "destructive",
      });
    }
  };

  const removeDiscount = () => {
    setAppliedDiscount(null);
    setDiscountCode("");
    setDiscountError("");
  };

  const handleUpgrade = async () => {
    try {
      const requestBody: any = { userId: 'demo-user' };
      if (appliedDiscount) {
        requestBody.discountCode = appliedDiscount.code;
      }
      
      const response = await fetch('/api/create-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error('Failed to create subscription');
      }

      const data = await response.json();
      console.log('Subscription response:', data);
      
      // Handle 100% off case - no payment needed
      if (data.isFree && !data.clientSecret) {
        // Mark user as premium subscriber
        console.log('Activating premium subscription for user...');
        subscribeToPremium();
        console.log('Premium subscription activated successfully');
        
        toast({
          title: "Welcome to SproutOS Premium!",
          description: "Your free premium subscription is now active! The page will refresh to apply changes.",
          duration: 5000,
        });
        // Force page refresh to ensure premium status is recognized
        setTimeout(() => {
          window.location.href = '/';
        }, 2000);
        return;
      }
      
      if (!data.clientSecret) {
        throw new Error('No client secret received from server');
      }
      
      setClientSecret(data.clientSecret);
      // Store trial setup info for payment form
      sessionStorage.setItem('isTrialSetup', data.isTrialSetup ? 'true' : 'false');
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
      icon: <Zap className="w-6 h-6" />,
      title: "⚡ Lightning Fast AI",
      description: "Premium DeepSeek R1 models deliver ultra-fast responses with advanced reasoning capabilities",
      highlight: "5x faster"
    },
    {
      icon: <Star className="w-6 h-6" />,
      title: "Priority Pest Detection",
      description: "Real-time pest identification with treatment severity levels and prevention strategies",
      highlight: "< 2 sec processing"
    },
    {
      icon: <Crown className="w-6 h-6" />,
      title: "Financial Intelligence",
      description: "Advanced profit forecasting, cost optimization, and personalized investment recommendations",
      highlight: "Avg 23% ROI boost"
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: "Risk Management",
      description: "Weather alerts, crop insurance guidance, and disaster recovery planning",
      highlight: "24/7 monitoring"
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: "Market Analytics",
      description: "Real-time commodity prices, demand forecasting, and optimal selling windows",
      highlight: "Live market data"
    },
    {
      icon: <Sparkles className="w-6 h-6" />,
      title: "Premium Support",
      description: "Direct access to agricultural experts and priority customer support",
      highlight: "Expert consultations"
    }
  ];

  if (showPayment && clientSecret) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50">
        <header className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 text-white shadow-2xl">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPayment(false)}
                className="text-white hover:bg-white/20"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold">Complete Your Upgrade</h1>
                <p className="text-green-100 text-sm">Start your premium farming journey</p>
              </div>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8 pb-24">
          <div className="max-w-md mx-auto">
            <Card className="border-2 border-emerald-200 shadow-2xl">
              <CardHeader className="text-center bg-gradient-to-br from-emerald-50 to-green-50">
                <div className="mx-auto w-16 h-16 bg-gradient-to-r from-emerald-500 to-green-500 rounded-full flex items-center justify-center mb-4">
                  <Crown className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl text-emerald-800">SproutOS Premium</CardTitle>
                <div className="mt-4">
                  <Badge className="bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-800 px-6 py-2 text-sm font-semibold">
                    🎉 2 Weeks FREE Trial
                  </Badge>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-emerald-800">$15</span>
                    <span className="text-gray-600 ml-2">per month after trial</span>
                  </div>
                  <p className="text-sm text-emerald-600 font-medium mt-2">Cancel anytime during trial</p>
                </div>
              </CardHeader>
              <CardContent className="p-8">
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <SubscribeForm onSuccess={() => setLocation('/')} />
                </Elements>
              </CardContent>
            </Card>
          </div>
        </main>

        <BottomNavigation />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50">
      {/* Premium Header */}
      <header className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 text-white shadow-2xl sticky top-0 z-40">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation('/')}
                className="text-white hover:bg-white/20 transition-all duration-300"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold tracking-wide">AgroIntel Premium</h1>
                <p className="text-green-100 text-sm">⚡ Powered by DeepSeek R1 - 3x Faster AI</p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full">
              <Crown className="w-5 h-5 text-yellow-300" />
              <span className="font-semibold">Premium Plans</span>
            </div>
          </div>
        </div>
      </header>

      {/* DeepSeek R1 Advertisement Banner */}
      <section className="bg-gradient-to-r from-purple-600 via-blue-600 to-emerald-600 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center text-white">
            <div className="flex items-center justify-center gap-3 mb-3">
              <Zap className="w-8 h-8 text-yellow-300" />
              <h3 className="text-3xl font-bold">Now Powered by DeepSeek R1</h3>
              <Zap className="w-8 h-8 text-yellow-300" />
            </div>
            <p className="text-xl font-medium text-blue-100 mb-4">
              The world's fastest AI reasoning model - 3x faster responses than standard AI
            </p>
            <div className="flex items-center justify-center gap-6 text-lg">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-300" />
                <span>Advanced Reasoning</span>
              </div>
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-yellow-300" />
                <span>Premium Models</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-yellow-300" />
                <span>Lightning Fast</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/10 to-green-600/10"></div>
        <div className="container mx-auto px-4 text-center relative">
          <div className="max-w-4xl mx-auto">
            <Badge className="bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-800 px-6 py-3 text-lg font-bold mb-6 shadow-lg">
              🎉 Limited Time: 2 Weeks FREE Trial
            </Badge>
            <h2 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
              ⚡ Get Lightning-Fast 
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-green-600"> DeepSeek R1</span>
            </h2>
            <p className="text-xl text-gray-700 mb-8 leading-relaxed">
              Upgrade to premium DeepSeek R1 distill models - the fastest AI for farming with advanced reasoning capabilities. Get responses in seconds, not minutes.
            </p>
            
            {/* Pricing Card */}
            <div className="max-w-md mx-auto mb-12">
              <Card className="border-4 border-emerald-300 shadow-2xl interactive-card">
                <CardContent className="p-8 text-center bg-gradient-to-br from-white to-emerald-50">
                  <div className="mb-6">
                    <div className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-green-500 text-white px-4 py-2 rounded-full text-sm font-bold mb-4">
                      <Sparkles className="w-4 h-4" />
                      MOST POPULAR
                    </div>
                    <div className="text-6xl font-bold text-emerald-800 mb-2">$15</div>
                    <div className="text-gray-600 text-lg">per month after trial</div>
                    <div className="text-emerald-600 font-semibold text-lg mt-2">First 14 days FREE</div>
                  </div>
                  
                  {/* Discount Code Section */}
                  {!appliedDiscount ? (
                    <div className="mb-6 p-4 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-lg border border-orange-200">
                      <div className="flex items-center gap-2 mb-3">
                        <Tag className="w-4 h-4 text-orange-600" />
                        <span className="text-sm font-medium text-orange-800">Have a discount code?</span>
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter discount code"
                          value={discountCode}
                          onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                          className="flex-1 text-sm border-orange-200 focus:border-orange-400 smooth-input"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              applyDiscountCode();
                            }
                          }}
                        />
                        <Button 
                          onClick={applyDiscountCode}
                          variant="outline"
                          size="sm"
                          className="border-orange-300 text-orange-700 hover:bg-orange-100 smooth-button"
                        >
                          <Percent className="w-3 h-3 mr-1" />
                          Apply
                        </Button>
                      </div>
                      {discountError && (
                        <p className="text-xs text-red-600 mt-2">{discountError}</p>
                      )}
                    </div>
                  ) : (
                    <div className="mb-6 p-4 bg-green-100 rounded-lg border border-green-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Percent className="w-4 h-4 text-green-600" />
                          <span className="font-bold text-green-800">{appliedDiscount.code}</span>
                          <span className="text-green-600 text-sm">({appliedDiscount.percent}% off)</span>
                        </div>
                        <Button 
                          onClick={removeDiscount}
                          variant="ghost"
                          size="sm"
                          className="text-green-700 hover:text-red-600 text-xs"
                        >
                          Remove
                        </Button>
                      </div>
                      <div className="mt-2">
                        <span className="text-sm line-through text-gray-500">$15/month</span>
                        <span className="text-lg font-bold text-green-600 ml-2">
                          ${Math.round(15 * (1 - appliedDiscount.percent / 100))}/month
                        </span>
                      </div>
                    </div>
                  )}

                  {isPremiumUser() ? (
                    <div className="w-full bg-green-100 border border-green-300 rounded-lg p-4 text-center">
                      <div className="flex items-center justify-center gap-2 text-green-700">
                        <Check className="w-5 h-5" />
                        <span className="font-semibold">Premium Active</span>
                      </div>
                      <p className="text-sm text-green-600 mt-1">You're already using DeepSeek R1 models</p>
                    </div>
                  ) : (
                    <Button 
                      onClick={handleUpgrade}
                      className="w-full bg-gradient-to-r from-purple-600 via-blue-600 to-emerald-600 hover:from-purple-700 hover:via-blue-700 hover:to-emerald-700 text-white font-bold py-4 text-lg shadow-xl premium-button"
                    >
                      <Zap className="w-5 h-5 mr-2" />
                      Upgrade to DeepSeek R1
                    </Button>
                  )}
                  
                  <p className="text-sm text-gray-500 mt-4">
                    Cancel anytime • No setup fees • 30-day money-back guarantee
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Premium Features */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-gray-900 mb-4">Premium Features</h3>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Everything in the free plan, plus lightning-fast DeepSeek R1 models with advanced reasoning for professional farmers
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
            {premiumFeatures.map((feature, index) => (
              <Card key={index} className="border-2 border-gray-200 hover:border-emerald-300 shadow-lg interactive-card">
                <CardContent className="p-8">
                  <div className="flex items-center justify-between mb-4">
                    <div className="bg-gradient-to-r from-emerald-500 to-green-500 p-3 rounded-xl text-white">
                      {feature.icon}
                    </div>
                    <Badge className="bg-emerald-100 text-emerald-800 font-semibold">
                      {feature.highlight}
                    </Badge>
                  </div>
                  <h4 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h4>
                  <p className="text-gray-700 leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-16 bg-gradient-to-br from-gray-50 to-emerald-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-4xl font-bold text-center text-gray-900 mb-12">Choose Your Plan</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Free Plan */}
              <Card className="border-2 border-gray-200 shadow-lg">
                <CardHeader className="text-center bg-gray-50">
                  <CardTitle className="text-2xl text-gray-800">Free Plan</CardTitle>
                  <div className="text-4xl font-bold text-gray-800 mt-4">$0</div>
                  <div className="text-gray-600">Forever free</div>
                </CardHeader>
                <CardContent className="p-8">
                  <ul className="space-y-4">
                    <li className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-green-500" />
                      <span>Basic crop recommendations</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-green-500" />
                      <span>Simple pest detection</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-green-500" />
                      <span>Basic expense tracking</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-green-500" />
                      <span>Community marketplace access</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              {/* Premium Plan */}
              <Card className="border-4 border-emerald-400 shadow-2xl relative">
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-gradient-to-r from-emerald-500 to-green-500 text-white px-6 py-2 text-sm font-bold">
                    RECOMMENDED
                  </Badge>
                </div>
                <CardHeader className="text-center bg-gradient-to-br from-emerald-50 to-green-50">
                  <CardTitle className="text-2xl text-emerald-800">Premium Plan</CardTitle>
                  <div className="text-4xl font-bold text-emerald-800 mt-4">$15</div>
                  <div className="text-emerald-600">per month</div>
                  <div className="text-sm text-emerald-600 font-semibold mt-2">14-day free trial</div>
                </CardHeader>
                <CardContent className="p-8">
                  <ul className="space-y-4">
                    <li className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-emerald-500" />
                      <span className="font-semibold">Everything in Free, plus:</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <Crown className="w-5 h-5 text-emerald-500" />
                      <span>Advanced AI crop analysis</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <Crown className="w-5 h-5 text-emerald-500" />
                      <span>Priority pest detection</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <Crown className="w-5 h-5 text-emerald-500" />
                      <span>Financial intelligence & forecasting</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <Crown className="w-5 h-5 text-emerald-500" />
                      <span>Weather risk management</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <Crown className="w-5 h-5 text-emerald-500" />
                      <span>Real-time market analytics</span>
                    </li>
                    <li className="flex items-center gap-3">
                      <Crown className="w-5 h-5 text-emerald-500" />
                      <span>Premium expert support</span>
                    </li>
                  </ul>
                  
                  {isPremiumUser() ? (
                    <div className="w-full mt-8 bg-green-100 border border-green-300 rounded-lg p-3 text-center">
                      <div className="flex items-center justify-center gap-2 text-green-700">
                        <Check className="w-5 h-5" />
                        <span className="font-semibold">Premium Active</span>
                      </div>
                      <p className="text-sm text-green-600 mt-1">You have access to all premium features</p>
                    </div>
                  ) : (
                    <Button 
                      onClick={handleUpgrade}
                      className="w-full mt-8 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-bold py-4 text-lg"
                    >
                      <Sparkles className="w-5 h-5 mr-2" />
                      Start Free Trial
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <BottomNavigation />
    </div>
  );
}