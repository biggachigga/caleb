import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function Debug() {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const { toast } = useToast();

  const testEndpoint = async (endpoint: string, method: string = 'GET', body?: any) => {
    try {
      const options: RequestInit = {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
      };

      if (body && method !== 'GET') {
        options.body = JSON.stringify(body);
      }

      console.log(`Testing ${method} ${endpoint}`, body);
      const response = await fetch(endpoint, options);
      const data = await response.text(); // Get as text first
      
      let parsedData;
      try {
        parsedData = JSON.parse(data);
      } catch {
        parsedData = data; // Keep as text if not JSON
      }

      console.log(`Response for ${endpoint}:`, parsedData);

      return {
        endpoint,
        method,
        status: response.status,
        success: response.ok,
        data: parsedData,
        isJson: typeof parsedData === 'object'
      };
    } catch (error: any) {
      console.error(`Error testing ${endpoint}:`, error);
      return {
        endpoint,
        method,
        status: 'error',
        success: false,
        error: error.message,
        isJson: false
      };
    }
  };

  const runTests = async () => {
    setTesting(true);
    setResults([]);
    
    const tests = [
      { endpoint: '/api/health', method: 'GET' },
      { 
        endpoint: '/api/crop-advisory', 
        method: 'POST', 
        body: {
          cropType: 'tomatoes',
          soilType: 'loam',
          gardenSize: 'small backyard',
          userId: 'demo-user'
        }
      },
      {
        endpoint: '/api/chat/crop-advice',
        method: 'POST',
        body: {
          message: 'How do I grow tomatoes?',
          userId: 'demo-user'
        }
      }
    ];

    const testResults = [];
    for (const test of tests) {
      const result = await testEndpoint(test.endpoint, test.method, test.body);
      testResults.push(result);
      setResults([...testResults]);
      await new Promise(resolve => setTimeout(resolve, 500)); // Small delay between tests
    }

    setTesting(false);
    
    const successCount = testResults.filter(r => r.success).length;
    toast({
      title: "API Testing Complete",
      description: `${successCount}/${testResults.length} endpoints working properly`,
      variant: successCount === testResults.length ? "default" : "destructive"
    });
  };

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">🔧 AgroIntel Debug Center</h1>
        <p className="text-muted-foreground">Testing all API endpoints and functionality</p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>API Endpoint Testing</CardTitle>
          <CardDescription>
            Test all backend API endpoints to ensure they're working properly
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={runTests} 
            disabled={testing}
            className="w-full"
          >
            {testing ? "Running Tests..." : "🚀 Run All API Tests"}
          </Button>
        </CardContent>
      </Card>

      {results.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Test Results</h2>
          {results.map((result, index) => (
            <Card key={index} className={result.success ? "border-green-200" : "border-red-200"}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">
                    {result.method} {result.endpoint}
                  </CardTitle>
                  <span className={`px-2 py-1 rounded text-sm ${
                    result.success 
                      ? "bg-green-100 text-green-800" 
                      : "bg-red-100 text-red-800"
                  }`}>
                    {result.success ? "✅ SUCCESS" : "❌ FAILED"}
                  </span>
                </div>
                <CardDescription>
                  Status: {result.status} | JSON Response: {result.isJson ? "Yes" : "No"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="bg-gray-100 p-3 rounded text-xs overflow-auto max-h-40">
                  {typeof result.data === 'string' 
                    ? result.data.length > 500 
                      ? result.data.substring(0, 500) + '...[truncated]'
                      : result.data
                    : JSON.stringify(result.data, null, 2)
                  }
                  {result.error && `\nError: ${result.error}`}
                </pre>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {results.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Diagnostic Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p><strong>Total Tests:</strong> {results.length}</p>
              <p><strong>Successful:</strong> {results.filter(r => r.success).length}</p>
              <p><strong>Failed:</strong> {results.filter(r => !r.success).length}</p>
              <p><strong>JSON Responses:</strong> {results.filter(r => r.isJson).length}</p>
              <p><strong>HTML Responses:</strong> {results.filter(r => !r.isJson && typeof r.data === 'string' && r.data.includes('<!DOCTYPE html>')).length}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}