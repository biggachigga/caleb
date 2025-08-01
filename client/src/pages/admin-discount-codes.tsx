import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Plus, Percent, Calendar, Users, Trash2 } from "lucide-react";

export default function AdminDiscountCodes() {
  const [newCode, setNewCode] = useState({
    code: "",
    discountPercent: "",
    description: "",
    expiresAt: "",
    usageLimit: ""
  });
  const [isCreating, setIsCreating] = useState(false);
  const { toast } = useToast();

  const handleCreateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.code || !newCode.discountPercent || !newCode.description) {
      toast({
        title: "Missing Information",
        description: "Please fill in code, discount percentage, and description",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch('/api/discount-codes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: newCode.code.toUpperCase(),
          discountPercent: parseInt(newCode.discountPercent),
          description: newCode.description,
          expiresAt: newCode.expiresAt || null,
          usageLimit: newCode.usageLimit ? parseInt(newCode.usageLimit) : null,
          userId: 'admin'
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }

      const result = await response.json();
      toast({
        title: "Code Created Successfully!",
        description: `Discount code ${result.code} has been created`,
      });

      // Reset form
      setNewCode({
        code: "",
        discountPercent: "",
        description: "",
        expiresAt: "",
        usageLimit: ""
      });
    } catch (error: any) {
      toast({
        title: "Error Creating Code",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const createQuickCode = async (codeType: 'launch' | 'holiday' | 'farmer') => {
    const quickCodes = {
      launch: {
        code: 'LAUNCH25',
        discountPercent: '25',
        description: '25% off launch special',
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days
        usageLimit: ''
      },
      holiday: {
        code: 'HOLIDAY15',
        discountPercent: '15',
        description: '15% off holiday promotion',
        expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 14 days
        usageLimit: ''
      },
      farmer: {
        code: 'FARMER40',
        discountPercent: '40',
        description: '40% off for verified farmers',
        usageLimit: '100',
        expiresAt: ''
      }
    };

    setNewCode(quickCodes[codeType]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Discount Code Management
          </h1>
          <p className="text-xl text-gray-600">
            Create and manage discount codes for AgroIntel Premium
          </p>
        </div>

        {/* Current Active Codes */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Percent className="w-5 h-5" />
              Currently Active Codes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-green-800">SAVE20</span>
                    <p className="text-sm text-green-600">20% off premium subscription</p>
                  </div>
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">Active</span>
                </div>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-blue-800">FARM30</span>
                    <p className="text-sm text-blue-600">30% off for farmers</p>
                  </div>
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">Active</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Create New Code */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Create New Discount Code
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Quick Create Buttons */}
            <div className="mb-6">
              <Label className="text-sm font-medium text-gray-700 mb-2 block">Quick Create Templates:</Label>
              <div className="flex gap-2 flex-wrap">
                <Button 
                  onClick={() => createQuickCode('launch')}
                  variant="outline"
                  size="sm"
                  className="bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100"
                >
                  Launch Special (25%)
                </Button>
                <Button 
                  onClick={() => createQuickCode('holiday')}
                  variant="outline"
                  size="sm"
                  className="bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
                >
                  Holiday Promo (15%)
                </Button>
                <Button 
                  onClick={() => createQuickCode('farmer')}
                  variant="outline"
                  size="sm"
                  className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
                >
                  Farmer Special (40%)
                </Button>
              </div>
            </div>

            <form onSubmit={handleCreateCode} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="code">Discount Code *</Label>
                  <Input
                    id="code"
                    value={newCode.code}
                    onChange={(e) => setNewCode({...newCode, code: e.target.value.toUpperCase()})}
                    placeholder="e.g., SAVE25"
                    className="font-mono"
                  />
                </div>
                <div>
                  <Label htmlFor="discount">Discount Percentage * (%)</Label>
                  <Input
                    id="discount"
                    type="number"
                    min="1"
                    max="100"
                    value={newCode.discountPercent}
                    onChange={(e) => setNewCode({...newCode, discountPercent: e.target.value})}
                    placeholder="e.g., 25"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={newCode.description}
                  onChange={(e) => setNewCode({...newCode, description: e.target.value})}
                  placeholder="e.g., 25% off premium subscription for new users"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="expires">
                    <Calendar className="w-4 h-4 inline mr-1" />
                    Expiration Date (Optional)
                  </Label>
                  <Input
                    id="expires"
                    type="date"
                    value={newCode.expiresAt}
                    onChange={(e) => setNewCode({...newCode, expiresAt: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="usage">
                    <Users className="w-4 h-4 inline mr-1" />
                    Usage Limit (Optional)
                  </Label>
                  <Input
                    id="usage"
                    type="number"
                    min="1"
                    value={newCode.usageLimit}
                    onChange={(e) => setNewCode({...newCode, usageLimit: e.target.value})}
                    placeholder="e.g., 100"
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700"
                disabled={isCreating}
              >
                {isCreating ? "Creating Code..." : "Create Discount Code"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>How to Use Your Codes</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-gray-600 space-y-2">
            <p>1. <strong>Create Code:</strong> Fill out the form above with your desired code details</p>
            <p>2. <strong>Share Code:</strong> Give the code to your users (e.g., "SAVE25")</p>
            <p>3. <strong>Users Apply:</strong> They enter it on the premium subscription page</p>
            <p>4. <strong>Automatic Discount:</strong> The discount is applied to their subscription price</p>
            <p className="mt-4 p-3 bg-blue-50 rounded border border-blue-200">
              <strong>Note:</strong> Codes are case-insensitive and will be automatically converted to uppercase.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}