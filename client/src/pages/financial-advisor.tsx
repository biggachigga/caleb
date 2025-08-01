import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, DollarSign, Target, PieChart, Lightbulb, Calculator, Loader2, AlertTriangle, ArrowLeft } from "lucide-react";
import BottomNavigation from "@/components/bottom-navigation";
import { useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import PremiumLockModal from "@/components/premium-lock-modal";

interface FinancialPlan {
  monthlyBudget: number;
  currentIncome: number;
  expectedExpenses: number;
  savingsGoal: number;
  riskTolerance: 'low' | 'medium' | 'high';
  timeHorizon: number; // months
  farmType: 'commercial' | 'home';
}

interface FinancialAdvice {
  budgetRecommendation: string;
  savingsStrategy: string;
  investmentAdvice: string;
  riskAssessment: string;
  monthlyPlan: {
    income: number;
    expenses: number;
    savings: number;
    emergency: number;
    investment: number;
  };
  priority: 'low' | 'medium' | 'high';
}

export default function FinancialAdvisor() {
  const [, setLocation] = useLocation();
  const { isPremiumUser } = useUserPreferences();
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const isUserPremium = isPremiumUser();
  
  const [userMode, setUserMode] = useState<'commercial' | 'home'>('commercial');
  const [formData, setFormData] = useState({
    monthlyBudget: "",
    currentIncome: "",
    expectedExpenses: "",
    savingsGoal: "",
    riskTolerance: "",
    timeHorizon: "",
  });
  const [advice, setAdvice] = useState<FinancialAdvice | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const savedMode = localStorage.getItem('sproutos_mode') as 'commercial' | 'home' | null;
    if (savedMode) {
      setUserMode(savedMode);
    }
  }, []);

  // Get financial advice mutation
  const advisorMutation = useMutation({
    mutationFn: async (planData: FinancialPlan) => {
      const response = await apiRequest("POST", "/api/financial-advisor", planData);
      return response.json();
    },
    onSuccess: (data) => {
      setAdvice(data.advice);
      toast({
        title: "Financial Plan Ready",
        description: "Your personalized financial advice is ready!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check premium status for advanced financial planning
    if (!isUserPremium) {
      setShowPremiumModal(true);
      return;
    }
    
    if (!formData.monthlyBudget || !formData.currentIncome || !formData.riskTolerance) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const planData: FinancialPlan = {
      monthlyBudget: parseFloat(formData.monthlyBudget),
      currentIncome: parseFloat(formData.currentIncome),
      expectedExpenses: parseFloat(formData.expectedExpenses) || 0,
      savingsGoal: parseFloat(formData.savingsGoal) || 0,
      riskTolerance: formData.riskTolerance as 'low' | 'medium' | 'high',
      timeHorizon: parseInt(formData.timeHorizon) || 12,
      farmType: userMode,
    };

    advisorMutation.mutate(planData);
  };

  const calculateSavingsRate = () => {
    const income = parseFloat(formData.currentIncome) || 0;
    const expenses = parseFloat(formData.expectedExpenses) || 0;
    if (income <= 0) return 0;
    return Math.max(0, ((income - expenses) / income) * 100);
  };

  const savingsRate = calculateSavingsRate();
  const surplus = parseFloat(formData.currentIncome || "0") - parseFloat(formData.expectedExpenses || "0");

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-lg sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation('/')}
                className="text-white hover:bg-white/10 p-2"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-xl font-bold flex items-center gap-2">
                  <Calculator className="w-5 h-5" />
                  AI Financial Advisor
                </h1>
                <p className="text-sm opacity-90">Get personalized financial planning advice</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 pb-24">
        {/* Financial Planning Form */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Financial Planning Assessment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="currentIncome">Monthly Income ($) *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder={userMode === 'commercial' ? "15000" : "3000"}
                    value={formData.currentIncome}
                    onChange={(e) => setFormData(prev => ({ ...prev, currentIncome: e.target.value }))}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="expectedExpenses">Monthly Expenses ($)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder={userMode === 'commercial' ? "12000" : "2000"}
                    value={formData.expectedExpenses}
                    onChange={(e) => setFormData(prev => ({ ...prev, expectedExpenses: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="monthlyBudget">Desired Monthly Saving ($) *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder={userMode === 'commercial' ? "2000" : "500"}
                    value={formData.monthlyBudget}
                    onChange={(e) => setFormData(prev => ({ ...prev, monthlyBudget: e.target.value }))}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="savingsGoal">Long-term Savings Goal ($)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder={userMode === 'commercial' ? "100000" : "25000"}
                    value={formData.savingsGoal}
                    onChange={(e) => setFormData(prev => ({ ...prev, savingsGoal: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="riskTolerance">Risk Tolerance *</Label>
                  <Select 
                    value={formData.riskTolerance} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, riskTolerance: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select risk tolerance..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low (Conservative)</SelectItem>
                      <SelectItem value="medium">Medium (Moderate)</SelectItem>
                      <SelectItem value="high">High (Aggressive)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="timeHorizon">Planning Timeline (months)</Label>
                  <Select 
                    value={formData.timeHorizon} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, timeHorizon: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select timeline..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="6">6 months</SelectItem>
                      <SelectItem value="12">1 year</SelectItem>
                      <SelectItem value="24">2 years</SelectItem>
                      <SelectItem value="36">3 years</SelectItem>
                      <SelectItem value="60">5 years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                type="submit"
                disabled={advisorMutation.isPending}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {advisorMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing Your Finances...
                  </>
                ) : (
                  <>
                    <Calculator className="w-4 h-4 mr-2" />
                    Get Financial Advice
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Quick Financial Metrics */}
        {formData.currentIncome && formData.expectedExpenses && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Monthly Surplus</p>
                  <p className={`text-2xl font-bold ${surplus >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${surplus.toFixed(2)}
                  </p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Savings Rate</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {savingsRate.toFixed(1)}%
                  </p>
                  <Progress value={Math.min(100, savingsRate)} className="mt-2" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600">
                    {surplus < 0 ? 'Budget Alert' : 'Financial Health'}
                  </p>
                  <div className="text-2xl font-bold mt-1">
                    {surplus < 0 ? (
                      <AlertTriangle className="w-8 h-8 text-red-600 mx-auto" />
                    ) : savingsRate >= 20 ? (
                      <div className="text-green-600">Excellent</div>
                    ) : savingsRate >= 10 ? (
                      <div className="text-yellow-600">Good</div>
                    ) : (
                      <div className="text-orange-600">Fair</div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* AI Financial Advice */}
        {advice && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-yellow-500" />
                  AI Financial Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <TrendingUp className="w-4 h-4" />
                  <AlertDescription>
                    <strong>Budget Strategy:</strong> {advice.budgetRecommendation}
                  </AlertDescription>
                </Alert>
                
                <Alert>
                  <Target className="w-4 h-4" />
                  <AlertDescription>
                    <strong>Savings Plan:</strong> {advice.savingsStrategy}
                  </AlertDescription>
                </Alert>
                
                <Alert>
                  <PieChart className="w-4 h-4" />
                  <AlertDescription>
                    <strong>Investment Advice:</strong> {advice.investmentAdvice}
                  </AlertDescription>
                </Alert>
                
                <Alert>
                  <AlertTriangle className="w-4 h-4" />
                  <AlertDescription>
                    <strong>Risk Assessment:</strong> {advice.riskAssessment}
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>

            {/* Monthly Plan Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="w-5 h-5" />
                  Recommended Monthly Allocation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Income</span>
                    <span className="text-green-600 font-bold">${advice.monthlyPlan.income.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Expenses</span>
                    <span className="text-red-600 font-bold">-${advice.monthlyPlan.expenses.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Emergency Fund</span>
                    <span className="text-blue-600 font-bold">${advice.monthlyPlan.emergency.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Savings</span>
                    <span className="text-green-600 font-bold">${advice.monthlyPlan.savings.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Investment</span>
                    <span className="text-purple-600 font-bold">${advice.monthlyPlan.investment.toFixed(2)}</span>
                  </div>
                  <hr />
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Net Position</span>
                    <span className={advice.monthlyPlan.income - advice.monthlyPlan.expenses >= 0 ? 'text-green-600' : 'text-red-600'}>
                      ${(advice.monthlyPlan.income - advice.monthlyPlan.expenses).toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      <BottomNavigation />
      
      <PremiumLockModal 
        isOpen={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
        featureName="AI Financial Advisor"
      />
    </div>
  );
}