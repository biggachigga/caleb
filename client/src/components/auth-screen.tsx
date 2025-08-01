import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Sprout, Mail, Lock, User, MapPin, Phone, Globe } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { LanguageSelector } from "@/components/language-selector";
import { useLanguageSelection } from "@/hooks/useLanguageSelection";
import { useMicroInteractions } from "@/hooks/useMicroInteractions";

interface AuthScreenProps {
  onAuthSuccess: (userData: any) => void;
}

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [activeTab, setActiveTab] = useState("signup");
  const [isLoading, setIsLoading] = useState(false);
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const { toast } = useToast();
  const { selectedLanguage, getTranslation } = useLanguageSelection();
  const { buttonClickAnimation, successAnimation } = useMicroInteractions();

  // Login form state
  const [loginData, setLoginData] = useState({
    email: "",
    password: ""
  });

  // Signup form state
  const [signupData, setSignupData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    location: "",
    farmType: "",
    experience: "",
    interests: "",
    goals: ""
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Check if user exists in localStorage (demo authentication)
      const savedUsers = JSON.parse(localStorage.getItem('sproutos_users') || '[]');
      const user = savedUsers.find((u: any) => 
        u.email === loginData.email && u.password === loginData.password
      );

      if (user) {
        // Save current user session
        localStorage.setItem('sproutos_current_user', JSON.stringify(user));
        localStorage.setItem('sproutos_logged_in', 'true');
        
        toast({
          title: "Welcome back!",
          description: `Good to see you again, ${user.firstName}!`,
        });

        onAuthSuccess(user);
      } else {
        toast({
          title: "Login Failed",
          description: "Invalid email or password. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Login Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Validate passwords match
      if (signupData.password !== signupData.confirmPassword) {
        toast({
          title: "Password Mismatch",
          description: "Passwords do not match. Please try again.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      // Check password strength
      if (signupData.password.length < 6) {
        toast({
          title: "Weak Password",
          description: "Password must be at least 6 characters long.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }

      // Generate unique user ID
      const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const newUser = {
        id: userId,
        ...signupData,
        signupDate: new Date().toISOString(),
        preferences: {
          farmType: signupData.farmType,
          experience: signupData.experience,
          interests: signupData.interests.split(',').map(i => i.trim()).filter(Boolean),
          goals: signupData.goals
        },
        activityHistory: [],
        learningProfile: {
          topicsViewed: [],
          featuresUsed: [],
          preferences: []
        }
      };

      // Save to localStorage (demo storage)
      const savedUsers = JSON.parse(localStorage.getItem('sproutos_users') || '[]');
      savedUsers.push(newUser);
      localStorage.setItem('sproutos_users', JSON.stringify(savedUsers));
      
      // Set current user session
      localStorage.setItem('sproutos_current_user', JSON.stringify(newUser));
      localStorage.setItem('sproutos_logged_in', 'true');

      toast({
        title: "Account Created!",
        description: "Welcome to AgroIntel! Your preferences have been saved.",
      });

      onAuthSuccess(newUser);
    } catch (error) {
      toast({
        title: "Signup Failed",
        description: "Please try again or contact support.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50 flex items-center justify-center p-4 pb-8">
      <Card className="w-full max-w-2xl shadow-2xl border-2 border-green-200 my-4">
        <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-white/20 p-3 rounded-full">
              <Sprout className="w-8 h-8" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold">SproutOS</CardTitle>
          <p className="text-green-100 text-lg">Smart Growing Operating System</p>
        </CardHeader>
        
        <CardContent className="p-4 md:p-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="signup">Create Account</TabsTrigger>
              <TabsTrigger value="login">Sign In</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login" className="space-y-6">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800">Welcome Back</h3>
                <p className="text-gray-600">Sign in to access your farming dashboard</p>
              </div>
              
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label htmlFor="login-email" className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email Address
                  </Label>
                  <Input
                    id="login-email"
                    type="email"
                    value={loginData.email}
                    onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="your.email@example.com"
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="login-password" className="flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    Password
                  </Label>
                  <Input
                    id="login-password"
                    type="password"
                    value={loginData.password}
                    onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                    placeholder="Enter your password"
                    required
                    className="mt-1"
                  />
                </div>

                <Button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white py-3 text-lg font-semibold shadow-lg"
                >
                  {isLoading ? "Signing In..." : "Sign In"}
                </Button>
              </form>
            </TabsContent>
            
            <TabsContent value="signup" className="space-y-6">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800">Welcome to AgroIntel!</h3>
                <p className="text-gray-600">Create your account to get started with smart farming</p>
                <div className="bg-green-50 p-3 rounded-lg mt-4 border border-green-200">
                  <p className="text-sm text-green-700 font-medium">
                    🚀 First time here? Sign up to access AI-powered crop advice, pest detection, and farming tools!
                  </p>
                </div>
              </div>
              
              <form onSubmit={handleSignup} className="space-y-4 pb-4">
                {/* Personal Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      value={signupData.firstName}
                      onChange={(e) => setSignupData(prev => ({ ...prev, firstName: e.target.value }))}
                      placeholder="First name"
                      required
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      value={signupData.lastName}
                      onChange={(e) => setSignupData(prev => ({ ...prev, lastName: e.target.value }))}
                      placeholder="Last name"
                      required
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="signup-email" className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email Address *
                  </Label>
                  <Input
                    id="signup-email"
                    type="email"
                    value={signupData.email}
                    onChange={(e) => setSignupData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="your.email@example.com"
                    required
                    className="mt-1"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="signup-password">Password *</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      value={signupData.password}
                      onChange={(e) => setSignupData(prev => ({ ...prev, password: e.target.value }))}
                      placeholder="At least 6 characters"
                      required
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="confirm-password">Confirm Password *</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      value={signupData.confirmPassword}
                      onChange={(e) => setSignupData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      placeholder="Repeat password"
                      required
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="location" className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    Location *
                  </Label>
                  <Input
                    id="location"
                    value={signupData.location}
                    onChange={(e) => setSignupData(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="City, State/Province, Country"
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="farmType">Primary Farming Interest *</Label>
                  <Select value={signupData.farmType} onValueChange={(value) => setSignupData(prev => ({ ...prev, farmType: value }))}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select your farming type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="grain-crops">Grain Crops</SelectItem>
                      <SelectItem value="vegetable-crops">Vegetable Crops</SelectItem>
                      <SelectItem value="fruit-crops">Fruit Crops</SelectItem>
                      <SelectItem value="specialty-crops">Specialty Crops</SelectItem>
                      <SelectItem value="livestock">Livestock</SelectItem>
                      <SelectItem value="dairy">Dairy</SelectItem>
                      <SelectItem value="orchard">Orchard</SelectItem>
                      <SelectItem value="vineyard">Vineyard</SelectItem>
                      <SelectItem value="home-garden">Home Garden</SelectItem>
                      <SelectItem value="household-plants">Household Plants</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="experience">Experience Level</Label>
                  <Select value={signupData.experience} onValueChange={(value) => setSignupData(prev => ({ ...prev, experience: value }))}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select your experience" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner (0-2 years)</SelectItem>
                      <SelectItem value="intermediate">Intermediate (3-10 years)</SelectItem>
                      <SelectItem value="experienced">Experienced (10+ years)</SelectItem>
                      <SelectItem value="expert">Expert/Professional</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="interests">Areas of Interest (comma-separated)</Label>
                  <Input
                    id="interests"
                    value={signupData.interests}
                    onChange={(e) => setSignupData(prev => ({ ...prev, interests: e.target.value }))}
                    placeholder="e.g., organic farming, pest control, irrigation, soil health"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="goals">Your Goals with AgroIntel</Label>
                  <Textarea
                    id="goals"
                    value={signupData.goals}
                    onChange={(e) => setSignupData(prev => ({ ...prev, goals: e.target.value }))}
                    placeholder="Tell us what you hope to achieve..."
                    className="mt-1 min-h-[80px]"
                  />
                </div>

                <div className="pt-4 pb-2">
                  <Button 
                    type="submit" 
                    disabled={isLoading || !signupData.firstName || !signupData.lastName || !signupData.email || !signupData.password || !signupData.location || !signupData.farmType}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 text-white py-4 text-lg font-semibold shadow-lg rounded-lg transition-all duration-200"
                    size="lg"
                  >
                    {isLoading ? "Creating Account..." : "Create My Account"}
                  </Button>
                  
                  {/* Progress indicator for mobile */}
                  <div className="mt-3 text-center">
                    <p className="text-sm text-gray-600">
                      Fill required fields (*) to continue
                    </p>
                    <div className="flex justify-center mt-2 space-x-1">
                      <div className={`w-2 h-2 rounded-full ${signupData.firstName && signupData.lastName ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                      <div className={`w-2 h-2 rounded-full ${signupData.email ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                      <div className={`w-2 h-2 rounded-full ${signupData.password && signupData.confirmPassword ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                      <div className={`w-2 h-2 rounded-full ${signupData.location ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                      <div className={`w-2 h-2 rounded-full ${signupData.farmType ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                    </div>
                  </div>
                </div>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}