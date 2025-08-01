// Ecosystem data types
export interface EcosystemField {
  id: string;
  userId: string;
  name: string;
  acreage: number;
  soilType: string;
  currentCrop: string;
  location: { lat: number; lng: number };
  soilHealth: number;
  irrigationSystem: string;
  lastSoilTest: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EcosystemCrop {
  id: string;
  userId: string;
  fieldId: string;
  cropType: string;
  variety: string;
  plantingDate: Date;
  expectedHarvestDate: Date;
  status: 'planned' | 'planted' | 'growing' | 'harvested';
  expectedYield: number;
  actualYield: number | null;
  season: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EcosystemEquipment {
  id: string;
  userId: string;
  name: string;
  type: string;
  model: string;
  manufacturer: string;
  year: number;
  operatingHours: number;
  maintenanceDue: Date;
  status: 'operational' | 'maintenance' | 'repair';
  location: string;
  fuelType: string;
  specifications: Record<string, any>;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EcosystemTask {
  id: string;
  userId: string;
  fieldId?: string;
  title: string;
  description: string;
  type: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  dueDate: Date;
  estimatedHours: number;
  actualHours: number | null;
  assignedTo?: string;
  equipment: string[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EcosystemCollaboration {
  id: string;
  userId: string;
  type: string;
  title: string;
  description: string;
  status: 'active' | 'pending' | 'completed' | 'cancelled';
  participants: string[];
  details: Record<string, any>;
  startDate: Date;
  endDate: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EcosystemResource {
  id: string;
  ownerId: string;
  ownerName: string;
  resourceType: string;
  title: string;
  description: string;
  availability: {
    startDate: string;
    endDate: string;
    daysAvailable?: string[];
  };
  pricing: {
    rate: number;
    unit: string;
    minimumHours?: number;
  };
  location: { lat: number; lng: number };
  distanceKm: number;
  rating: number;
  reviewCount: number;
  specifications?: Record<string, any>;
  status: 'available' | 'booked' | 'maintenance';
  contact_info?: {
    website?: string;
    email?: string;
    phone?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface EcosystemKnowledge {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  farmTypes: string[];
  region: string;
  rating: number;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  isVerified: boolean;
  lastUpdated: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface FarmMetrics {
  id: string;
  userId: string;
  period: string;
  sustainabilityScore: number;
  efficiencyScore: number;
  productivityIndex: number;
  costPerUnit: number;
  profitMargin: number;
  carbonFootprint: number;
  waterUsage: number;
  energyConsumption: number;
  soilHealthIndex: number;
  cropDiversityIndex: number;
  equipmentUtilization: number;
  laborEfficiency: number;
  marketPerformance: number;
  riskScore: number;
  innovationIndex: number;
  createdAt: Date;
  updatedAt: Date;
}

export type InsertEcosystemField = Omit<EcosystemField, 'id' | 'createdAt' | 'updatedAt'>;
export type InsertEcosystemCrop = Omit<EcosystemCrop, 'id' | 'createdAt' | 'updatedAt'>;
export type InsertEcosystemEquipment = Omit<EcosystemEquipment, 'id' | 'createdAt' | 'updatedAt'>;
export type InsertEcosystemTask = Omit<EcosystemTask, 'id' | 'createdAt' | 'updatedAt'>;
export type InsertEcosystemCollaboration = Omit<EcosystemCollaboration, 'id' | 'createdAt' | 'updatedAt'>;
export type InsertEcosystemResource = Omit<EcosystemResource, 'id' | 'rating' | 'reviewCount' | 'status' | 'createdAt' | 'updatedAt'>;
export type InsertEcosystemKnowledge = Omit<EcosystemKnowledge, 'id' | 'rating' | 'viewCount' | 'likeCount' | 'commentCount' | 'isVerified' | 'lastUpdated' | 'createdAt' | 'updatedAt'>;

// In-memory storage for ecosystem data
export class EcosystemStorage {
  private fields: Map<string, EcosystemField> = new Map();
  private crops: Map<string, EcosystemCrop> = new Map();
  private equipment: Map<string, EcosystemEquipment> = new Map();
  private tasks: Map<string, EcosystemTask> = new Map();
  private collaborations: Map<string, EcosystemCollaboration> = new Map();
  private resources: Map<string, EcosystemResource> = new Map();
  private knowledge: Map<string, EcosystemKnowledge> = new Map();
  private farmMetrics: Map<string, FarmMetrics> = new Map();

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Sample fields
    const field1: EcosystemField = {
      id: "field-1",
      userId: "demo-user",
      name: "North Field",
      acreage: 50,
      soilType: "loam",
      currentCrop: "corn",
      location: { lat: 40.7128, lng: -74.0060 },
      soilHealth: 85,
      irrigationSystem: "sprinkler",
      lastSoilTest: new Date("2024-12-01"),
      notes: "High-yielding field with excellent drainage",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const field2: EcosystemField = {
      id: "field-2",
      userId: "demo-user",
      name: "South Field",
      acreage: 30,
      soilType: "clay",
      currentCrop: "soybeans",
      location: { lat: 40.7100, lng: -74.0050 },
      soilHealth: 78,
      irrigationSystem: "drip",
      lastSoilTest: new Date("2024-11-15"),
      notes: "Needs improved drainage system",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.fields.set("field-1", field1);
    this.fields.set("field-2", field2);

    // Sample crops
    const crop1: EcosystemCrop = {
      id: "crop-1",
      userId: "demo-user",
      fieldId: "field-1",
      cropType: "corn",
      variety: "Pioneer P1234",
      plantingDate: new Date("2025-04-15"),
      expectedHarvestDate: new Date("2025-09-30"),
      status: "planned",
      expectedYield: 180,
      actualYield: null,
      season: "spring-2025",
      notes: "High-yield variety suitable for grain production",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.crops.set("crop-1", crop1);

    // Sample equipment
    const equipment1: EcosystemEquipment = {
      id: "eq-1",
      userId: "demo-user",
      name: "John Deere 6120M Tractor",
      type: "tractor",
      model: "6120M",
      manufacturer: "John Deere",
      year: 2020,
      operatingHours: 1250,
      maintenanceDue: new Date("2025-03-15"),
      status: "operational",
      location: "Main Barn",
      fuelType: "diesel",
      specifications: {
        horsepower: 120,
        weight: "8,500 lbs",
        fuel_capacity: "65 gallons"
      },
      notes: "Primary tractor for field operations",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.equipment.set("eq-1", equipment1);

    // Sample tasks
    const task1: EcosystemTask = {
      id: "task-1",
      userId: "demo-user",
      fieldId: "field-1",
      title: "Soil Testing",
      description: "Conduct comprehensive soil analysis for spring planting",
      type: "soil_management",
      priority: "high",
      status: "pending",
      dueDate: new Date("2025-02-15"),
      estimatedHours: 4,
      actualHours: null,
      assignedTo: "John Smith",
      equipment: ["soil-sampler"],
      notes: "Focus on nitrogen and phosphorus levels",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.tasks.set("task-1", task1);

    // Sample collaboration
    const collab1: EcosystemCollaboration = {
      id: "collab-1",
      userId: "demo-user",
      type: "equipment_sharing",
      title: "Combine Harvester Sharing",
      description: "Share combine harvester costs with neighboring farms",
      status: "active",
      participants: ["demo-user", "neighbor-farm-1", "neighbor-farm-2"],
      details: {
        equipment: "Case IH 8250 Combine",
        cost_split_method: "by_acres",
        usage_schedule: "rotating_weekly"
      },
      startDate: new Date("2025-09-01"),
      endDate: new Date("2025-10-31"),
      notes: "Saves $15,000 per farm annually",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.collaborations.set("collab-1", collab1);

    // Sample resource
    const resource1: EcosystemResource = {
      id: "resource-1",
      ownerId: "neighbor-farm-1",
      ownerName: "Smith Family Farm",
      resourceType: "equipment",
      title: "Seed Drill Available",
      description: "No-till seed drill available for rent during planting season",
      availability: {
        startDate: "2025-04-01",
        endDate: "2025-05-31",
        daysAvailable: ["monday", "tuesday", "wednesday", "thursday", "friday"]
      },
      pricing: {
        rate: 45,
        unit: "hour",
        minimumHours: 4
      },
      location: { lat: 40.7200, lng: -74.0100 },
      distanceKm: 8.5,
      rating: 4.8,
      reviewCount: 15,
      specifications: {
        width: "15 feet",
        seed_capacity: "120 bushels",
        compatible_seeds: ["corn", "soybeans", "wheat"]
      },
      status: "available",
      contact_info: {
        website: "https://smithfamilyfarm.com/equipment-rental",
        email: "rentals@smithfamilyfarm.com",
        phone: "+1-555-FARM-123"
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Additional sample resources with contact info
    const resource2: EcosystemResource = {
      id: "resource-2",
      ownerId: "local-coop",
      ownerName: "Green Valley Equipment Co-op",
      resourceType: "labor",
      title: "Harvest Crew Available",
      description: "Experienced harvest crew for corn and soybean operations",
      availability: {
        startDate: "2025-09-01",
        endDate: "2025-10-31"
      },
      pricing: {
        rate: 25,
        unit: "hour",
        minimumHours: 8
      },
      location: { lat: 40.7400, lng: -74.0200 },
      distanceKm: 12.3,
      rating: 4.6,
      reviewCount: 8,
      status: "available",
      contact_info: {
        email: "crew@greenvalleycoop.org",
        phone: "+1-555-HARVEST-1"
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const resource3: EcosystemResource = {
      id: "resource-3",
      ownerId: "tech-farm",
      ownerName: "TechFarm Solutions",
      resourceType: "consulting",
      title: "Precision Agriculture Consultation",
      description: "Expert consultation on GPS guidance and variable rate application",
      availability: {
        startDate: "2025-02-01",
        endDate: "2025-11-30"
      },
      pricing: {
        rate: 125,
        unit: "hour",
        minimumHours: 2
      },
      location: { lat: 40.7300, lng: -74.0050 },
      distanceKm: 5.8,
      rating: 4.9,
      reviewCount: 22,
      status: "available",
      contact_info: {
        website: "https://techfarmsolutions.com/consulting",
        email: "consultants@techfarmsolutions.com",
        phone: "+1-555-TECH-AGR"
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.resources.set("resource-1", resource1);
    this.resources.set("resource-2", resource2);
    this.resources.set("resource-3", resource3);

    // Sample knowledge
    const knowledge1: EcosystemKnowledge = {
      id: "knowledge-1",
      authorId: "expert-agronomist",
      authorName: "Dr. Sarah Johnson",
      title: "Optimizing Corn Yields in Clay Soils",
      content: "Clay soils present unique challenges for corn production, but with proper management techniques, excellent yields are achievable...",
      category: "crop_management",
      tags: ["corn", "clay_soil", "yield_optimization", "drainage"],
      farmTypes: ["grain-crop", "mixed"],
      region: "midwest",
      rating: 4.9,
      viewCount: 342,
      likeCount: 89,
      commentCount: 23,
      isVerified: true,
      lastUpdated: new Date("2025-01-15"),
      createdAt: new Date("2024-12-01"),
      updatedAt: new Date("2025-01-15")
    };

    this.knowledge.set("knowledge-1", knowledge1);

    // Sample farm metrics
    const metrics: FarmMetrics = {
      id: "metrics-demo-user",
      userId: "demo-user",
      period: "2025-01",
      sustainabilityScore: 75,
      efficiencyScore: 68,
      productivityIndex: 82,
      costPerUnit: 2.45,
      profitMargin: 18.5,
      carbonFootprint: 1250,
      waterUsage: 450,
      energyConsumption: 320,
      soilHealthIndex: 81,
      cropDiversityIndex: 3.2,
      equipmentUtilization: 78,
      laborEfficiency: 85,
      marketPerformance: 72,
      riskScore: 25,
      innovationIndex: 45,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.farmMetrics.set("metrics-demo-user", metrics);
  }

  // Field operations
  async getFieldsByUserId(userId: string): Promise<EcosystemField[]> {
    return Array.from(this.fields.values()).filter(field => field.userId === userId);
  }

  async getFieldById(id: string): Promise<EcosystemField | undefined> {
    return this.fields.get(id);
  }

  async createField(field: InsertEcosystemField): Promise<EcosystemField> {
    const newField: EcosystemField = {
      ...field,
      id: `field-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.fields.set(newField.id, newField);
    return newField;
  }

  async updateField(id: string, updates: Partial<EcosystemField>): Promise<EcosystemField | undefined> {
    const field = this.fields.get(id);
    if (!field) return undefined;
    
    const updatedField = { ...field, ...updates, updatedAt: new Date() };
    this.fields.set(id, updatedField);
    return updatedField;
  }

  async deleteField(id: string): Promise<boolean> {
    return this.fields.delete(id);
  }

  // Crop operations
  async getCropsByUserId(userId: string): Promise<EcosystemCrop[]> {
    return Array.from(this.crops.values()).filter(crop => crop.userId === userId);
  }

  async getCropsByFieldId(fieldId: string): Promise<EcosystemCrop[]> {
    return Array.from(this.crops.values()).filter(crop => crop.fieldId === fieldId);
  }

  async createCrop(crop: InsertEcosystemCrop): Promise<EcosystemCrop> {
    const newCrop: EcosystemCrop = {
      ...crop,
      id: `crop-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.crops.set(newCrop.id, newCrop);
    return newCrop;
  }

  async updateCrop(id: string, updates: Partial<EcosystemCrop>): Promise<EcosystemCrop | undefined> {
    const crop = this.crops.get(id);
    if (!crop) return undefined;
    
    const updatedCrop = { ...crop, ...updates, updatedAt: new Date() };
    this.crops.set(id, updatedCrop);
    return updatedCrop;
  }

  // Equipment operations
  async getEquipmentByUserId(userId: string): Promise<EcosystemEquipment[]> {
    return Array.from(this.equipment.values()).filter(eq => eq.userId === userId);
  }

  async createEquipment(equipment: InsertEcosystemEquipment): Promise<EcosystemEquipment> {
    const newEquipment: EcosystemEquipment = {
      ...equipment,
      id: `eq-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.equipment.set(newEquipment.id, newEquipment);
    return newEquipment;
  }

  async updateEquipment(id: string, updates: Partial<EcosystemEquipment>): Promise<EcosystemEquipment | undefined> {
    const equipment = this.equipment.get(id);
    if (!equipment) return undefined;
    
    const updatedEquipment = { ...equipment, ...updates, updatedAt: new Date() };
    this.equipment.set(id, updatedEquipment);
    return updatedEquipment;
  }

  // Task operations
  async getTasksByUserId(userId: string): Promise<EcosystemTask[]> {
    return Array.from(this.tasks.values()).filter(task => task.userId === userId);
  }

  async createTask(task: InsertEcosystemTask): Promise<EcosystemTask> {
    const newTask: EcosystemTask = {
      ...task,
      id: `task-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.tasks.set(newTask.id, newTask);
    return newTask;
  }

  async updateTask(id: string, updates: Partial<EcosystemTask>): Promise<EcosystemTask | undefined> {
    const task = this.tasks.get(id);
    if (!task) return undefined;
    
    const updatedTask = { ...task, ...updates, updatedAt: new Date() };
    this.tasks.set(id, updatedTask);
    return updatedTask;
  }

  // Collaboration operations
  async getCollaborationsByUserId(userId: string): Promise<EcosystemCollaboration[]> {
    return Array.from(this.collaborations.values()).filter(collab => 
      collab.userId === userId || collab.participants.includes(userId)
    );
  }

  async createCollaboration(collaboration: InsertEcosystemCollaboration): Promise<EcosystemCollaboration> {
    const newCollaboration: EcosystemCollaboration = {
      ...collaboration,
      id: `collab-${Date.now()}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.collaborations.set(newCollaboration.id, newCollaboration);
    return newCollaboration;
  }

  // Resource operations
  async getAvailableResources(filters?: { 
    resourceType?: string; 
    location?: { lat: number; lng: number; radius: number };
    dateRange?: { start: string; end: string };
  }): Promise<EcosystemResource[]> {
    let resources = Array.from(this.resources.values()).filter(r => r.status === 'available');
    
    if (filters?.resourceType) {
      resources = resources.filter(r => r.resourceType === filters.resourceType);
    }
    
    return resources;
  }

  async createResource(resource: InsertEcosystemResource): Promise<EcosystemResource> {
    const newResource: EcosystemResource = {
      ...resource,
      id: `resource-${Date.now()}`,
      rating: 0,
      reviewCount: 0,
      status: 'available',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.resources.set(newResource.id, newResource);
    return newResource;
  }

  // Knowledge operations
  async getKnowledgeArticles(filters?: {
    category?: string;
    farmType?: string;
    tags?: string[];
  }): Promise<EcosystemKnowledge[]> {
    let articles = Array.from(this.knowledge.values());
    
    if (filters?.category) {
      articles = articles.filter(a => a.category === filters.category);
    }
    
    if (filters?.farmType) {
      articles = articles.filter(a => a.farmTypes.includes(filters.farmType!));
    }
    
    if (filters?.tags && filters.tags.length > 0) {
      articles = articles.filter(a => 
        filters.tags!.some(tag => a.tags.includes(tag))
      );
    }
    
    return articles.sort((a, b) => b.rating - a.rating);
  }

  async createKnowledgeArticle(article: InsertEcosystemKnowledge): Promise<EcosystemKnowledge> {
    const newArticle: EcosystemKnowledge = {
      ...article,
      id: `knowledge-${Date.now()}`,
      rating: 0,
      viewCount: 0,
      likeCount: 0,
      commentCount: 0,
      isVerified: false,
      lastUpdated: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.knowledge.set(newArticle.id, newArticle);
    return newArticle;
  }

  // Metrics operations
  async getFarmMetrics(userId: string, period?: string): Promise<FarmMetrics | undefined> {
    const key = period ? `metrics-${userId}-${period}` : `metrics-${userId}`;
    return this.farmMetrics.get(key) || this.farmMetrics.get(`metrics-${userId}`);
  }

  async updateFarmMetrics(userId: string, metrics: Partial<FarmMetrics>): Promise<FarmMetrics> {
    const existing = this.farmMetrics.get(`metrics-${userId}`);
    const updated: FarmMetrics = {
      id: `metrics-${userId}`,
      userId,
      period: new Date().toISOString().substring(0, 7), // YYYY-MM
      sustainabilityScore: 75,
      efficiencyScore: 68,
      productivityIndex: 82,
      costPerUnit: 2.45,
      profitMargin: 18.5,
      carbonFootprint: 1250,
      waterUsage: 450,
      energyConsumption: 320,
      soilHealthIndex: 81,
      cropDiversityIndex: 3.2,
      equipmentUtilization: 78,
      laborEfficiency: 85,
      marketPerformance: 72,
      riskScore: 25,
      innovationIndex: 45,
      createdAt: existing?.createdAt || new Date(),
      updatedAt: new Date(),
      ...existing,
      ...metrics
    };
    
    this.farmMetrics.set(`metrics-${userId}`, updated);
    return updated;
  }
}

export const ecosystemStorage = new EcosystemStorage();