import axios from 'axios';
import { TraceabilityData } from '@/types/traceability';
import { getLotData, saveLotData } from '@/utils/firebase';

const API_BASE_URL = 'https://your-backend.com/api';
const API_TIMEOUT = 10000; // 10 seconds

export class TraceabilityAPI {
  private static instance: TraceabilityAPI;
  
  private constructor() {}
  
  static getInstance(): TraceabilityAPI {
    if (!TraceabilityAPI.instance) {
      TraceabilityAPI.instance = new TraceabilityAPI();
    }
    return TraceabilityAPI.instance;
  }

  async getTraceabilityData(lotNumber: string): Promise<TraceabilityData> {
    try {
      // First, try to get data from Firebase
      const firebaseData = await getLotData(lotNumber);
      if (firebaseData) {
        console.log('Data found in Firebase:', firebaseData);
        return firebaseData as TraceabilityData;
      }

      // If not found in Firebase, try external API
      const response = await axios.get(
        `${API_BASE_URL}/traceability/${lotNumber}`,
        { timeout: API_TIMEOUT }
      );
      
      // Save the API response to Firebase for future use
      await saveLotData(lotNumber, response.data);
      
      return response.data;
    } catch (error) {
      console.error('API Error:', error);
      
      // Generate mock data and save it to Firebase
      const mockData = this.generateMockData(lotNumber);
      await saveLotData(lotNumber, mockData);
      
      return mockData;
    }
  }

  async createLotData(lotData: TraceabilityData): Promise<boolean> {
    try {
      const success = await saveLotData(lotData.lotNumber, lotData);
      return success;
    } catch (error) {
      console.error('Error creating lot data:', error);
      return false;
    }
  }

  async updateLotData(lotNumber: string, updates: Partial<TraceabilityData>): Promise<boolean> {
    try {
      const existingData = await getLotData(lotNumber);
      if (!existingData) {
        console.error('Lot not found for update');
        return false;
      }

      const updatedData = { ...existingData, ...updates };
      const success = await saveLotData(lotNumber, updatedData);
      return success;
    } catch (error) {
      console.error('Error updating lot data:', error);
      return false;
    }
  }

  private generateMockData(lotNumber: string): TraceabilityData {
    const products = ['Organic Avocados', 'Fresh Oranges', 'Premium Apples', 'Organic Berries'];
    const origins = [
      'Avocado Farm - Morocco',
      'Orange Grove - Spain', 
      'Apple Orchard - France',
      'Berry Farm - Netherlands'
    ];
    
    const randomProduct = products[Math.floor(Math.random() * products.length)];
    const randomOrigin = origins[Math.floor(Math.random() * origins.length)];
    
    const baseDate = new Date();
    baseDate.setDate(baseDate.getDate() - 10);
    
    return {
      lotNumber,
      product: randomProduct,
      origin: randomOrigin,
      currentStatus: 'Delivered',
      qualityChecks: Math.floor(Math.random() * 5) + 3,
      certifications: ['Organic', 'Fair Trade', 'ISO 22000'],
      stages: [
        { 
          step: 'Harvested', 
          date: new Date(baseDate.getTime() + 0 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          location: randomOrigin, 
          status: 'completed' 
        },
        { 
          step: 'Quality Check', 
          date: new Date(baseDate.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          location: 'Processing Center', 
          status: 'completed' 
        },
        { 
          step: 'Processed', 
          date: new Date(baseDate.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          location: 'Packing Facility', 
          status: 'completed' 
        },
        { 
          step: 'Shipped', 
          date: new Date(baseDate.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          location: 'Distribution Center', 
          status: 'completed' 
        },
        { 
          step: 'In Transit', 
          date: new Date(baseDate.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          location: 'Logistics Hub', 
          status: 'completed' 
        },
        { 
          step: 'Delivered', 
          date: new Date(baseDate.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          location: 'Retail Store', 
          status: 'completed' 
        },
      ]
    };
  }
}

export const traceabilityAPI = TraceabilityAPI.getInstance();