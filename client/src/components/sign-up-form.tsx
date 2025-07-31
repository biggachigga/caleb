import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sprout, User, Mail, MapPin, Phone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SignUpFormProps {
  onComplete: () => void;
}

export default function SignUpForm({ onComplete }: SignUpFormProps) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    location: "",
    farmType: "",
    experience: "",
    goals: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Generate a unique user ID and save to localStorage
      const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Save user data to localStorage for demo purposes
      localStorage.setItem('agroai_user_id', userId);
      localStorage.setItem('agroai_user_data', JSON.stringify({
        ...formData,
        userId,
        signupDate: new Date().toISOString()
      }));
      localStorage.setItem('agroai_signed_up', 'true');

      toast({
        title: "Welcome to AgroIntel!",
        description: "Your account has been created successfully.",
      });

      setTimeout(() => {
        onComplete();
      }, 1500);

    } catch (error) {
      toast({
        title: "Sign-up Failed",
        description: "Please try again or contact support.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = formData.firstName && formData.lastName && formData.email && formData.location && formData.farmType;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-2xl border-2 border-green-200">
        <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-white/20 p-3 rounded-full">
              <Sprout className="w-8 h-8" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold">Join AgroIntel</CardTitle>
          <p className="text-green-100 text-lg">Create your farming intelligence account</p>
        </CardHeader>
        
        <CardContent className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <User className="w-5 h-5 text-green-600" />
                Personal Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    placeholder="Enter your first name"
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    placeholder="Enter your last name"
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email Address *
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="your.email@example.com"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Phone Number (Optional)
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="(555) 123-4567"
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="location" className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Location *
                </Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  placeholder="City, State/Province, Country"
                  className="mt-1"
                />
              </div>
            </div>

            {/* Farming Information */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <Sprout className="w-5 h-5 text-green-600" />
                Farming Background
              </h3>

              <div>
                <Label htmlFor="farmType">Primary Interest *</Label>
                <Select value={formData.farmType} onValueChange={(value) => handleInputChange('farmType', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select your farming interest" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="commercial-grain">Commercial - Grain Crops</SelectItem>
                    <SelectItem value="commercial-vegetable">Commercial - Vegetable Crops</SelectItem>
                    <SelectItem value="commercial-fruit">Commercial - Fruit Crops</SelectItem>
                    <SelectItem value="commercial-specialty">Commercial - Specialty Crops</SelectItem>
                    <SelectItem value="commercial-livestock">Commercial - Livestock</SelectItem>
                    <SelectItem value="commercial-dairy">Commercial - Dairy</SelectItem>
                    <SelectItem value="commercial-orchard">Commercial - Orchard</SelectItem>
                    <SelectItem value="commercial-vineyard">Commercial - Vineyard</SelectItem>
                    <SelectItem value="commercial-other">Commercial - Other</SelectItem>
                    <SelectItem value="home-garden">Home Gardening</SelectItem>
                    <SelectItem value="household-plants">Household Plants</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="experience">Experience Level</Label>
                <Select value={formData.experience} onValueChange={(value) => handleInputChange('experience', value)}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select your experience level" />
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
                <Label htmlFor="goals">Your Goals with AgroIntel (Optional)</Label>
                <Textarea
                  id="goals"
                  value={formData.goals}
                  onChange={(e) => handleInputChange('goals', e.target.value)}
                  placeholder="Tell us what you hope to achieve with our platform..."
                  className="mt-1 min-h-[80px]"
                />
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={!isFormValid || isSubmitting}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white py-3 text-lg font-semibold shadow-lg"
            >
              {isSubmitting ? "Creating Account..." : "Create My Account"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}