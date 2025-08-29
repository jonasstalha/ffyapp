export interface TraceabilityStage {
  step: string;
  date: string;
  location?: string;
  status?: 'completed' | 'pending' | 'warning' | 'critical';
  details?: string;
  operator?: string;
  temperature?: string;
  humidity?: string;
  batchId?: string;
  equipmentId?: string;
}

export interface QualityMetric {
  name: string;
  value: string;
  status: 'pass' | 'warning' | 'fail';
  threshold?: string;
  unit?: string;
  testMethod?: string;
  inspector?: string;
}

export interface Certification {
  name: string;
  issuer: string;
  validUntil: string;
  certificateNumber: string;
  status: 'active' | 'expired' | 'pending';
}

export interface TraceabilityData {
  lotNumber: string;
  origin: string;
  product?: string;
  productCategory?: string;
  stages: TraceabilityStage[];
  currentStatus?: string;
  qualityChecks?: number;
  certifications?: string[];
  qualityMetrics?: QualityMetric[];
  riskScore?: number;
  complianceScore?: number;
  lastUpdated?: string;
  harvestDate?: string;
  expiryDate?: string;
  batchSize?: number;
  supplierCode?: string;
  processingFacility?: string;
  distributionChannel?: string;
}

export interface HistoryItem {
  lotNumber: string;
  timestamp: string;
  origin: string;
  product?: string;
  status?: 'success' | 'warning' | 'error';
  scanType?: 'qr' | 'manual';
  userId?: string;
  deviceId?: string;
}

export interface DashboardStats {
  totalScans: number;
  activeProducts: number;
  qualityScore: number;
  complianceRate: number;
  riskAlerts: number;
  lastScanTime: string | null;
  weeklyTrend: number;
  monthlyTrend: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
  requestId: string;
}

export interface SearchFilters {
  dateFrom?: string;
  dateTo?: string;
  origin?: string;
  productCategory?: string;
  status?: string;
  riskLevel?: 'low' | 'medium' | 'high';
}