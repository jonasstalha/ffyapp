import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, useColorScheme, ScrollView, Dimensions } from 'react-native';
import { TrendingUp, ChartBar as BarChart3, ChartPie as PieChart, Activity, Users, Package, Shield, Clock } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';

export default function AnalyticsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { width } = Dimensions.get('window');
  const { t } = useLanguage();

  const styles = createStyles(isDark, width);

  const MetricCard = ({ 
    icon, 
    title, 
    value, 
    change, 
    changeType, 
    color 
  }: {
    icon: React.ReactNode;
    title: string;
    value: string;
    change: string;
    changeType: 'positive' | 'negative' | 'neutral';
    color: string;
  }) => (
    <View style={[styles.metricCard, { borderLeftColor: color }]}>
      <View style={styles.metricHeader}>
        <View style={[styles.metricIcon, { backgroundColor: color + '20' }]}>
          {icon}
        </View>
        <View style={styles.metricInfo}>
          <Text style={styles.metricTitle}>{title}</Text>
          <Text style={styles.metricValue}>{value}</Text>
        </View>
      </View>
      <View style={styles.metricChange}>
        <Text style={[
          styles.changeText,
          { color: changeType === 'positive' ? '#10B981' : changeType === 'negative' ? '#EF4444' : '#6B7280' }
        ]}>
          {change}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>{t('analyticsTitle')}</Text>
            <Text style={styles.subtitle}>{t('analyticsSubtitle')}</Text>
          </View>
        </View>

        {/* Key Metrics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('performanceOverview')}</Text>
          <View style={styles.metricsGrid}>
            <MetricCard
              icon={<BarChart3 size={20} color="#10B981" />}
              title="Total Scans"
              value="2,847"
              change="+12.5% vs last month"
              changeType="positive"
              color="#10B981"
            />
            <MetricCard
              icon={<Package size={20} color="#3B82F6" />}
              title="Products Tracked"
              value="1,234"
              change="+8.2% vs last month"
              changeType="positive"
              color="#3B82F6"
            />
            <MetricCard
              icon={<Shield size={20} color="#F59E0B" />}
              title="Compliance Rate"
              value="99.2%"
              change="+0.3% vs last month"
              changeType="positive"
              color="#F59E0B"
            />
            <MetricCard
              icon={<Clock size={20} color="#8B5CF6" />}
              title="Avg. Response Time"
              value="1.2s"
              change="-0.3s vs last month"
              changeType="positive"
              color="#8B5CF6"
            />
          </View>
        </View>

        {/* Charts Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Traceability Trends</Text>
          
          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <TrendingUp size={24} color="#10B981" />
              <Text style={styles.chartTitle}>Weekly Scan Volume</Text>
            </View>
            <View style={styles.chartPlaceholder}>
              <Text style={styles.chartPlaceholderText}>
                📊 Interactive charts will be available in the full version
              </Text>
            </View>
          </View>

          <View style={styles.chartCard}>
            <View style={styles.chartHeader}>
              <PieChart size={24} color="#3B82F6" />
              <Text style={styles.chartTitle}>Product Categories</Text>
            </View>
            <View style={styles.chartPlaceholder}>
              <Text style={styles.chartPlaceholderText}>
                🥑 Avocados: 35% • 🍊 Citrus: 28% • 🍎 Apples: 22% • 🫐 Berries: 15%
              </Text>
            </View>
          </View>
        </View>

        {/* Quality Insights */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quality Insights</Text>
          
          <View style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <Activity size={20} color="#10B981" />
              <Text style={styles.insightTitle}>Quality Score Trend</Text>
              <Text style={styles.insightValue}>98.7%</Text>
            </View>
            <Text style={styles.insightDescription}>
              Quality scores have improved by 2.1% this quarter, with temperature control showing the most significant enhancement.
            </Text>
          </View>

          <View style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <Users size={20} color="#3B82F6" />
              <Text style={styles.insightTitle}>Team Performance</Text>
              <Text style={styles.insightValue}>94.2%</Text>
            </View>
            <Text style={styles.insightDescription}>
              Processing teams are maintaining excellent standards with 99.1% accuracy in quality control checkpoints.
            </Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Data updated in real-time • Last sync: {new Date().toLocaleTimeString()}
          </Text>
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
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 32,
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: isDark ? '#334155' : '#E2E8F0',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: isDark ? '#FFFFFF' : '#0F172A',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: isDark ? '#94A3B8' : '#64748B',
    fontWeight: '500',
    marginTop: 4,
  },
  section: {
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
  metricsGrid: {
    gap: 12,
  },
  metricCard: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 12,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  metricIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  metricInfo: {
    flex: 1,
  },
  metricTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: isDark ? '#94A3B8' : '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '800',
    color: isDark ? '#FFFFFF' : '#0F172A',
  },
  metricChange: {
    alignItems: 'flex-end',
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  chartCard: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    letterSpacing: -0.3,
  },
  chartPlaceholder: {
    height: 120,
    backgroundColor: isDark ? '#334155' : '#F8FAFC',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: isDark ? '#475569' : '#E2E8F0',
    borderStyle: 'dashed',
  },
  chartPlaceholderText: {
    fontSize: 14,
    color: isDark ? '#94A3B8' : '#64748B',
    textAlign: 'center',
    fontWeight: '500',
  },
  insightCard: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  insightTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    flex: 1,
    letterSpacing: -0.3,
  },
  insightValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#10B981',
  },
  insightDescription: {
    fontSize: 14,
    color: isDark ? '#94A3B8' : '#64748B',
    lineHeight: 20,
    fontWeight: '500',
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 32,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: isDark ? '#64748B' : '#94A3B8',
    fontWeight: '500',
  },
});