import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Shield, AlertTriangle, Clock, Ban, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface FirewallStatus {
  status: string;
  timestamp: string;
  blockedIPs: string[];
  allowedIPs: string[];
  suspiciousActivityCount: number;
  recentActivity: Array<{
    identifier: string;
    count: number;
    lastSeen: string;
  }>;
}

export default function AdminFirewall() {
  const [status, setStatus] = useState<FirewallStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [ipToBlock, setIpToBlock] = useState("");
  const [ipToUnblock, setIpToUnblock] = useState("");
  const { toast } = useToast();

  const fetchStatus = async () => {
    try {
      setLoading(true);
      const response = await apiRequest("GET", "/api/admin/firewall/status");
      const data = await response.json();
      setStatus(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch firewall status",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleBlockIP = async () => {
    if (!ipToBlock.trim()) {
      toast({
        title: "Error",
        description: "Please enter an IP address to block",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await apiRequest("POST", "/api/admin/firewall/block-ip", {
        ip: ipToBlock.trim()
      });
      const result = await response.json();
      
      if (result.success) {
        toast({
          title: "Success",
          description: result.message,
        });
        setIpToBlock("");
        fetchStatus(); // Refresh status
      } else {
        throw new Error(result.error || "Failed to block IP");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to block IP",
        variant: "destructive",
      });
    }
  };

  const handleUnblockIP = async () => {
    if (!ipToUnblock.trim()) {
      toast({
        title: "Error",
        description: "Please enter an IP address to unblock",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await apiRequest("POST", "/api/admin/firewall/unblock-ip", {
        ip: ipToUnblock.trim()
      });
      const result = await response.json();
      
      if (result.success) {
        toast({
          title: "Success",
          description: result.message,
        });
        setIpToUnblock("");
        fetchStatus(); // Refresh status
      } else {
        throw new Error(result.error || "Failed to unblock IP");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to unblock IP",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchStatus();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-6">
        <div className="container mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-6">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Firewall Administration</h1>
          <p className="text-gray-600">Monitor and manage SproutOS security firewall</p>
        </div>

        {/* Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-full">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <p className="text-xl font-bold text-green-600">
                    {status?.status === 'active' ? 'Active' : 'Inactive'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-red-100 rounded-full">
                  <Ban className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Blocked IPs</p>
                  <p className="text-xl font-bold text-red-600">
                    {status?.blockedIPs.length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-yellow-100 rounded-full">
                  <AlertTriangle className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Suspicious Activity</p>
                  <p className="text-xl font-bold text-yellow-600">
                    {status?.suspiciousActivityCount || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-full">
                  <Clock className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Last Updated</p>
                  <p className="text-sm font-medium text-blue-600">
                    {status ? new Date(status.timestamp).toLocaleTimeString() : 'Never'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* IP Management */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Ban className="w-5 h-5 text-red-600" />
                Block IP Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Input
                  placeholder="Enter IP address to block (e.g., 192.168.1.1)"
                  value={ipToBlock}
                  onChange={(e) => setIpToBlock(e.target.value)}
                />
                <Button 
                  onClick={handleBlockIP}
                  className="w-full"
                  variant="destructive"
                >
                  Block IP Address
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Unblock IP Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Input
                  placeholder="Enter IP address to unblock"
                  value={ipToUnblock}
                  onChange={(e) => setIpToUnblock(e.target.value)}
                />
                <Button 
                  onClick={handleUnblockIP}
                  className="w-full"
                  variant="outline"
                >
                  Unblock IP Address
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Blocked IPs List */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Blocked IP Addresses</CardTitle>
          </CardHeader>
          <CardContent>
            {status?.blockedIPs.length ? (
              <div className="flex flex-wrap gap-2">
                {status.blockedIPs.map((ip) => (
                  <Badge key={ip} variant="destructive">
                    {ip}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No IP addresses are currently blocked</p>
            )}
          </CardContent>
        </Card>

        {/* Recent Suspicious Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Suspicious Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {status?.recentActivity.length ? (
              <div className="space-y-4">
                {status.recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-800">{activity.identifier}</p>
                      <p className="text-sm text-gray-600">
                        {activity.count} incidents • Last seen: {new Date(activity.lastSeen).toLocaleString()}
                      </p>
                    </div>
                    <Badge variant="secondary">{activity.count}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No recent suspicious activity detected</p>
            )}
          </CardContent>
        </Card>

        {/* Refresh Button */}
        <div className="mt-8 text-center">
          <Button onClick={fetchStatus} variant="outline">
            <Clock className="w-4 h-4 mr-2" />
            Refresh Status
          </Button>
        </div>
      </div>
    </div>
  );
}