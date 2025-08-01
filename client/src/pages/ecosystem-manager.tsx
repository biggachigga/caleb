import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Plus, 
  Edit3, 
  Trash2,
  MapPin,
  Calendar,
  Users,
  Settings,
  CheckCircle,
  AlertCircle,
  Clock,
  Wrench,
  ArrowLeft
} from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface Field {
  id: string;
  name: string;
  acreage: number;
  soilType: string;
  currentCrop: string;
  soilHealth: number;
  irrigationSystem: string;
  notes?: string;
}

interface Crop {
  id: string;
  fieldId: string;
  cropType: string;
  variety: string;
  status: 'planned' | 'planted' | 'growing' | 'harvested';
  expectedYield: number;
  season: string;
}

interface Equipment {
  id: string;
  name: string;
  type: string;
  operatingHours: number;
  maintenanceDue: string;
  status: 'operational' | 'maintenance' | 'repair';
}

interface Task {
  id: string;
  title: string;
  description: string;
  type: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed';
  dueDate: string;
  assignedTo?: string;
}

export default function EcosystemManager() {
  const [activeTab, setActiveTab] = useState("fields");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const userId = "demo-user";

  // Fetch data for each tab
  const { data: fields, isLoading: fieldsLoading } = useQuery({
    queryKey: [`/api/ecosystem/fields/${userId}`],
    refetchOnWindowFocus: false
  });

  const { data: crops, isLoading: cropsLoading } = useQuery({
    queryKey: [`/api/ecosystem/crops/${userId}`],
    refetchOnWindowFocus: false
  });

  const { data: equipment, isLoading: equipmentLoading } = useQuery({
    queryKey: [`/api/ecosystem/equipment/${userId}`],
    refetchOnWindowFocus: false
  });

  const { data: tasks, isLoading: tasksLoading } = useQuery({
    queryKey: [`/api/ecosystem/tasks/${userId}`],
    refetchOnWindowFocus: false
  });

  // Add field mutation
  const addFieldMutation = useMutation({
    mutationFn: async (fieldData: any) => {
      const response = await apiRequest("POST", "/api/ecosystem/fields", {
        ...fieldData,
        userId,
        location: { lat: 40.7128, lng: -74.0060 },
        lastSoilTest: new Date().toISOString()
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/ecosystem/fields/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/ecosystem/overview/${userId}`] });
      toast({ title: "Success", description: "Field added successfully!" });
      setIsAddDialogOpen(false);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  // Add crop mutation
  const addCropMutation = useMutation({
    mutationFn: async (cropData: any) => {
      const response = await apiRequest("POST", "/api/ecosystem/crops", {
        ...cropData,
        userId,
        plantingDate: new Date().toISOString(),
        expectedHarvestDate: new Date(Date.now() + 150 * 24 * 60 * 60 * 1000).toISOString()
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/ecosystem/crops/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/ecosystem/overview/${userId}`] });
      toast({ title: "Success", description: "Crop added successfully!" });
      setIsAddDialogOpen(false);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  // Add equipment mutation
  const addEquipmentMutation = useMutation({
    mutationFn: async (equipmentData: any) => {
      const response = await apiRequest("POST", "/api/ecosystem/equipment", {
        ...equipmentData,
        userId,
        maintenanceDue: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
        specifications: {}
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/ecosystem/equipment/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/ecosystem/overview/${userId}`] });
      toast({ title: "Success", description: "Equipment added successfully!" });
      setIsAddDialogOpen(false);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  // Add task mutation
  const addTaskMutation = useMutation({
    mutationFn: async (taskData: any) => {
      const response = await apiRequest("POST", "/api/ecosystem/tasks", {
        ...taskData,
        userId,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        equipment: []
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/ecosystem/tasks/${userId}`] });
      toast({ title: "Success", description: "Task added successfully!" });
      setIsAddDialogOpen(false);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  // Update task status mutation
  const updateTaskStatusMutation = useMutation({
    mutationFn: async ({ taskId, status }: { taskId: string; status: string }) => {
      const response = await apiRequest("PUT", `/api/ecosystem/tasks/${taskId}`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/ecosystem/tasks/${userId}`] });
      toast({ title: "Success", description: "Task updated successfully!" });
    }
  });

  // Update crop status mutation
  const updateCropStatusMutation = useMutation({
    mutationFn: async ({ cropId, status }: { cropId: string; status: string }) => {
      const response = await apiRequest("PUT", `/api/ecosystem/crops/${cropId}`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/ecosystem/crops/${userId}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/ecosystem/overview/${userId}`] });
      toast({ title: "Success", description: "Crop updated successfully!" });
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': case 'harvested': case 'operational': return 'bg-green-100 text-green-800';
      case 'in_progress': case 'growing': case 'planted': return 'bg-blue-100 text-blue-800';
      case 'pending': case 'planned': return 'bg-yellow-100 text-yellow-800';
      case 'maintenance': case 'repair': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const AddItemDialog = () => {
    const [formData, setFormData] = useState<any>({});

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      
      switch (activeTab) {
        case 'fields':
          addFieldMutation.mutate(formData);
          break;
        case 'crops':
          addCropMutation.mutate(formData);
          break;
        case 'equipment':
          addEquipmentMutation.mutate(formData);
          break;
        case 'tasks':
          addTaskMutation.mutate(formData);
          break;
      }
    };

    const renderForm = () => {
      switch (activeTab) {
        case 'fields':
          return (
            <>
              <div className="space-y-2">
                <Label htmlFor="name">Field Name</Label>
                <Input 
                  id="name" 
                  value={formData.name || ''} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g., North Field"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="acreage">Acreage</Label>
                <Input 
                  id="acreage" 
                  type="number" 
                  value={formData.acreage || ''} 
                  onChange={(e) => setFormData({...formData, acreage: parseFloat(e.target.value)})}
                  placeholder="50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="soilType">Soil Type</Label>
                <Select onValueChange={(value) => setFormData({...formData, soilType: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select soil type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="clay">Clay</SelectItem>
                    <SelectItem value="loam">Loam</SelectItem>
                    <SelectItem value="sand">Sand</SelectItem>
                    <SelectItem value="silt">Silt</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="currentCrop">Current Crop</Label>
                <Input 
                  id="currentCrop" 
                  value={formData.currentCrop || ''} 
                  onChange={(e) => setFormData({...formData, currentCrop: e.target.value})}
                  placeholder="corn"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="irrigationSystem">Irrigation System</Label>
                <Select onValueChange={(value) => setFormData({...formData, irrigationSystem: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select irrigation" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sprinkler">Sprinkler</SelectItem>
                    <SelectItem value="drip">Drip</SelectItem>
                    <SelectItem value="flood">Flood</SelectItem>
                    <SelectItem value="pivot">Center Pivot</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="soilHealth">Soil Health Score (0-100)</Label>
                <Input 
                  id="soilHealth" 
                  type="number" 
                  min="0" 
                  max="100"
                  value={formData.soilHealth || ''} 
                  onChange={(e) => setFormData({...formData, soilHealth: parseInt(e.target.value)})}
                  placeholder="85"
                />
              </div>
            </>
          );
        case 'crops':
          return (
            <>
              <div className="space-y-2">
                <Label htmlFor="fieldId">Field</Label>
                <Select onValueChange={(value) => setFormData({...formData, fieldId: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select field" />
                  </SelectTrigger>
                  <SelectContent>
                    {fields?.map((field: Field) => (
                      <SelectItem key={field.id} value={field.id}>{field.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="cropType">Crop Type</Label>
                <Input 
                  id="cropType" 
                  value={formData.cropType || ''} 
                  onChange={(e) => setFormData({...formData, cropType: e.target.value})}
                  placeholder="corn"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="variety">Variety</Label>
                <Input 
                  id="variety" 
                  value={formData.variety || ''} 
                  onChange={(e) => setFormData({...formData, variety: e.target.value})}
                  placeholder="Pioneer P1234"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expectedYield">Expected Yield</Label>
                <Input 
                  id="expectedYield" 
                  type="number" 
                  value={formData.expectedYield || ''} 
                  onChange={(e) => setFormData({...formData, expectedYield: parseFloat(e.target.value)})}
                  placeholder="180"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="season">Season</Label>
                <Input 
                  id="season" 
                  value={formData.season || ''} 
                  onChange={(e) => setFormData({...formData, season: e.target.value})}
                  placeholder="spring-2025"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select onValueChange={(value) => setFormData({...formData, status: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="planned">Planned</SelectItem>
                    <SelectItem value="planted">Planted</SelectItem>
                    <SelectItem value="growing">Growing</SelectItem>
                    <SelectItem value="harvested">Harvested</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          );
        case 'equipment':
          return (
            <>
              <div className="space-y-2">
                <Label htmlFor="name">Equipment Name</Label>
                <Input 
                  id="name" 
                  value={formData.name || ''} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="John Deere 6120M Tractor"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Select onValueChange={(value) => setFormData({...formData, type: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tractor">Tractor</SelectItem>
                    <SelectItem value="combine">Combine</SelectItem>
                    <SelectItem value="planter">Planter</SelectItem>
                    <SelectItem value="sprayer">Sprayer</SelectItem>
                    <SelectItem value="harvester">Harvester</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="manufacturer">Manufacturer</Label>
                <Input 
                  id="manufacturer" 
                  value={formData.manufacturer || ''} 
                  onChange={(e) => setFormData({...formData, manufacturer: e.target.value})}
                  placeholder="John Deere"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="model">Model</Label>
                <Input 
                  id="model" 
                  value={formData.model || ''} 
                  onChange={(e) => setFormData({...formData, model: e.target.value})}
                  placeholder="6120M"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="year">Year</Label>
                <Input 
                  id="year" 
                  type="number" 
                  value={formData.year || ''} 
                  onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})}
                  placeholder="2020"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="operatingHours">Operating Hours</Label>
                <Input 
                  id="operatingHours" 
                  type="number" 
                  value={formData.operatingHours || ''} 
                  onChange={(e) => setFormData({...formData, operatingHours: parseInt(e.target.value)})}
                  placeholder="1250"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select onValueChange={(value) => setFormData({...formData, status: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="operational">Operational</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="repair">Repair</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input 
                  id="location" 
                  value={formData.location || ''} 
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  placeholder="Main Barn"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fuelType">Fuel Type</Label>
                <Select onValueChange={(value) => setFormData({...formData, fuelType: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select fuel type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="diesel">Diesel</SelectItem>
                    <SelectItem value="gasoline">Gasoline</SelectItem>
                    <SelectItem value="electric">Electric</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          );
        case 'tasks':
          return (
            <>
              <div className="space-y-2">
                <Label htmlFor="title">Task Title</Label>
                <Input 
                  id="title" 
                  value={formData.title || ''} 
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="Soil Testing"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea 
                  id="description" 
                  value={formData.description || ''} 
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Conduct comprehensive soil analysis for spring planting"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Select onValueChange={(value) => setFormData({...formData, type: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="soil_management">Soil Management</SelectItem>
                    <SelectItem value="planting">Planting</SelectItem>
                    <SelectItem value="harvesting">Harvesting</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="irrigation">Irrigation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select onValueChange={(value) => setFormData({...formData, priority: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="estimatedHours">Estimated Hours</Label>
                <Input 
                  id="estimatedHours" 
                  type="number" 
                  value={formData.estimatedHours || ''} 
                  onChange={(e) => setFormData({...formData, estimatedHours: parseInt(e.target.value)})}
                  placeholder="4"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="assignedTo">Assigned To</Label>
                <Input 
                  id="assignedTo" 
                  value={formData.assignedTo || ''} 
                  onChange={(e) => setFormData({...formData, assignedTo: e.target.value})}
                  placeholder="John Smith"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select onValueChange={(value) => setFormData({...formData, status: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          );
        default:
          return null;
      }
    };

    return (
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogTrigger asChild>
          <Button className="mb-4">
            <Plus className="w-4 h-4 mr-2" />
            Add {activeTab.slice(0, -1)}
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New {activeTab.slice(0, -1)}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {renderForm()}
            <div className="flex justify-end space-x-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsAddDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">
                Add {activeTab.slice(0, -1)}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 pb-20">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-600 to-blue-600 text-white shadow-xl sticky top-0 z-40">
        <div className="container mx-auto px-4 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation('/')}
                className="text-white hover:bg-white/20 p-2"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <Settings className="w-8 h-8" />
              <div>
                <h1 className="text-2xl font-bold">Farm Manager</h1>
                <p className="text-green-100">Manage your farm operations</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="fields">Fields</TabsTrigger>
            <TabsTrigger value="crops">Crops</TabsTrigger>
            <TabsTrigger value="equipment">Equipment</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
          </TabsList>

          <AddItemDialog />

          {/* Fields Tab */}
          <TabsContent value="fields" className="space-y-4">
            {fieldsLoading ? (
              <div className="text-center py-8">Loading fields...</div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {fields?.map((field: Field) => (
                  <Card key={field.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{field.name}</CardTitle>
                        <MapPin className="w-5 h-5 text-gray-500" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Acreage:</span>
                          <span className="font-medium">{field.acreage} acres</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Soil Type:</span>
                          <span className="font-medium capitalize">{field.soilType}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Current Crop:</span>
                          <span className="font-medium capitalize">{field.currentCrop}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Soil Health:</span>
                          <span className="font-medium">{field.soilHealth}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Irrigation:</span>
                          <span className="font-medium capitalize">{field.irrigationSystem}</span>
                        </div>
                        {field.notes && (
                          <div className="pt-2 border-t">
                            <p className="text-gray-600 text-xs">{field.notes}</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Crops Tab */}
          <TabsContent value="crops" className="space-y-4">
            {cropsLoading ? (
              <div className="text-center py-8">Loading crops...</div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {crops?.map((crop: Crop) => (
                  <Card key={crop.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg capitalize">{crop.cropType}</CardTitle>
                        <Badge className={getStatusColor(crop.status)}>
                          {crop.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Variety:</span>
                          <span className="font-medium">{crop.variety}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Expected Yield:</span>
                          <span className="font-medium">{crop.expectedYield} bu/acre</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Season:</span>
                          <span className="font-medium">{crop.season}</span>
                        </div>
                        <div className="pt-2 border-t">
                          <Select 
                            value={crop.status} 
                            onValueChange={(status) => 
                              updateCropStatusMutation.mutate({ cropId: crop.id, status })
                            }
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="planned">Planned</SelectItem>
                              <SelectItem value="planted">Planted</SelectItem>
                              <SelectItem value="growing">Growing</SelectItem>
                              <SelectItem value="harvested">Harvested</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Equipment Tab */}
          <TabsContent value="equipment" className="space-y-4">
            {equipmentLoading ? (
              <div className="text-center py-8">Loading equipment...</div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {equipment?.map((item: Equipment) => (
                  <Card key={item.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{item.name}</CardTitle>
                        <Badge className={getStatusColor(item.status)}>
                          {item.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Type:</span>
                          <span className="font-medium capitalize">{item.type}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Operating Hours:</span>
                          <span className="font-medium">{item.operatingHours}h</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Maintenance Due:</span>
                          <span className="font-medium">{item.maintenanceDue}</span>
                        </div>
                        <div className="pt-2 border-t flex items-center justify-center">
                          <Wrench className="w-4 h-4 mr-2 text-gray-500" />
                          <span className="text-xs text-gray-600">
                            {item.status === 'operational' ? 'Ready for use' : 'Needs attention'}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Tasks Tab */}
          <TabsContent value="tasks" className="space-y-4">
            {tasksLoading ? (
              <div className="text-center py-8">Loading tasks...</div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {tasks?.map((task: Task) => (
                  <Card key={task.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{task.title}</CardTitle>
                        <div className="flex space-x-2">
                          <Badge className={getPriorityColor(task.priority)}>
                            {task.priority}
                          </Badge>
                          <Badge className={getStatusColor(task.status)}>
                            {task.status}
                          </Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <p className="text-gray-600">{task.description}</p>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Type:</span>
                          <span className="font-medium capitalize">{task.type}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Due Date:</span>
                          <span className="font-medium">{task.dueDate}</span>
                        </div>
                        {task.assignedTo && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Assigned To:</span>
                            <span className="font-medium">{task.assignedTo}</span>
                          </div>
                        )}
                        <div className="pt-2 border-t">
                          <Select 
                            value={task.status} 
                            onValueChange={(status) => 
                              updateTaskStatusMutation.mutate({ taskId: task.id, status })
                            }
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="in_progress">In Progress</SelectItem>
                              <SelectItem value="completed">Completed</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}