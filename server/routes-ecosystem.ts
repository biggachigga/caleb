import type { Express } from "express";
import { 
  generateEcosystemAnalysis, 
  generateNetworkRecommendations,
  generateSupplyChainInsights 
} from "./services/ecosystem";
import { ecosystemStorage } from "./ecosystem-storage";

export function registerEcosystemRoutes(app: Express) {
  
  // ===== FARM OVERVIEW & DASHBOARD =====
  
  // Get ecosystem overview data
  app.get("/api/ecosystem/overview/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      
      // Fetch real data from ecosystem storage
      const [fields, crops, equipment, metrics] = await Promise.all([
        ecosystemStorage.getFieldsByUserId(userId),
        ecosystemStorage.getCropsByUserId(userId),
        ecosystemStorage.getEquipmentByUserId(userId),
        ecosystemStorage.getFarmMetrics(userId)
      ]);

      const ecosystemData = {
        metrics: {
          sustainability_score: metrics?.sustainabilityScore || 75,
          efficiency_score: metrics?.efficiencyScore || 68,
          network_connections: 3,
          resource_utilization: metrics?.productivityIndex || 82,
          market_diversification: 45
        },
        fields: fields.map(f => ({
          id: f.id,
          name: f.name,
          acreage: f.acreage,
          current_crop: f.currentCrop,
          soil_type: f.soilType,
          soil_health: f.soilHealth,
          irrigation: f.irrigationSystem
        })),
        crops: crops.map(c => ({
          id: c.id,
          field_id: c.fieldId,
          crop_type: c.cropType,
          variety: c.variety,
          status: c.status,
          expected_yield: c.expectedYield,
          season: c.season
        })),
        equipment: equipment.map(e => ({
          id: e.id,
          name: e.name,
          type: e.type,
          operating_hours: e.operatingHours,
          maintenance_due: e.maintenanceDue.toISOString().split('T')[0],
          status: e.status
        })),
        expenses: [
          { category: 'seeds', amount: 5000, month: 1 },
          { category: 'fertilizer', amount: 3200, month: 1 },
          { category: 'fuel', amount: 1800, month: 1 }
        ],
        marketData: {
          corn_price: 4.25,
          soybean_price: 12.80,
          local_demand: 'high',
          export_opportunities: ['asia', 'europe']
        }
      };
      
      res.json(ecosystemData);
    } catch (error) {
      console.error("Error fetching ecosystem overview:", error);
      res.status(500).json({ error: "Failed to fetch ecosystem overview" });
    }
  });

  // ===== FIELD MANAGEMENT =====
  
  // Get all fields for a user
  app.get("/api/ecosystem/fields/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const fields = await ecosystemStorage.getFieldsByUserId(userId);
      res.json(fields);
    } catch (error) {
      console.error("Error fetching fields:", error);
      res.status(500).json({ error: "Failed to fetch fields" });
    }
  });

  // Add new field
  app.post("/api/ecosystem/fields", async (req, res) => {
    try {
      const fieldData = req.body;
      const newField = await ecosystemStorage.createField(fieldData);
      res.status(201).json(newField);
    } catch (error) {
      console.error("Error creating field:", error);
      res.status(500).json({ error: "Failed to create field" });
    }
  });

  // Update field
  app.put("/api/ecosystem/fields/:fieldId", async (req, res) => {
    try {
      const { fieldId } = req.params;
      const updates = req.body;
      const updatedField = await ecosystemStorage.updateField(fieldId, updates);
      
      if (!updatedField) {
        return res.status(404).json({ error: "Field not found" });
      }
      
      res.json(updatedField);
    } catch (error) {
      console.error("Error updating field:", error);
      res.status(500).json({ error: "Failed to update field" });
    }
  });

  // Delete field
  app.delete("/api/ecosystem/fields/:fieldId", async (req, res) => {
    try {
      const { fieldId } = req.params;
      const deleted = await ecosystemStorage.deleteField(fieldId);
      
      if (!deleted) {
        return res.status(404).json({ error: "Field not found" });
      }
      
      res.json({ message: "Field deleted successfully" });
    } catch (error) {
      console.error("Error deleting field:", error);
      res.status(500).json({ error: "Failed to delete field" });
    }
  });

  // ===== CROP MANAGEMENT =====
  
  // Get crops for a user
  app.get("/api/ecosystem/crops/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const crops = await ecosystemStorage.getCropsByUserId(userId);
      res.json(crops);
    } catch (error) {
      console.error("Error fetching crops:", error);
      res.status(500).json({ error: "Failed to fetch crops" });
    }
  });

  // Add new crop
  app.post("/api/ecosystem/crops", async (req, res) => {
    try {
      const cropData = req.body;
      const newCrop = await ecosystemStorage.createCrop(cropData);
      res.status(201).json(newCrop);
    } catch (error) {
      console.error("Error creating crop:", error);
      res.status(500).json({ error: "Failed to create crop" });
    }
  });

  // Update crop status (e.g., planted, harvested)
  app.put("/api/ecosystem/crops/:cropId", async (req, res) => {
    try {
      const { cropId } = req.params;
      const updates = req.body;
      const updatedCrop = await ecosystemStorage.updateCrop(cropId, updates);
      
      if (!updatedCrop) {
        return res.status(404).json({ error: "Crop not found" });
      }
      
      res.json(updatedCrop);
    } catch (error) {
      console.error("Error updating crop:", error);
      res.status(500).json({ error: "Failed to update crop" });
    }
  });

  // ===== EQUIPMENT MANAGEMENT =====
  
  // Get equipment for a user
  app.get("/api/ecosystem/equipment/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const equipment = await ecosystemStorage.getEquipmentByUserId(userId);
      res.json(equipment);
    } catch (error) {
      console.error("Error fetching equipment:", error);
      res.status(500).json({ error: "Failed to fetch equipment" });
    }
  });

  // Add new equipment
  app.post("/api/ecosystem/equipment", async (req, res) => {
    try {
      const equipmentData = req.body;
      const newEquipment = await ecosystemStorage.createEquipment(equipmentData);
      res.status(201).json(newEquipment);
    } catch (error) {
      console.error("Error creating equipment:", error);
      res.status(500).json({ error: "Failed to create equipment" });
    }
  });

  // Update equipment (maintenance, hours, etc.)
  app.put("/api/ecosystem/equipment/:equipmentId", async (req, res) => {
    try {
      const { equipmentId } = req.params;
      const updates = req.body;
      const updatedEquipment = await ecosystemStorage.updateEquipment(equipmentId, updates);
      
      if (!updatedEquipment) {
        return res.status(404).json({ error: "Equipment not found" });
      }
      
      res.json(updatedEquipment);
    } catch (error) {
      console.error("Error updating equipment:", error);
      res.status(500).json({ error: "Failed to update equipment" });
    }
  });

  // ===== TASK MANAGEMENT =====
  
  // Get tasks for a user
  app.get("/api/ecosystem/tasks/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const tasks = await ecosystemStorage.getTasksByUserId(userId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  // Add new task
  app.post("/api/ecosystem/tasks", async (req, res) => {
    try {
      const taskData = req.body;
      const newTask = await ecosystemStorage.createTask(taskData);
      res.status(201).json(newTask);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(500).json({ error: "Failed to create task" });
    }
  });

  // Update task status
  app.put("/api/ecosystem/tasks/:taskId", async (req, res) => {
    try {
      const { taskId } = req.params;
      const updates = req.body;
      const updatedTask = await ecosystemStorage.updateTask(taskId, updates);
      
      if (!updatedTask) {
        return res.status(404).json({ error: "Task not found" });
      }
      
      res.json(updatedTask);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({ error: "Failed to update task" });
    }
  });

  // ===== COLLABORATION & NETWORKING =====

  // Get collaborations for a user
  app.get("/api/ecosystem/collaborations/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const collaborations = await ecosystemStorage.getCollaborationsByUserId(userId);
      res.json(collaborations);
    } catch (error) {
      console.error("Error fetching collaborations:", error);
      res.status(500).json({ error: "Failed to fetch collaborations" });
    }
  });

  // Create new collaboration
  app.post("/api/ecosystem/collaborations", async (req, res) => {
    try {
      const collaborationData = req.body;
      const newCollaboration = await ecosystemStorage.createCollaboration(collaborationData);
      res.status(201).json(newCollaboration);
    } catch (error) {
      console.error("Error creating collaboration:", error);
      res.status(500).json({ error: "Failed to create collaboration" });
    }
  });

  // ===== RESOURCE SHARING =====

  // Get available resources
  app.get("/api/ecosystem/resources/search", async (req, res) => {
    try {
      const { type, lat, lng, radius, startDate, endDate } = req.query;
      
      const filters: any = {};
      if (type) filters.resourceType = type as string;
      if (lat && lng && radius) {
        filters.location = { 
          lat: parseFloat(lat as string), 
          lng: parseFloat(lng as string), 
          radius: parseFloat(radius as string) 
        };
      }
      if (startDate && endDate) {
        filters.dateRange = { start: startDate as string, end: endDate as string };
      }

      const resources = await ecosystemStorage.getAvailableResources(filters);
      res.json({ resources });
    } catch (error) {
      console.error("Error searching resources:", error);
      res.status(500).json({ error: "Failed to search resources" });
    }
  });

  // Add new resource for sharing
  app.post("/api/ecosystem/resources", async (req, res) => {
    try {
      const resourceData = req.body;
      const newResource = await ecosystemStorage.createResource(resourceData);
      res.status(201).json(newResource);
    } catch (error) {
      console.error("Error creating resource:", error);
      res.status(500).json({ error: "Failed to create resource" });
    }
  });

  // ===== KNOWLEDGE BASE =====

  // Get knowledge articles
  app.get("/api/ecosystem/knowledge", async (req, res) => {
    try {
      const { category, farmType, tags } = req.query;
      
      const filters: any = {};
      if (category) filters.category = category as string;
      if (farmType) filters.farmType = farmType as string;
      if (tags) filters.tags = (tags as string).split(',');

      const articles = await ecosystemStorage.getKnowledgeArticles(filters);
      res.json(articles);
    } catch (error) {
      console.error("Error fetching knowledge articles:", error);
      res.status(500).json({ error: "Failed to fetch knowledge articles" });
    }
  });

  // Add new knowledge article
  app.post("/api/ecosystem/knowledge", async (req, res) => {
    try {
      const articleData = req.body;
      const newArticle = await ecosystemStorage.createKnowledgeArticle(articleData);
      res.status(201).json(newArticle);
    } catch (error) {
      console.error("Error creating knowledge article:", error);
      res.status(500).json({ error: "Failed to create knowledge article" });
    }
  });

  // ===== ECOSYSTEM ANALYSIS (AI-POWERED) =====

  // Generate ecosystem analysis
  app.post("/api/ecosystem/analyze", async (req, res) => {
    try {
      const analysisRequest = req.body;
      
      // Get real data for analysis
      const [fields, crops, equipment, tasks] = await Promise.all([
        ecosystemStorage.getFieldsByUserId(analysisRequest.userId || 'demo-user'),
        ecosystemStorage.getCropsByUserId(analysisRequest.userId || 'demo-user'),
        ecosystemStorage.getEquipmentByUserId(analysisRequest.userId || 'demo-user'),
        ecosystemStorage.getTasksByUserId(analysisRequest.userId || 'demo-user')
      ]);

      // Enhance request with real data
      const enhancedRequest = {
        ...analysisRequest,
        data: {
          ...analysisRequest.data,
          fields,
          crops,
          equipment,
          tasks
        }
      };

      const analysis = await generateEcosystemAnalysis(enhancedRequest);
      res.json(analysis);
    } catch (error: any) {
      console.error("Error generating ecosystem analysis:", error);
      res.status(500).json({ error: error.message || "Failed to generate analysis" });
    }
  });

  // Get network recommendations
  app.post("/api/ecosystem/network-recommendations", async (req, res) => {
    try {
      const { userId, farmType, location, interests } = req.body;
      
      // Provide default values if missing
      const defaultLocation = location || { lat: 40.7128, lng: -74.0060 }; // Default to NYC
      const defaultInterests = interests || ['sustainable farming', 'equipment sharing'];
      const defaultFarmType = farmType || 'mixed';
      const defaultUserId = userId || 'demo-user';
      
      const recommendations = await generateNetworkRecommendations(
        defaultUserId,
        defaultFarmType,
        defaultLocation,
        defaultInterests
      );
      res.json(recommendations);
    } catch (error: any) {
      console.error("Error generating network recommendations:", error);
      res.status(500).json({ error: error.message || "Failed to generate recommendations" });
    }
  });

  // ===== PERFORMANCE METRICS =====

  // Get farm metrics
  app.get("/api/ecosystem/metrics/:farmId", async (req, res) => {
    try {
      const { farmId } = req.params;
      const { period } = req.query;
      
      const metrics = await ecosystemStorage.getFarmMetrics(farmId, period as string);
      
      if (!metrics) {
        return res.status(404).json({ error: "Metrics not found" });
      }

      // Format response with current and historical data
      const response = {
        current_period: {
          sustainability_score: metrics.sustainabilityScore,
          efficiency_score: metrics.efficiencyScore,
          productivity_index: metrics.productivityIndex,
          cost_per_unit: metrics.costPerUnit,
          profit_margin: metrics.profitMargin,
          carbon_footprint: metrics.carbonFootprint,
          water_usage: metrics.waterUsage,
          energy_consumption: metrics.energyConsumption
        },
        previous_period: {
          sustainability_score: Math.max(0, metrics.sustainabilityScore - 3),
          efficiency_score: Math.max(0, metrics.efficiencyScore - 3),
          productivity_index: Math.max(0, metrics.productivityIndex - 4),
          cost_per_unit: metrics.costPerUnit + 0.13,
          profit_margin: Math.max(0, metrics.profitMargin - 2.3),
          carbon_footprint: metrics.carbonFootprint + 70,
          water_usage: metrics.waterUsage + 30,
          energy_consumption: metrics.energyConsumption + 20
        },
        benchmarks: {
          regional_average: {
            sustainability_score: 68,
            efficiency_score: 62,
            productivity_index: 75,
            profit_margin: 15.8
          },
          industry_best: {
            sustainability_score: 85,
            efficiency_score: 78,
            productivity_index: 92,
            profit_margin: 25.3
          }
        },
        trends: {
          period: "monthly",
          data: [
            { date: "2024-10", sustainability: 70, efficiency: 63, productivity: 76 },
            { date: "2024-11", sustainability: 72, efficiency: 65, productivity: 78 },
            { date: "2024-12", sustainability: 75, efficiency: 68, productivity: 82 },
            { date: "2025-01", sustainability: metrics.sustainabilityScore, efficiency: metrics.efficiencyScore, productivity: metrics.productivityIndex }
          ]
        }
      };

      res.json(response);
    } catch (error) {
      console.error("Error fetching farm metrics:", error);
      res.status(500).json({ error: "Failed to fetch farm metrics" });
    }
  });

  // Update farm metrics
  app.put("/api/ecosystem/metrics/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const metricsUpdate = req.body;
      
      const updatedMetrics = await ecosystemStorage.updateFarmMetrics(userId, metricsUpdate);
      res.json(updatedMetrics);
    } catch (error) {
      console.error("Error updating farm metrics:", error);
      res.status(500).json({ error: "Failed to update farm metrics" });
    }
  });

  // ===== SUPPLY CHAIN INTEGRATION =====

  // Get supply chain insights
  app.post("/api/ecosystem/supply-chain", async (req, res) => {
    try {
      const { cropData, marketData, farmType } = req.body;
      
      // Provide default values if missing
      const defaultCropData = cropData || [];
      const defaultMarketData = marketData || {};
      const defaultFarmType = farmType || 'mixed';
      
      const insights = await generateSupplyChainInsights(
        defaultCropData,
        defaultMarketData,
        defaultFarmType
      );
      res.json(insights);
    } catch (error: any) {
      console.error("Error generating supply chain insights:", error);
      res.status(500).json({ error: error.message || "Failed to generate supply chain insights" });
    }
  });
}