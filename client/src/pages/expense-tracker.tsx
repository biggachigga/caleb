import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { DollarSign, Plus, TrendingUp, Lightbulb, Loader2, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Expense {
  id: string;
  category: string;
  amount: number;
  description: string;
  createdAt: string;
}

interface BudgetInsight {
  category: string;
  insight: string;
  recommendation: string;
  priority: 'low' | 'medium' | 'high';
}

export default function ExpenseTracker() {
  const [userMode, setUserMode] = useState<'commercial' | 'home'>('commercial');
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState({
    category: "",
    amount: "",
    description: "",
    customCategory: "",
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    const savedMode = localStorage.getItem('sproutos_mode') as 'commercial' | 'home' | null;
    if (savedMode) {
      setUserMode(savedMode);
    }
  }, []);

  const currentMonth = new Date().getMonth() + 1; // Convert to 1-based month
  const currentYear = new Date().getFullYear();

  // Fetch expenses for current month
  const { data: expenses = [] } = useQuery<Expense[]>({
    queryKey: ['/api/expenses', 'demo-user', currentMonth, currentYear],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/expenses/demo-user/${currentMonth}/${currentYear}`);
      return response.json();
    }
  });

  // Add expense mutation
  const addExpenseMutation = useMutation({
    mutationFn: async (expenseData: any) => {
      const response = await apiRequest("POST", "/api/expenses", expenseData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/expenses'] });
      setFormData({ category: "", amount: "", description: "", customCategory: "" });
      toast({
        title: "Expense Added",
        description: "Your expense has been logged successfully.",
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

  // Generate insights mutation
  const insightsMutation = useMutation({
    mutationFn: async (expenseData: Array<{category: string, amount: number}>) => {
      const response = await apiRequest("POST", "/api/budget-insights", { 
        expenses: expenseData,
        farmType: localStorage.getItem('sproutos_farm_type') || 'general'
      });
      return response.json();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.category || !formData.amount) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    addExpenseMutation.mutate({
      category: formData.category === 'other' ? formData.customCategory : formData.category,
      amount: parseFloat(formData.amount),
      description: formData.description || null,
      userId: 'demo-user',
    });
  };

  const generateInsights = () => {
    const expenseData = expenses.map(e => ({
      category: e.category,
      amount: e.amount
    }));
    
    if (expenseData.length === 0) {
      toast({
        title: "No Data",
        description: "Add some expenses first to generate insights.",
        variant: "destructive",
      });
      return;
    }

    insightsMutation.mutate(expenseData);
  };

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  const expensesByCategory = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {} as Record<string, number>);

  const categories = userMode === 'commercial' 
    ? [
        { value: "seeds", label: "Seeds & Plants" },
        { value: "fertilizer", label: "Fertilizer" },
        { value: "equipment", label: "Equipment" },
        { value: "fuel", label: "Fuel" },
        { value: "labor", label: "Labor" },
        { value: "pesticides", label: "Pesticides" },
        { value: "maintenance", label: "Maintenance" },
        { value: "other", label: "Other" },
      ]
    : [
        { value: "seeds", label: "Seeds & Plants" },
        { value: "tools", label: "Tools" },
        { value: "fertilizer", label: "Fertilizer" },
        { value: "soil", label: "Soil & Compost" },
        { value: "containers", label: "Containers" },
        { value: "irrigation", label: "Watering Supplies" },
        { value: "other", label: "Other" },
      ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-gradient-to-r from-secondary to-amber-600 text-white shadow-lg sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation('/')}
                className="text-white hover:bg-white/20 p-2"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Budget & Expense Tracker
                </h1>
                <p className="text-sm opacity-90">Track expenses and get AI insights</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 pb-24">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">This Month</p>
                <p className="text-2xl font-bold text-gray-800">
                  ${totalExpenses.toFixed(2)}
                </p>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">Categories</p>
                <p className="text-2xl font-bold text-gray-800">
                  {Object.keys(expensesByCategory).length}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Add Expense Form */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Log New Expense</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category..." />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(cat => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {formData.category === 'other' && (
                    <Input
                      placeholder="Enter custom category..."
                      value={formData.customCategory}
                      onChange={(e) => setFormData(prev => ({ ...prev, customCategory: e.target.value }))}
                    />
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount ($)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description (optional)</Label>
                  <Input
                    placeholder="Notes..."
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </div>
              
              <Button
                type="submit"
                disabled={addExpenseMutation.isPending}
                className="w-full bg-secondary hover:bg-amber-700 text-white"
              >
                {addExpenseMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Expense
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Expense Breakdown */}
        {Object.keys(expensesByCategory).length > 0 && (
          <Card className="mb-6">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Expense Breakdown</CardTitle>
              <Button
                onClick={generateInsights}
                disabled={insightsMutation.isPending}
                variant="outline"
                size="sm"
              >
                {insightsMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <TrendingUp className="w-4 h-4 mr-2" />
                )}
                Get AI Insights
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(expensesByCategory).map(([category, amount]) => (
                  <div key={category} className="flex justify-between items-center">
                    <span className="text-sm font-medium capitalize">
                      {categories.find(c => c.value === category)?.label || category}
                    </span>
                    <span className="font-bold">${amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* AI Insights */}
        {insightsMutation.data?.insights && insightsMutation.data.insights.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5" />
                AI Budget Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {insightsMutation.data.insights.map((insight: BudgetInsight, index: number) => (
                <Alert key={index} className="border-blue-200 bg-blue-50">
                  <Lightbulb className="w-4 h-4 text-blue-600" />
                  <AlertDescription className="text-blue-800">
                    <strong>{insight.category}:</strong> {insight.insight}
                    <br />
                    <em className="text-sm">{insight.recommendation}</em>
                  </AlertDescription>
                </Alert>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Recent Expenses */}
        {expenses.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Recent Expenses</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {expenses.slice(-5).reverse().map((expense) => (
                  <div key={expense.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                    <div>
                      <p className="font-medium">
                        {categories.find(c => c.value === expense.category)?.label || expense.category}
                      </p>
                      {expense.description && (
                        <p className="text-sm text-gray-600">{expense.description}</p>
                      )}
                      <p className="text-xs text-gray-500">
                        {new Date(expense.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="font-bold">${expense.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
