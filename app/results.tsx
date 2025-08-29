import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, useColorScheme, ActivityIndicator, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, MapPin, Calendar, CircleCheck as CheckCircle, CircleAlert as AlertCircle, Truck, Factory, Shield, Award, Download, Share, MoveHorizontal as MoreHorizontal, Package } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLotData } from '@/utils/firebase';
import { traceabilityAPI } from '@/services/traceabilityApi';

interface TraceabilityStage {
  step: string;
  date: string;
  location?: string;
  status?: 'completed' | 'pending' | 'warning' | 'critical';
  details?: string;
  operator?: string;
  temperature?: string;
  humidity?: string;
}

interface QualityMetric {
  name: string;
  value: string;
  status: 'pass' | 'warning' | 'fail';
  threshold?: string;
}

interface TraceabilityData {
  lotNumber: string;
  origin: string;
  product?: string;
  stages: TraceabilityStage[];
  currentStatus?: string;
  qualityChecks?: number;
  certifications?: string[];
  qualityMetrics?: QualityMetric[];
  riskScore?: number;
  complianceScore?: number;
  lastUpdated?: string;
}

export default function ResultsScreen() {
  const [data, setData] = useState<TraceabilityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  
  const router = useRouter();
  const { lotNumber } = useLocalSearchParams<{ lotNumber: string }>();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { width } = Dimensions.get('window');

  const styles = createStyles(isDark, width);

  useEffect(() => {
    if (lotNumber) {
      fetchTraceabilityData(lotNumber);
    }
  }, [lotNumber]);

  const fetchTraceabilityData = async (lot: string) => {
    try {
      setLoading(true);
      setError(null);

      // First, try to load from cache for offline mode
      const cachedData = await AsyncStorage.getItem(`traceability_${lot}`);
      if (cachedData) {
        setData(JSON.parse(cachedData));
        setOffline(true);
        setLoading(false);
        return;
      }

      // Try to get data from Firebase (which handles fallbacks)
      try {
        const traceabilityData = await traceabilityAPI.getTraceabilityData(lot);
        setData(traceabilityData);
        setOffline(false);

        // Cache the data
        await AsyncStorage.setItem(`traceability_${lot}`, JSON.stringify(traceabilityData));
        
        // Save to search history
        await saveToHistory(lot, traceabilityData.origin, traceabilityData.product);
        
      } catch (apiError) {
        console.error('Error fetching from Firebase:', apiError);
        setError('Failed to load traceability information. Please verify the lot number and try again.');
      }
      
    } catch (error) {
      console.error('Error fetching traceability data:', error);
      setError('Failed to load traceability information. Please verify the lot number and try again.');
    } finally {
      setLoading(false);
    }
  };

  const saveToHistory = async (lot: string, origin: string, product?: string) => {
    try {
      const historyData = await AsyncStorage.getItem('searchHistory');
      let history = historyData ? JSON.parse(historyData) : [];
      
      // Remove existing entry if it exists
      history = history.filter((item: any) => item.lotNumber !== lot);
      
      // Add new entry at the beginning
      history.unshift({
        lotNumber: lot,
        origin,
        product,
        timestamp: new Date().toISOString(),
      });
      
      // Keep only last 10 entries for enterprise use
      history = history.slice(0, 10);
      
      await AsyncStorage.setItem('searchHistory', JSON.stringify(history));
    } catch (error) {
      console.error('Error saving to history:', error);
    }
  };

  const getStageIcon = (step: string) => {
    const iconProps = { size: 24, color: "#10B981" };
    switch (step.toLowerCase()) {
      case 'harvested': return <MapPin {...iconProps} />;
      case 'quality inspection': case 'quality check': return <Shield {...iconProps} />;
      case 'processing & packaging': case 'processed': return <Factory {...iconProps} />;
      case 'cold storage': case 'storage': return <Package {...iconProps} />;
      case 'logistics dispatch': case 'shipped': return <Truck {...iconProps} />;
      case 'in transit': return <Truck {...iconProps} color="#3B82F6" />;
      case 'final delivery': case 'delivered': return <CheckCircle {...iconProps} />;
      default: return <Calendar {...iconProps} />;
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'completed': return '#10B981';
      case 'warning': return '#F59E0B';
      case 'pending': return '#3B82F6';
      case 'critical': return '#EF4444';
      default: return '#10B981';
    }
  };

  const getQualityStatusColor = (status: string) => {
    switch (status) {
      case 'pass': return '#10B981';
      case 'warning': return '#F59E0B';
      case 'fail': return '#EF4444';
      default: return '#6B7280';
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <View style={styles.loadingSpinner}>
            <ActivityIndicator size="large" color="#10B981" />
          </View>
          <Text style={styles.loadingTitle}>Processing Traceability Data</Text>
          <Text style={styles.loadingText}>Analyzing supply chain information...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !data) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color={isDark ? '#FFFFFF' : '#0F172A'} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Traceability Report</Text>
          <View style={{ width: 40 }} />
        </View>
        
        <View style={styles.errorContainer}>
          <View style={styles.errorIcon}>
            <AlertCircle size={64} color="#EF4444" />
          </View>
          <Text style={styles.errorTitle}>Data Not Found</Text>
          <Text style={styles.errorDescription}>
            {error || `No traceability data found for lot number "${lotNumber}". Please verify the lot number and ensure it's registered in our system.`}
          </Text>
          <View style={styles.errorActions}>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => fetchTraceabilityData(lotNumber!)}
            >
              <Text style={styles.retryButtonText}>Retry Search</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Text style={styles.backButtonText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color={isDark ? '#FFFFFF' : '#0F172A'} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Traceability Report</Text>
          <Text style={styles.headerSubtitle}>Industrial Analysis</Text>
        </View>
        <TouchableOpacity style={styles.headerButton}>
          <MoreHorizontal size={24} color={isDark ? '#FFFFFF' : '#0F172A'} />
        </TouchableOpacity>
      </View>

      {offline && (
        <View style={styles.offlineBanner}>
          <AlertCircle size={16} color="#FFFFFF" />
          <Text style={styles.offlineText}>Viewing cached data (offline mode)</Text>
        </View>
      )}

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Product Overview */}
        <View style={styles.overviewCard}>
          <View style={styles.overviewHeader}>
            <View>
              <Text style={styles.lotNumberTitle}>#{data.lotNumber}</Text>
              {data.product && <Text style={styles.productName}>{data.product}</Text>}
              <Text style={styles.originText}>{data.origin}</Text>
            </View>
            {data.currentStatus && (
              <View style={styles.statusContainer}>
                <View style={styles.statusBadge}>
                  <CheckCircle size={16} color="#FFFFFF" />
                  <Text style={styles.statusText}>{data.currentStatus}</Text>
                </View>
              </View>
            )}
          </View>
          
          {data.lastUpdated && (
            <Text style={styles.lastUpdated}>
              Last updated: {new Date(data.lastUpdated).toLocaleString()}
            </Text>
          )}
        </View>

        {/* Firebase Lot Data Display */}
        {data && (
          <View style={styles.lotDataCard}>
            <Text style={styles.sectionTitle}>Lot Information</Text>
            
            <View style={styles.dataRow}>
              <Text style={styles.dataLabel}>Lot Number:</Text>
              <Text style={styles.dataValue}>{data.lotNumber}</Text>
            </View>
            
            <View style={styles.dataRow}>
              <Text style={styles.dataLabel}>Status:</Text>
              <Text style={styles.dataValue}>{data.currentStatus || 'N/A'}</Text>
            </View>
            
            {/* Harvest Information */}
            {(data as any).harvest && (
              <>
                <View style={styles.dataRow}>
                  <Text style={styles.dataLabel}>Farm:</Text>
                  <Text style={styles.dataValue}>{(data as any).harvest.farmName || 'N/A'}</Text>
                </View>
                
                <View style={styles.dataRow}>
                  <Text style={styles.dataLabel}>Harvest Date:</Text>
                  <Text style={styles.dataValue}>{(data as any).harvest.date || 'N/A'}</Text>
                </View>
              </>
            )}
            
            {/* Transport Information */}
            {(data as any).transport && (
              <View style={styles.dataRow}>
                <Text style={styles.dataLabel}>Transport:</Text>
                <Text style={styles.dataValue}>{(data as any).transport.company || 'N/A'}</Text>
              </View>
            )}
            
            {/* Export Information */}
            {(data as any).export && (
              <View style={styles.dataRow}>
                <Text style={styles.dataLabel}>Export Destination:</Text>
                <Text style={styles.dataValue}>{(data as any).export.destination || 'N/A'}</Text>
              </View>
            )}
            
            {/* Delivery Information */}
            {(data as any).delivery && (
              <View style={styles.dataRow}>
                <Text style={styles.dataLabel}>Delivery Client:</Text>
                <Text style={styles.dataValue}>{(data as any).delivery.customer || 'N/A'}</Text>
              </View>
            )}
          </View>
        )}

        {/* Key Metrics */}
        <View style={styles.metricsCard}>
          <Text style={styles.sectionTitle}>Key Performance Indicators</Text>
          <View style={styles.metricsGrid}>
            <View style={styles.metricItem}>
              <Text style={styles.metricValue}>{data.qualityChecks || 0}</Text>
              <Text style={styles.metricLabel}>Quality Checks</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={[styles.metricValue, { color: '#10B981' }]}>{data.complianceScore || 98}%</Text>
              <Text style={styles.metricLabel}>Compliance</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={[styles.metricValue, { color: '#F59E0B' }]}>{data.riskScore || 2}/10</Text>
              <Text style={styles.metricLabel}>Risk Score</Text>
            </View>
          </View>
        </View>

        {/* Quality Metrics */}
        {data.qualityMetrics && (
          <View style={styles.qualityCard}>
            <Text style={styles.sectionTitle}>Quality Control Metrics</Text>
            {data.qualityMetrics.map((metric, index) => (
              <View key={index} style={styles.qualityMetric}>
                <View style={styles.qualityHeader}>
                  <Text style={styles.qualityName}>{metric.name}</Text>
                  <View style={[styles.qualityStatus, { backgroundColor: getQualityStatusColor(metric.status) + '20' }]}>
                    <Text style={[styles.qualityStatusText, { color: getQualityStatusColor(metric.status) }]}>
                      {metric.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <View style={styles.qualityDetails}>
                  <Text style={styles.qualityValue}>{metric.value}</Text>
                  {metric.threshold && (
                    <Text style={styles.qualityThreshold}>Threshold: {metric.threshold}</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Certifications */}
        {data.certifications && data.certifications.length > 0 && (
          <View style={styles.certificationsCard}>
            <Text style={styles.sectionTitle}>Certifications & Standards</Text>
            <View style={styles.certificationsGrid}>
              {data.certifications.map((cert, index) => (
                <View key={index} style={styles.certificationBadge}>
                  <Award size={16} color="#F59E0B" />
                  <Text style={styles.certificationText}>{cert}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Supply Chain Timeline */}
        <View style={styles.timelineCard}>
          <Text style={styles.sectionTitle}>Supply Chain Journey</Text>
          {data.stages.map((stage, index) => (
            <View key={index} style={styles.timelineItem}>
              <View style={styles.timelineLeft}>
                <View style={styles.timelineIcon}>
                  {getStageIcon(stage.step)}
                </View>
                {index < data.stages.length - 1 && <View style={styles.timelineLine} />}
              </View>
              
              <View style={styles.timelineContent}>
                <View style={styles.stageHeader}>
                  <Text style={styles.stageTitle}>{stage.step}</Text>
                  <View style={[styles.stageBadge, { backgroundColor: getStatusColor(stage.status) + '20' }]}>
                    <Text style={[styles.stageStatus, { color: getStatusColor(stage.status) }]}>
                      {stage.status?.toUpperCase() || 'COMPLETED'}
                    </Text>
                  </View>
                </View>
                
                <Text style={styles.stageDate}>
                  {new Date(stage.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </Text>
                
                {stage.location && (
                  <Text style={styles.stageLocation}>📍 {stage.location}</Text>
                )}
                
                {stage.operator && (
                  <Text style={styles.stageOperator}>👤 {stage.operator}</Text>
                )}
                
                {(stage.temperature || stage.humidity) && (
                  <View style={styles.environmentalData}>
                    {stage.temperature && (
                      <Text style={styles.environmentalText}>🌡️ {stage.temperature}</Text>
                    )}
                    {stage.humidity && (
                      <Text style={styles.environmentalText}>💧 {stage.humidity}</Text>
                    )}
                  </View>
                )}
                
                {stage.details && (
                  <Text style={styles.stageDetails}>{stage.details}</Text>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton}>
            <Download size={20} color="#3B82F6" />
            <Text style={styles.actionButtonText}>Export Report</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Share size={20} color="#8B5CF6" />
            <Text style={styles.actionButtonText}>Share Data</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (isDark: boolean, width: number) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: isDark ? '#334155' : '#E2E8F0',
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: isDark ? '#334155' : '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: isDark ? '#94A3B8' : '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  offlineBanner: {
    backgroundColor: '#F59E0B',
    paddingVertical: 12,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  offlineText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  loadingSpinner: {
    marginBottom: 24,
  },
  loadingTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  loadingText: {
    fontSize: 16,
    color: isDark ? '#94A3B8' : '#64748B',
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#EF4444' + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  errorDescription: {
    fontSize: 16,
    color: isDark ? '#94A3B8' : '#64748B',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
    fontWeight: '500',
  },
  errorActions: {
    flexDirection: 'row',
    gap: 16,
  },
  retryButton: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  backButton: {
    backgroundColor: isDark ? '#334155' : '#F1F5F9',
    borderRadius: 12,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  backButtonText: {
    color: isDark ? '#FFFFFF' : '#0F172A',
    fontSize: 16,
    fontWeight: '700',
  },
  overviewCard: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginTop: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1,
    borderColor: isDark ? '#334155' : '#E2E8F0',
  },
  overviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  lotNumberTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  productName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#10B981',
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  originText: {
    fontSize: 16,
    color: isDark ? '#94A3B8' : '#64748B',
    fontWeight: '500',
  },
  statusContainer: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    backgroundColor: '#10B981',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  lastUpdated: {
    fontSize: 12,
    color: isDark ? '#64748B' : '#94A3B8',
    fontWeight: '500',
  },
  metricsCard: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 20,
    letterSpacing: -0.3,
  },
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '800',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: isDark ? '#94A3B8' : '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  qualityCard: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  qualityMetric: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: isDark ? '#334155' : '#F1F5F9',
  },
  qualityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  qualityName: {
    fontSize: 16,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#0F172A',
    flex: 1,
  },
  qualityStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  qualityStatusText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  qualityDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qualityValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#10B981',
  },
  qualityThreshold: {
    fontSize: 12,
    color: isDark ? '#64748B' : '#94A3B8',
    fontWeight: '500',
  },
  certificationsCard: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  certificationsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  certificationBadge: {
    backgroundColor: '#F59E0B' + '20',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  certificationText: {
    fontSize: 12,
    color: '#F59E0B',
    fontWeight: '700',
  },
  timelineCard: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  timelineLeft: {
    alignItems: 'center',
    marginRight: 20,
  },
  timelineIcon: {
    width: 48,
    height: 48,
    backgroundColor: '#10B981' + '20',
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: isDark ? '#334155' : '#E2E8F0',
  },
  timelineContent: {
    flex: 1,
  },
  stageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  stageTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    flex: 1,
    letterSpacing: -0.3,
  },
  stageBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  stageStatus: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  stageDate: {
    fontSize: 14,
    color: isDark ? '#94A3B8' : '#64748B',
    fontWeight: '600',
    marginBottom: 6,
  },
  stageLocation: {
    fontSize: 14,
    color: isDark ? '#94A3B8' : '#64748B',
    marginBottom: 4,
    fontWeight: '500',
  },
  stageOperator: {
    fontSize: 14,
    color: isDark ? '#94A3B8' : '#64748B',
    marginBottom: 8,
    fontWeight: '500',
  },
  environmentalData: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  environmentalText: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '600',
  },
  stageDetails: {
    fontSize: 14,
    color: isDark ? '#64748B' : '#94A3B8',
    fontStyle: 'italic',
    lineHeight: 20,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  actionButton: {
    flex: 1,
    backgroundColor: isDark ? '#334155' : '#F1F5F9',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: isDark ? '#475569' : '#E2E8F0',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: isDark ? '#94A3B8' : '#64748B',
  },
  lotDataCard: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: isDark ? '#334155' : '#F1F5F9',
  },
  dataLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: isDark ? '#94A3B8' : '#64748B',
    flex: 1,
  },
  dataValue: {
    fontSize: 16,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    flex: 1,
    textAlign: 'right',
  },
});