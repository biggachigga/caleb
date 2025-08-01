import type { Express } from "express";
import { 
  generateEcosystemAnalysis, 
  generateNetworkRecommendations,
  generateSupplyChainInsights 
} from "./services/ecosystem";
import { ecosystemStorage } from "./ecosystem-storage";

export function registerEcosystemRoutes(app: Express) {
  
  // Get ecosystem overview data
  app.get("/api/ecosystem/overview/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      
      // In a real implementation, this would fetch from database
      // For now, provide demo data structure
      const ecosystemData = {
        metrics: {
          sustainability_score: 75,
          efficiency_score: 68,
          network_connections: 3,
          resource_utilization: 82,
          market_diversification: 45
        },
        fields: [
          {
            id: 'field-1',
            name: 'North Field',
            acreage: 50,
            current_crop: 'corn',
            soil_type: 'loam'
          },
          {
            id: 'field-2', 
            name: 'South Field',
            acreage: 30,
            current_crop: 'soybeans',
            soil_type: 'clay'
          }
        ],
        cropPlans: [
          {
            id: 'plan-1',
            field_id: 'field-1',
            season: 'spring-2025',
            crop_type: 'corn',
            estimated_yield: 180,
            status: 'planned'
          }
        ],
        equipment: [
          {
            id: 'eq-1',
            name: 'John Deere 6120M',
            type: 'tractor',
            operating_hours: 1250,
            maintenance_due: '2025-03-15'
          }
        ],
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
      console.error('Ecosystem overview error:', error);
      res.status(500).json({ error: "Failed to fetch ecosystem data" });
    }
  });

  // Generate comprehensive ecosystem analysis
  app.post("/api/ecosystem/analyze", async (req, res) => {
    try {
      const { farmId, analysisType, timeframe, farmType, data } = req.body;
      
      if (!farmId || !analysisType || !farmType) {
        return res.status(400).json({ 
          error: "Missing required fields: farmId, analysisType, farmType" 
        });
      }

      const analysis = await generateEcosystemAnalysis({
        farmId,
        analysisType,
        timeframe: timeframe || 'current',
        farmType,
        data: data || {}
      });

      res.json(analysis);
    } catch (error) {
      console.error('Ecosystem analysis error:', error);
      res.status(500).json({ error: "Failed to generate ecosystem analysis" });
    }
  });

  // Get network recommendations
  app.post("/api/ecosystem/network-recommendations", async (req, res) => {
    try {
      const { userId, farmType, location, interests } = req.body;
      
      if (!userId || !farmType) {
        return res.status(400).json({ 
          error: "Missing required fields: userId, farmType" 
        });
      }

      const recommendations = await generateNetworkRecommendations(
        userId,
        farmType,
        location || { lat: 40.7128, lng: -74.0060 },
        interests || []
      );

      res.json(recommendations);
    } catch (error) {
      console.error('Network recommendations error:', error);
      res.status(500).json({ error: "Failed to generate network recommendations" });
    }
  });

  // Get supply chain insights
  app.post("/api/ecosystem/supply-chain", async (req, res) => {
    try {
      const { cropData, marketData, farmType } = req.body;
      
      if (!farmType) {
        return res.status(400).json({ error: "Missing required field: farmType" });
      }

      const insights = await generateSupplyChainInsights(
        cropData || [],
        marketData || {},
        farmType
      );

      res.json(insights);
    } catch (error) {
      console.error('Supply chain insights error:', error);
      res.status(500).json({ error: "Failed to generate supply chain insights" });
    }
  });

  // Create or join farmer network
  app.post("/api/ecosystem/networks", async (req, res) => {
    try {
      const { name, type, description, location, requirements, userId } = req.body;
      
      if (!name || !type || !userId) {
        return res.status(400).json({ 
          error: "Missing required fields: name, type, userId" 
        });
      }

      // In a real implementation, this would create a network in the database
      const networkId = `network-${Date.now()}`;
      
      const newNetwork = {
        id: networkId,
        name,
        type,
        description: description || "",
        location: location || "",
        member_count: 1,
        requirements: requirements || {},
        created_by: userId,
        created_at: new Date().toISOString()
      };

      res.json({ success: true, network: newNetwork });
    } catch (error) {
      console.error('Network creation error:', error);
      res.status(500).json({ error: "Failed to create network" });
    }
  });

  // Join existing network
  app.post("/api/ecosystem/networks/:networkId/join", async (req, res) => {
    try {
      const { networkId } = req.params;
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "Missing required field: userId" });
      }

      // In a real implementation, this would add user to network in database
      const membership = {
        id: `membership-${Date.now()}`,
        network_id: networkId,
        user_id: userId,
        role: 'member',
        joined_at: new Date().toISOString()
      };

      res.json({ success: true, membership });
    } catch (error) {
      console.error('Network join error:', error);
      res.status(500).json({ error: "Failed to join network" });
    }
  });

  // Get user's networks
  app.get("/api/ecosystem/networks/user/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      
      // In a real implementation, this would fetch from database
      const userNetworks = [
        {
          id: 'network-1',
          name: 'Local Grain Farmers Cooperative',
          type: 'cooperative',
          member_count: 45,
          role: 'member',
          joined_at: '2024-11-15'
        },
        {
          id: 'network-2',
          name: 'Sustainable Farming Network',
          type: 'knowledge_sharing',
          member_count: 128,
          role: 'member',
          joined_at: '2024-12-01'
        }
      ];

      res.json({ networks: userNetworks });
    } catch (error) {
      console.error('User networks error:', error);
      res.status(500).json({ error: "Failed to fetch user networks" });
    }
  });

  // Create resource sharing listing
  app.post("/api/ecosystem/resources", async (req, res) => {
    try {
      const { 
        ownerId, 
        resourceType, 
        title, 
        description, 
        availability, 
        location, 
        pricing 
      } = req.body;
      
      if (!ownerId || !resourceType || !title) {
        return res.status(400).json({ 
          error: "Missing required fields: ownerId, resourceType, title" 
        });
      }

      // In a real implementation, this would create resource in database
      const resourceId = `resource-${Date.now()}`;
      
      const newResource = {
        id: resourceId,
        owner_id: ownerId,
        resource_type: resourceType,
        title,
        description: description || "",
        availability: availability || {},
        location: location || {},
        pricing: pricing || {},
        status: 'available',
        created_at: new Date().toISOString()
      };

      res.json({ success: true, resource: newResource });
    } catch (error) {
      console.error('Resource creation error:', error);
      res.status(500).json({ error: "Failed to create resource listing" });
    }
  });

  // Search available resources
  app.get("/api/ecosystem/resources/search", async (req, res) => {
    try {
      const { type, location, radius } = req.query;
      
      // In a real implementation, this would search database with location/proximity
      const sampleResources = [
        {
          id: 'resource-1',
          owner_id: 'user-123',
          owner_name: 'John Smith Farm',
          resource_type: 'equipment',
          title: 'John Deere Combine Harvester',
          description: 'Available for hire during harvest season',
          availability: { start_date: '2025-09-01', end_date: '2025-10-31' },
          pricing: { rate: 150, unit: 'hour' },
          distance_km: 8.5,
          rating: 4.8,
          review_count: 12
        },
        {
          id: 'resource-2',
          owner_id: 'user-456',
          owner_name: 'Green Valley Co-op',
          resource_type: 'labor',
          title: 'Experienced Farm Workers',
          description: 'Seasonal workers for planting and harvest',
          availability: { flexible: true },
          pricing: { rate: 18, unit: 'hour' },
          distance_km: 15.2,
          rating: 4.6,
          review_count: 28
        }
      ];

      // Filter by type if specified
      let filteredResources = sampleResources;
      if (type) {
        filteredResources = sampleResources.filter(r => r.resource_type === type);
      }

      res.json({ resources: filteredResources });
    } catch (error) {
      console.error('Resource search error:', error);
      res.status(500).json({ error: "Failed to search resources" });
    }
  });

  // Get ecosystem metrics and analytics
  app.get("/api/ecosystem/metrics/:farmId", async (req, res) => {
    try {
      const { farmId } = req.params;
      const { period = 'monthly' } = req.query;
      
      // In a real implementation, this would calculate from database
      const metrics = {
        current_period: {
          sustainability_score: 75,
          efficiency_score: 68,
          productivity_index: 82,
          cost_per_unit: 2.45,
          profit_margin: 18.5,
          carbon_footprint: 1250,
          water_usage: 450,
          energy_consumption: 320
        },
        previous_period: {
          sustainability_score: 72,
          efficiency_score: 65,
          productivity_index: 78,
          cost_per_unit: 2.58,
          profit_margin: 16.2,
          carbon_footprint: 1320,
          water_usage: 480,
          energy_consumption: 340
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
          period: period,
          data: [
            { date: '2024-10', sustainability: 70, efficiency: 63, productivity: 76 },
            { date: '2024-11', sustainability: 72, efficiency: 65, productivity: 78 },
            { date: '2024-12', sustainability: 75, efficiency: 68, productivity: 82 },
            { date: '2025-01', sustainability: 75, efficiency: 68, productivity: 82 }
          ]
        }
      };

      res.json(metrics);
    } catch (error) {
      console.error('Ecosystem metrics error:', error);
      res.status(500).json({ error: "Failed to fetch ecosystem metrics" });
    }
  });
}