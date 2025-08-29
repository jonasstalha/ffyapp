import AsyncStorage from '@react-native-async-storage/async-storage';
import { HistoryItem, TraceabilityData } from '@/types/traceability';

export const StorageKeys = {
  SEARCH_HISTORY: 'searchHistory',
  TRACEABILITY_PREFIX: 'traceability_',
} as const;

export class StorageService {
  static async saveToHistory(lotNumber: string, origin: string): Promise<void> {
    try {
      const historyData = await AsyncStorage.getItem(StorageKeys.SEARCH_HISTORY);
      let history: HistoryItem[] = historyData ? JSON.parse(historyData) : [];
      
      // Remove existing entry if it exists
      history = history.filter(item => item.lotNumber !== lotNumber);
      
      // Add new entry at the beginning
      history.unshift({
        lotNumber,
        origin,
        timestamp: new Date().toISOString(),
      });
      
      // Keep only last 5 entries
      history = history.slice(0, 5);
      
      await AsyncStorage.setItem(StorageKeys.SEARCH_HISTORY, JSON.stringify(history));
    } catch (error) {
      console.error('Error saving to history:', error);
    }
  }

  static async getHistory(): Promise<HistoryItem[]> {
    try {
      const historyData = await AsyncStorage.getItem(StorageKeys.SEARCH_HISTORY);
      return historyData ? JSON.parse(historyData) : [];
    } catch (error) {
      console.error('Error loading history:', error);
      return [];
    }
  }

  static async clearHistory(): Promise<void> {
    try {
      await AsyncStorage.removeItem(StorageKeys.SEARCH_HISTORY);
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  }

  static async cacheTraceabilityData(lotNumber: string, data: TraceabilityData): Promise<void> {
    try {
      const key = `${StorageKeys.TRACEABILITY_PREFIX}${lotNumber}`;
      await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Error caching traceability data:', error);
    }
  }

  static async getCachedTraceabilityData(lotNumber: string): Promise<TraceabilityData | null> {
    try {
      const key = `${StorageKeys.TRACEABILITY_PREFIX}${lotNumber}`;
      const cachedData = await AsyncStorage.getItem(key);
      return cachedData ? JSON.parse(cachedData) : null;
    } catch (error) {
      console.error('Error loading cached traceability data:', error);
      return null;
    }
  }
}