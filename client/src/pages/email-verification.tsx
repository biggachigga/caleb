import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Mail, CheckCircle, Clock, AlertCircle, Send, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { emailVerificationSchema, signUpSchema, resendVerificationSchema } from "@shared/schema";
import type { EmailVerification, SignUp, ResendVerification } from "@shared/schema";

interface EmailVerificationPageProps {
  mode?: 'signup' | 'verify';
  email?: string;
}

export default function EmailVerificationPage({ mode = 'signup', email: initialEmail }: EmailVerificationPageProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentMode, setCurrentMode] = useState<'signup' | 'verify' | 'success'>(mode);
  const [userEmail, setUserEmail] = useState(initialEmail || '');
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Sign-up form
  const signUpForm = useForm<SignUp>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      wantsPromotionalEmails: false
    }
  });

  // Verification form
  const verificationForm = useForm<EmailVerification>({
    resolver: zodResolver(emailVerificationSchema),
    defaultValues: {
      email: userEmail,
      verificationCode: ''
    }
  });

  // Resend verification form
  const resendForm = useForm<ResendVerification>({
    resolver: zodResolver(resendVerificationSchema),
    defaultValues: {
      email: userEmail
    }
  });

  const handleSignUp = async (data: SignUp) => {
    setIsLoading(true);
    try {
      const response = await apiRequest('POST', '/api/signup-with-verification', data);
      
      setUserEmail(data.email);
      setCurrentMode('verify');
      
      toast({
        title: "Account Created!",
        description: `Verification code sent to ${data.email}. Please check your email.`,
      });
      
      // Update verification form with email
      verificationForm.setValue('email', data.email);
      
    } catch (error: any) {
      toast({
        title: "Sign-up Failed",
        description: error.message || "Failed to create account",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerification = async (data: EmailVerification) => {
    setIsLoading(true);
    try {
      const response = await apiRequest('POST', '/api/verify-email', data);
      
      setCurrentMode('success');
      
      toast({
        title: "Email Verified!",
        description: "Your account is now active. Welcome to AgroIntel!",
      });
      
      // Redirect to home after success
      setTimeout(() => {
        setLocation('/');
      }, 2000);
      
    } catch (error: any) {
      toast({
        title: "Verification Failed",
        description: error.message || "Invalid verification code",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0) return;
    
    setIsLoading(true);
    try {
      await apiRequest('POST', '/api/resend-verification', { email: userEmail });
      
      toast({
        title: "Code Sent",
        description: "New verification code sent to your email",
      });
      
      // Start countdown
      setCountdown(60);
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
    } catch (error: any) {
      toast({
        title: "Resend Failed",
        description: error.message || "Failed to resend verification code",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (currentMode === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-green-600">Email Verified!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">
              Your AgroIntel account is now active and ready to use.
            </p>
            <div className="space-y-2">
              <Badge variant="outline" className="text-green-600 border-green-200">
                Welcome to AgroIntel! 🌱
              </Badge>
              <p className="text-sm text-gray-500">
                Redirecting you to the platform...
              </p>
            </div>
            <Button onClick={() => setLocation('/')} className="w-full">
              Continue to AgroIntel
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (currentMode === 'verify') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <Mail className="w-8 h-8 text-blue-600" />
            </div>
            <CardTitle className="text-2xl font-bold">Verify Your Email</CardTitle>
            <p className="text-gray-600">
              We sent a 6-digit code to <strong>{userEmail}</strong>
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <Clock className="h-4 w-4" />
              <AlertDescription>
                Please check your email for the verification code. It expires in 10 minutes.
              </AlertDescription>
            </Alert>

            <form onSubmit={verificationForm.handleSubmit(handleVerification)} className="space-y-4">
              <div>
                <Label htmlFor="verificationCode">Verification Code</Label>
                <Input
                  id="verificationCode"
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                  className="text-center text-2xl font-mono tracking-widest"
                  {...verificationForm.register('verificationCode')}
                />
                {verificationForm.formState.errors.verificationCode && (
                  <p className="text-sm text-red-600 mt-1">
                    {verificationForm.formState.errors.verificationCode.message}
                  </p>
                )}
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Verifying..." : "Verify Email"}
              </Button>
            </form>

            <div className="text-center space-y-2">
              <p className="text-sm text-gray-600">Didn't receive the code?</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResendCode}
                disabled={countdown > 0 || isLoading}
              >
                {countdown > 0 ? (
                  <>Resend in {countdown}s</>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-1" />
                    Resend Code
                  </>
                )}
              </Button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentMode('signup')}
              className="w-full"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to Sign-up
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Sign-up mode
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-blue-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Join AgroIntel</CardTitle>
          <p className="text-gray-600">
            Create your account to access AI-powered farming insights
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={signUpForm.handleSubmit(handleSignUp)} className="space-y-4">
            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                placeholder="Choose a username"
                {...signUpForm.register('username')}
              />
              {signUpForm.formState.errors.username && (
                <p className="text-sm text-red-600 mt-1">
                  {signUpForm.formState.errors.username.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="your.email@example.com"
                {...signUpForm.register('email')}
              />
              {signUpForm.formState.errors.email && (
                <p className="text-sm text-red-600 mt-1">
                  {signUpForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Create a secure password"
                {...signUpForm.register('password')}
              />
              {signUpForm.formState.errors.password && (
                <p className="text-sm text-red-600 mt-1">
                  {signUpForm.formState.errors.password.message}
                </p>
              )}
            </div>

            <div className="flex items-start space-x-2">
              <Checkbox
                id="promotions"
                {...signUpForm.register('wantsPromotionalEmails')}
              />
              <div className="grid gap-1.5 leading-none">
                <Label
                  htmlFor="promotions"
                  className="text-sm font-normal leading-snug peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Send me promotional emails about new features, farming tips, and special offers
                </Label>
                <p className="text-xs text-gray-500">
                  You can unsubscribe at any time
                </p>
              </div>
            </div>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                By creating an account, you agree to receive a verification email and our Terms of Service.
              </AlertDescription>
            </Alert>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Creating Account..." : "Create Account & Send Verification"}
            </Button>
          </form>

          <div className="text-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/')}
            >
              Already have an account? Sign In
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}