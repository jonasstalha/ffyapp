import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, useColorScheme, ScrollView, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { QrCode, CreditCard as Edit3, ChartBar as BarChart3, Shield, Clock, TrendingUp, Users, Package } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLanguage } from '@/contexts/LanguageContext';
import Logo from '@/components/Logo';

interface DashboardStats {
  totalScans: number;
  activeProducts: number;
  qualityScore: number;
  lastScanTime: string | null;
}

export default function HomeScreen() {
  const [stats, setStats] = useState<DashboardStats>({
    totalScans: 0,
    activeProducts: 0,
    qualityScore: 98.5,
    lastScanTime: null
  });
  
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { width } = Dimensions.get('window');
  const insets = useSafeAreaInsets();
  const { t, isRTL } = useLanguage();

  const styles = createStyles(isDark, width, insets, isRTL);

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      const historyData = await AsyncStorage.getItem('searchHistory');
      const history = historyData ? JSON.parse(historyData) : [];
      
      setStats({
        totalScans: history.length,
        activeProducts: Math.floor(Math.random() * 50) + 100,
        qualityScore: 98.5,
        lastScanTime: history.length > 0 ? history[0].timestamp : null
      });
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    }
  };

  const StatCard = ({ icon, title, value, subtitle, color }: {
    icon: React.ReactNode;
    title: string;
    value: string;
    subtitle?: string;
    color: string;
  }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statHeader}>
        <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
          {icon}
        </View>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
      <Text style={styles.statValue}>{value}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Logo size="medium" variant="full" isDark={isDark} />
            <Text style={styles.headerSubtitle}>{t('welcomeMessage')}</Text>
          </View>
          <View style={styles.headerBadge}>
            <Shield size={16} color="#10B981" />
            <Text style={styles.badgeText}>Certified</Text>
          </View>
        </View>

        {/* Dashboard Stats */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>{t('operationsDashboard')}</Text>
          <View style={styles.statsGrid}>
            <StatCard
              icon={<BarChart3 size={20} color="#10B981" />}
              title={t('totalScans')}
              value={stats.totalScans.toString()}
              subtitle={t('thisMonth')}
              color="#10B981"
            />
            <StatCard
              icon={<Package size={20} color="#3B82F6" />}
              title={t('activeProducts')}
              value={stats.activeProducts.toString()}
              subtitle={t('inCirculation')}
              color="#3B82F6"
            />
            <StatCard
              icon={<TrendingUp size={20} color="#F59E0B" />}
              title={t('qualityScore')}
              value={`${stats.qualityScore}%`}
              subtitle={t('industryLeading')}
              color="#F59E0B"
            />
            <StatCard
              icon={<Clock size={20} color="#8B5CF6" />}
              title={t('lastScan')}
              value={stats.lastScanTime ? new Date(stats.lastScanTime).toLocaleDateString() : t('noScans')}
              subtitle={t('recentActivity')}
              color="#8B5CF6"
            />
          </View>
        </View>

        {/* Primary Actions */}
        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>{t('traceabilityOperations')}</Text>
          
          <TouchableOpacity 
            style={styles.primaryActionCard}
            onPress={() => router.push('/scanner')}
            activeOpacity={0.95}
          >
            <View style={styles.actionHeader}>
              <View style={styles.primaryIconContainer}>
                <QrCode size={32} color="#FFFFFF" />
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.primaryActionTitle}>{t('qrCodeScanner')}</Text>
                <Text style={styles.primaryActionDescription}>
                  {t('qrScannerDescription')}
                </Text>
              </View>
            </View>
            <View style={styles.actionFooter}>
              <Text style={styles.actionFeature}>{t('realTimeVerification')}</Text>
              <Text style={styles.actionFeature}>{t('batchProcessing')}</Text>
              <Text style={styles.actionFeature}>{t('offlineCapability')}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.secondaryActionCard}
            onPress={() => router.push('/manual-entry')}
            activeOpacity={0.95}
          >
            <View style={styles.actionHeader}>
              <View style={styles.secondaryIconContainer}>
                <Edit3 size={28} color="#3B82F6" />
              </View>
              <View style={styles.actionContent}>
                <Text style={styles.secondaryActionTitle}>{t('manualLotEntry')}</Text>
                <Text style={styles.secondaryActionDescription}>
                  {t('manualEntryDescription')}
                </Text>
              </View>
            </View>
            <View style={styles.actionFooter}>
              <Text style={styles.actionFeature}>{t('bulkLotProcessing')}</Text>
              <Text style={styles.actionFeature}>{t('advancedSearchFilters')}</Text>
              <Text style={styles.actionFeature}>{t('exportCapabilities')}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Quick Access */}
        <View style={styles.quickAccessSection}>
          <Text style={styles.sectionTitle}>{t('quickAccess')}</Text>
          <View style={styles.quickAccessGrid}>
            <TouchableOpacity 
              style={styles.quickAccessItem}
              onPress={() => router.push('/settings')}
            >
              <Users size={24} color="#10B981" />
              <Text style={styles.quickAccessText}>{t('team')}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.quickAccessItem}
              onPress={() => router.push('/analytics')}
            >
              <BarChart3 size={24} color="#3B82F6" />
              <Text style={styles.quickAccessText}>{t('analytics')}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.quickAccessItem}
              onPress={() => router.push('/settings')}
            >
              <Shield size={24} color="#F59E0B" />
              <Text style={styles.quickAccessText}>{t('compliance')}</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.quickAccessItem}
              onPress={() => router.push('/history')}
            >
              <Package size={24} color="#8B5CF6" />
              <Text style={styles.quickAccessText}>{t('inventory')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {t('poweredBy')}
          </Text>
          <Text style={styles.versionText}>{t('version')}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (isDark: boolean, width: number, insets: any, isRTL: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingTop: insets.top + 20,
    paddingBottom: 32,
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: isDark ? '#334155' : '#E2E8F0',
  },
  headerLeft: {
    flex: 1,
    gap: 8,
  },
  companyName: {
    fontSize: 28,
    fontWeight: '800',
    color: isDark ? '#FFFFFF' : '#0F172A',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: isDark ? '#94A3B8' : '#64748B',
    fontWeight: '500',
    marginTop: 2,
  },
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10B981' + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#10B981' + '40',
  },
  badgeText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
    letterSpacing: 0.5,
  },
  statsSection: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    width: (width - 60) / 2,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  statTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: isDark ? '#94A3B8' : '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 4,
  },
  statSubtitle: {
    fontSize: 12,
    color: isDark ? '#64748B' : '#94A3B8',
    fontWeight: '500',
  },
  actionsSection: {
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  primaryActionCard: {
    backgroundColor: '#10B981',
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  actionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  primaryIconContainer: {
    width: 56,
    height: 56,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  actionContent: {
    flex: 1,
  },
  primaryActionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  primaryActionDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 20,
    fontWeight: '500',
  },
  actionFooter: {
    gap: 4,
  },
  actionFeature: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  secondaryActionCard: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    borderWidth: 2,
    borderColor: '#3B82F6' + '30',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  secondaryIconContainer: {
    width: 56,
    height: 56,
    backgroundColor: '#3B82F6' + '20',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  secondaryActionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  secondaryActionDescription: {
    fontSize: 14,
    color: isDark ? '#94A3B8' : '#64748B',
    lineHeight: 20,
    fontWeight: '500',
  },
  quickAccessSection: {
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  quickAccessGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  quickAccessItem: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    flex: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  quickAccessText: {
    fontSize: 12,
    fontWeight: '600',
    color: isDark ? '#94A3B8' : '#64748B',
    marginTop: 8,
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 32,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: isDark ? '#64748B' : '#94A3B8',
    fontWeight: '500',
    marginBottom: 4,
  },
  versionText: {
    fontSize: 12,
    color: isDark ? '#475569' : '#CBD5E1',
    fontWeight: '600',
  },
});