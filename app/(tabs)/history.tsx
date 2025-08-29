import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, useColorScheme, Alert, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Clock, Trash2, Filter, Download, Search, MoveVertical as MoreVertical } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLanguage } from '@/contexts/LanguageContext';

interface HistoryItem {
  lotNumber: string;
  timestamp: string;
  origin: string;
  product?: string;
  status?: 'success' | 'warning' | 'error';
}

export default function HistoryScreen() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [filteredHistory, setFilteredHistory] = useState<HistoryItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();

  const styles = createStyles(isDark);

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    filterHistory();
  }, [history, searchQuery]);

  const loadHistory = async () => {
    try {
      const historyData = await AsyncStorage.getItem('searchHistory');
      if (historyData) {
        const parsedHistory = JSON.parse(historyData);
        // Add mock status and product data for demonstration
        const enhancedHistory = parsedHistory.map((item: any) => ({
          ...item,
          product: item.product || 'Organic Product',
          status: ['success', 'warning', 'error'][Math.floor(Math.random() * 3)] as 'success' | 'warning' | 'error'
        }));
        setHistory(enhancedHistory);
      }
    } catch (error) {
      console.error('Error loading history:', error);
    }
  };

  const filterHistory = () => {
    if (!searchQuery.trim()) {
      setFilteredHistory(history);
      return;
    }
    
    const filtered = history.filter(item =>
      item.lotNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.origin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.product && item.product.toLowerCase().includes(searchQuery.toLowerCase()))
    );
    setFilteredHistory(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const clearHistory = async () => {
    Alert.alert(
      'Clear History',
      'This action will permanently delete all search history. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('searchHistory');
              setHistory([]);
            } catch (error) {
              console.error('Error clearing history:', error);
            }
          },
        },
      ]
    );
  };

  const exportHistory = () => {
    Alert.alert(
      'Export History',
      'Export functionality will be available in the next update.',
      [{ text: 'OK' }]
    );
  };

  const handleHistoryItem = (lotNumber: string) => {
    router.push(`/results?lotNumber=${lotNumber}`);
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'success': return '#10B981';
      case 'warning': return '#F59E0B';
      case 'error': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getStatusText = (status?: string) => {
    switch (status) {
      case 'success': return 'Verified';
      case 'warning': return 'Pending';
      case 'error': return 'Failed';
      default: return 'Unknown';
    }
  };

  const renderHistoryItem = ({ item, index }: { item: HistoryItem; index: number }) => (
    <TouchableOpacity
      style={[styles.historyItem, index === 0 && styles.firstItem]}
      onPress={() => handleHistoryItem(item.lotNumber)}
      activeOpacity={0.95}
    >
      <View style={styles.itemHeader}>
        <View style={styles.itemInfo}>
          <Text style={styles.lotNumber}>#{item.lotNumber}</Text>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {getStatusText(item.status)}
            </Text>
          </View>
        </View>
        <TouchableOpacity style={styles.moreButton}>
          <MoreVertical size={16} color={isDark ? '#64748B' : '#94A3B8'} />
        </TouchableOpacity>
      </View>
      
      <Text style={styles.productName}>{item.product}</Text>
      <Text style={styles.origin}>{item.origin}</Text>
      
      <View style={styles.itemFooter}>
        <View style={styles.timestampContainer}>
          <Clock size={14} color={isDark ? '#64748B' : '#94A3B8'} />
          <Text style={styles.timestamp}>
            {new Date(item.timestamp).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Scan History</Text>
          <Text style={styles.subtitle}>{filteredHistory.length} records found</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerButton} onPress={exportHistory}>
            <Download size={20} color="#3B82F6" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton} onPress={clearHistory}>
            <Trash2 size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>

      {history.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconContainer}>
            <Clock size={64} color={isDark ? '#334155' : '#E2E8F0'} />
          </View>
          <Text style={styles.emptyTitle}>No Scan History</Text>
          <Text style={styles.emptyDescription}>
            Start scanning products to build your traceability history
          </Text>
          <TouchableOpacity
            style={styles.emptyAction}
            onPress={() => router.push('/scanner')}
          >
            <Text style={styles.emptyActionText}>Start Scanning</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredHistory}
          renderItem={renderHistoryItem}
          keyExtractor={(item) => `${item.lotNumber}-${item.timestamp}`}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#10B981"
              colors={['#10B981']}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const createStyles = (isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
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
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: isDark ? '#334155' : '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContainer: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 32,
  },
  historyItem: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: isDark ? '#334155' : '#E2E8F0',
  },
  firstItem: {
    borderColor: '#10B981' + '40',
    borderWidth: 2,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  itemInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  lotNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    letterSpacing: -0.3,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  moreButton: {
    padding: 4,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10B981',
    marginBottom: 6,
  },
  origin: {
    fontSize: 14,
    color: isDark ? '#94A3B8' : '#64748B',
    marginBottom: 12,
    fontWeight: '500',
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timestampContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timestamp: {
    fontSize: 12,
    color: isDark ? '#64748B' : '#94A3B8',
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  emptyDescription: {
    fontSize: 16,
    color: isDark ? '#94A3B8' : '#64748B',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
    fontWeight: '500',
  },
  emptyAction: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingHorizontal: 32,
    paddingVertical: 16,
  },
  emptyActionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});