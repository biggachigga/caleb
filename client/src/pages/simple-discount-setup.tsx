import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Copy, Plus, Percent, Check } from "lucide-react";

export default function SimpleDiscountSetup() {
  const [newCode, setNewCode] = useState({ code: "", percent: "", description: "" });
  const [generatedCode, setGeneratedCode] = useState("");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const generateCode = () => {
    if (!newCode.code || !newCode.percent) {
      toast({
        title: "Missing Information",
        description: "Please enter a code and percentage",
        variant: "destructive",
      });
      return;
    }

    const codeTemplate = `
// Add this to server/routes.ts around line 490 (after FARM30):

if (upperCode === '${newCode.code.toUpperCase()}') {
  return res.json({
    code: '${newCode.code.toUpperCase()}',
    discountPercent: ${newCode.percent},
    description: '${newCode.description || `${newCode.percent}% discount`}',
    valid: true
  });
}`;

    setGeneratedCode(codeTemplate);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    toast({
      title: "Code Copied!",
      description: "Paste this into your server/routes.ts file",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const quickCodes = [
    { code: "WELCOME20", percent: "20", description: "20% welcome discount" },
    { code: "HOLIDAY25", percent: "25", description: "25% holiday special" },
    { code: "LAUNCH50", percent: "50", description: "50% launch promotion" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Simple Discount Code Setup
          </h1>
          <p className="text-xl text-gray-600">
            Generate code to add to your server file
          </p>
        </div>

        {/* Current Codes */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Percent className="w-5 h-5" />
              Currently Active Codes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-4 text-gray-500">
              <p>✨ Integrated with Stripe Coupons</p>
              <p className="text-sm">Create codes here or in Stripe Dashboard - they sync automatically!</p>
              <a 
                href="https://dashboard.stripe.com/coupons" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center mt-2 px-3 py-1 bg-purple-100 text-purple-700 rounded text-sm hover:bg-purple-200 transition-colors"
              >
                Open Stripe Dashboard
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Quick Templates */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Quick Templates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {quickCodes.map((quick) => (
                <Button
                  key={quick.code}
                  variant="outline"
                  size="sm"
                  onClick={() => setNewCode(quick)}
                  className="text-xs"
                >
                  {quick.code} ({quick.percent}%)
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Create New Code */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Create New Code
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="code">Code</Label>
                <Input
                  id="code"
                  value={newCode.code}
                  onChange={(e) => setNewCode({...newCode, code: e.target.value.toUpperCase()})}
                  placeholder="WELCOME20"
                />
              </div>
              <div>
                <Label htmlFor="percent">Discount %</Label>
                <Input
                  id="percent"
                  type="number"
                  min="1"
                  max="100"
                  value={newCode.percent}
                  onChange={(e) => setNewCode({...newCode, percent: e.target.value})}
                  placeholder="20"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="description">Description (Optional)</Label>
              <Input
                id="description"
                value={newCode.description}
                onChange={(e) => setNewCode({...newCode, description: e.target.value})}
                placeholder="20% welcome discount"
              />
            </div>
            <Button onClick={generateCode} className="w-full">
              Generate Code
            </Button>
          </CardContent>
        </Card>

        {/* Generated Code */}
        {generatedCode && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Your Generated Code
                <Button
                  onClick={copyToClipboard}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? "Copied!" : "Copy"}
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-100 p-4 rounded text-sm overflow-x-auto">
                {generatedCode}
              </pre>
              <div className="mt-4 p-3 bg-blue-50 rounded border border-blue-200">
                <h4 className="font-semibold text-blue-800 mb-2">How to Use:</h4>
                <ol className="text-sm text-blue-700 space-y-1">
                  <li>1. Copy the code above</li>
                  <li>2. Open `server/routes.ts` in your editor</li>
                  <li>3. Find line 490 (after FARM30 code)</li>
                  <li>4. Paste the code there</li>
                  <li>5. Save and restart the server</li>
                  <li>6. Test on the subscription page!</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}