import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy,
  Timestamp 
} from "firebase/firestore";
import { db } from "@shared/firebase-config";
import { 
  User, 
  CropAdvisory, 
  PestDetection, 
  Expense,
  MarketplaceItem,
  FinancialPlan,
  InsertUser,
  InsertCropAdvisory,
  InsertPestDetection,
  InsertExpense,
  InsertMarketplaceItem,
  InsertFinancialPlan
} from "@shared/schema";

// Collection names
const COLLECTIONS = {
  users: 'users',
  cropAdvisories: 'cropAdvisories',
  pestDetections: 'pestDetections',
  expenses: 'expenses'
};

// Helper function to convert Firestore timestamp to Date
const convertTimestamp = (data: any) => {
  if (data.createdAt && data.createdAt.toDate) {
    data.createdAt = data.createdAt.toDate();
  }
  return data;
};

export class FirestoreStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    try {
      const userDoc = await getDoc(doc(db, COLLECTIONS.users, id));
      if (userDoc.exists()) {
        return convertTimestamp({ id: userDoc.id, ...userDoc.data() }) as User;
      }
      return undefined;
    } catch (error) {
      console.error('Error getting user:', error);
      return undefined;
    }
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    try {
      const q = query(
        collection(db, COLLECTIONS.users), 
        where("username", "==", username)
      );
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0];
        return convertTimestamp({ id: userDoc.id, ...userDoc.data() }) as User;
      }
      return undefined;
    } catch (error) {
      console.error('Error getting user by username:', error);
      return undefined;
    }
  }

  async createUser(user: InsertUser): Promise<User> {
    try {
      const userData = {
        ...user,
        subscriptionStatus: 'free' as const,
        createdAt: Timestamp.now()
      };
      
      const docRef = await addDoc(collection(db, COLLECTIONS.users), userData);
      const newUser = {
        id: docRef.id,
        ...userData,
        createdAt: userData.createdAt.toDate()
      } as User;
      
      return newUser;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  // Crop advisory methods
  async createCropAdvisory(advisory: InsertCropAdvisory & { recommendation: string }): Promise<CropAdvisory> {
    try {
      const advisoryData = {
        ...advisory,
        createdAt: Timestamp.now()
      };
      
      const docRef = await addDoc(collection(db, COLLECTIONS.cropAdvisories), advisoryData);
      const newAdvisory = {
        id: docRef.id,
        ...advisoryData,
        createdAt: advisoryData.createdAt.toDate()
      } as CropAdvisory;
      
      return newAdvisory;
    } catch (error) {
      console.error('Error creating crop advisory:', error);
      throw error;
    }
  }

  async getCropAdvisoriesByUser(userId: string): Promise<CropAdvisory[]> {
    try {
      // Simple query without orderBy to avoid index requirement
      const q = query(
        collection(db, COLLECTIONS.cropAdvisories),
        where("userId", "==", userId)
      );
      
      const querySnapshot = await getDocs(q);
      const advisories = querySnapshot.docs.map(doc => 
        convertTimestamp({ id: doc.id, ...doc.data() }) as CropAdvisory
      );
      
      // Sort in memory by createdAt (newest first)
      return advisories.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (error) {
      console.error('Error getting crop advisories:', error);
      return [];
    }
  }

  // Pest detection methods
  async createPestDetection(detection: InsertPestDetection): Promise<PestDetection> {
    try {
      const detectionData = {
        ...detection,
        createdAt: Timestamp.now()
      };
      
      const docRef = await addDoc(collection(db, COLLECTIONS.pestDetections), detectionData);
      const newDetection = {
        id: docRef.id,
        ...detectionData,
        createdAt: detectionData.createdAt.toDate()
      } as PestDetection;
      
      return newDetection;
    } catch (error) {
      console.error('Error creating pest detection:', error);
      throw error;
    }
  }

  async getPestDetectionsByUser(userId: string): Promise<PestDetection[]> {
    try {
      // Simple query without orderBy to avoid index requirement
      const q = query(
        collection(db, COLLECTIONS.pestDetections),
        where("userId", "==", userId)
      );
      
      const querySnapshot = await getDocs(q);
      const detections = querySnapshot.docs.map(doc => 
        convertTimestamp({ id: doc.id, ...doc.data() }) as PestDetection
      );
      
      // Sort in memory by createdAt (newest first)
      return detections.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (error) {
      console.error('Error getting pest detections:', error);
      return [];
    }
  }

  // Expense methods
  async createExpense(expense: InsertExpense): Promise<Expense> {
    try {
      const expenseData = {
        ...expense,
        createdAt: Timestamp.now()
      };
      
      const docRef = await addDoc(collection(db, COLLECTIONS.expenses), expenseData);
      const newExpense = {
        id: docRef.id,
        ...expenseData,
        createdAt: expenseData.createdAt.toDate()
      } as Expense;
      
      return newExpense;
    } catch (error) {
      console.error('Error creating expense:', error);
      throw error;
    }
  }

  async getExpensesByUser(userId: string): Promise<Expense[]> {
    try {
      // Simple query without orderBy to avoid index requirement
      const q = query(
        collection(db, COLLECTIONS.expenses),
        where("userId", "==", userId)
      );
      
      const querySnapshot = await getDocs(q);
      const expenses = querySnapshot.docs.map(doc => 
        convertTimestamp({ id: doc.id, ...doc.data() }) as Expense
      );
      
      // Sort in memory by createdAt (newest first)
      return expenses.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (error) {
      console.error('Error getting expenses:', error);
      return [];
    }
  }

  async getExpensesByUserAndMonth(userId: string, month: number, year: number): Promise<Expense[]> {
    try {
      const allExpenses = await this.getExpensesByUser(userId);
      
      return allExpenses.filter((expense) => {
        if (!expense.createdAt) return false;
        const expenseDate = new Date(expense.createdAt);
        return expenseDate.getMonth() === month && expenseDate.getFullYear() === year;
      });
    } catch (error) {
      console.error('Error getting monthly expenses:', error);
      return [];
    }
  }

  // Marketplace methods
  async getMarketplaceItems(): Promise<MarketplaceItem[]> {
    try {
      const q = query(collection(db, 'marketplace'));
      const querySnapshot = await getDocs(q);
      const items = querySnapshot.docs.map(doc => 
        convertTimestamp({ id: doc.id, ...doc.data() }) as MarketplaceItem
      );
      return items.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (error) {
      console.error('Error getting marketplace items:', error);
      return [];
    }
  }

  async createMarketplaceItem(item: InsertMarketplaceItem & { seller?: string }): Promise<MarketplaceItem> {
    try {
      const itemData = {
        ...item,
        seller: item.seller || 'Demo User',
        createdAt: Timestamp.now()
      };
      
      const docRef = await addDoc(collection(db, 'marketplace'), itemData);
      const newItem = {
        id: docRef.id,
        ...itemData,
        createdAt: itemData.createdAt.toDate()
      } as MarketplaceItem;
      
      return newItem;
    } catch (error) {
      console.error('Error creating marketplace item:', error);
      throw error;
    }
  }

  // Financial planning methods
  async createFinancialPlan(plan: InsertFinancialPlan & { advice: string }): Promise<FinancialPlan> {
    try {
      const planData = {
        ...plan,
        createdAt: Timestamp.now()
      };
      
      const docRef = await addDoc(collection(db, 'financial_plans'), planData);
      const newPlan = {
        id: docRef.id,
        ...planData,
        createdAt: planData.createdAt.toDate()
      } as FinancialPlan;
      
      return newPlan;
    } catch (error) {
      console.error('Error creating financial plan:', error);
      throw error;
    }
  }

  async getFinancialPlansByUser(userId: string): Promise<FinancialPlan[]> {
    try {
      const q = query(
        collection(db, 'financial_plans'),
        where("userId", "==", userId)
      );
      
      const querySnapshot = await getDocs(q);
      const plans = querySnapshot.docs.map(doc => 
        convertTimestamp({ id: doc.id, ...doc.data() }) as FinancialPlan
      );
      
      return plans.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (error) {
      console.error('Error getting financial plans:', error);
      return [];
    }
  }
}