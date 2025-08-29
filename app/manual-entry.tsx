import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, useColorScheme, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Search, ArrowLeft, Scan, History, TriangleAlert as AlertTriangle, Plus, Package } from 'lucide-react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { saveLotData } from '@/utils/firebase';

export default function ManualEntryScreen() {
  const [lotNumber, setLotNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newLotData, setNewLotData] = useState({
    farmName: '',
    product: '',
    harvestDate: '',
    destination: ''
  });
  
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();

  const styles = createStyles(isDark);

  const validateLotNumber = (value: string): boolean => {
    // Basic validation for lot number format
    const lotPattern = /^[A-Z0-9-]{3,20}$/i;
    return lotPattern.test(value.trim());
  };

  const handleInputChange = (value: string) => {
    setLotNumber(value);
    setValidationError('');
  };

  const handleSearch = async () => {
    const trimmedLot = lotNumber.trim().toUpperCase();
    
    if (!trimmedLot) {
      setValidationError(t('pleaseEnterLotNumber'));
      return;
    }

    if (!validateLotNumber(trimmedLot)) {
      setValidationError(t('invalidLotNumberFormat'));
      return;
    }

    setIsLoading(true);
    
    // Simulate API delay for better UX
    setTimeout(() => {
      router.push(`/results?lotNumber=${trimmedLot}`);
      setIsLoading(false);
    }, 800);
  };

  const handleCreateLot = async () => {
    if (!lotNumber.trim() || !newLotData.farmName || !newLotData.product) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setIsLoading(true);
    
    try {
      const lotData = {
        lotNumber: lotNumber.toUpperCase(),
        status: "Created",
        harvest: {
          farmName: newLotData.farmName,
          date: newLotData.harvestDate || new Date().toISOString().split('T')[0],
          location: newLotData.farmName,
          farmer: "Farm Team",
          variety: newLotData.product
        },
        transport: {
          company: "To be assigned",
          driver: "TBD",
          vehicle: "TBD",
          departureDate: "TBD",
          temperature: "TBD"
        },
        export: {
          destination: newLotData.destination || "To be determined",
          portOfExit: "TBD",
          exportDate: "TBD",
          certificate: "TBD"
        },
        delivery: {
          customer: "To be assigned",
          address: "TBD",
          deliveryDate: "TBD",
          signedBy: "Pending"
        },
        origin: newLotData.farmName,
        product: newLotData.product,
        currentStatus: "Created",
        qualityChecks: 0,
        certifications: ["Pending Certification"],
        stages: [
          {
            step: "Created",
            date: new Date().toISOString().split('T')[0],
            location: "System",
            status: "completed",
            operator: "Manual Entry",
            details: "Lot created via manual entry"
          }
        ]
      };

      const success = await saveLotData(lotNumber.toUpperCase(), lotData);
      
      if (success) {
        Alert.alert(
          'Success', 
          `Lot ${lotNumber.toUpperCase()} created successfully!`,
          [
            {
              text: 'View Lot',
              onPress: () => router.push(`/results?lotNumber=${lotNumber.toUpperCase()}`)
            }
          ]
        );
        
        // Reset form
        setLotNumber('');
        setNewLotData({ farmName: '', product: '', harvestDate: '', destination: '' });
        setShowCreateForm(false);
      } else {
        Alert.alert('Error', 'Failed to create lot. Please try again.');
      }
    } catch (error) {
      console.error('Error creating lot:', error);
      Alert.alert('Error', 'Failed to create lot. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const quickLotNumbers = ['LOT-2024-001', 'FFY-12345', 'ORG-98765', 'BIO-54321'];

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <ArrowLeft size={24} color={isDark ? '#FFFFFF' : '#0F172A'} />
            </TouchableOpacity>
            <View style={styles.headerContent}>
              <Text style={styles.title}>Lot Number Entry</Text>
              <Text style={styles.subtitle}>Manual Traceability Lookup</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>

          {/* Main Content */}
          <View style={styles.content}>
            {/* Input Section */}
            <View style={styles.inputSection}>
              <Text style={styles.label}>Product Lot Number</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={[
                    styles.input,
                    validationError && styles.inputError,
                    lotNumber && validateLotNumber(lotNumber) && styles.inputValid
                  ]}
                  value={lotNumber}
                  onChangeText={handleInputChange}
                  placeholder="e.g., LOT-2024-001, FFY-12345"
                  placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  returnKeyType="search"
                  onSubmitEditing={handleSearch}
                />
                <View style={styles.inputIcon}>
                  <Search size={20} color={isDark ? '#64748B' : '#94A3B8'} />
                </View>
              </View>
              
              {validationError ? (
                <View style={styles.errorContainer}>
                  <AlertTriangle size={16} color="#EF4444" />
                  <Text style={styles.errorText}>{validationError}</Text>
                </View>
              ) : (
                <Text style={styles.hint}>
                  Enter the lot number found on product packaging or documentation
                </Text>
              )}
            </View>

            {/* Quick Access */}
            <View style={styles.quickAccessSection}>
              <Text style={styles.quickAccessTitle}>Recent Lot Numbers</Text>
              <View style={styles.quickAccessGrid}>
                {quickLotNumbers.map((lot, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.quickAccessItem}
                    onPress={() => setLotNumber(lot)}
                  >
                    <Text style={styles.quickAccessText}>{lot}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionSection}>
              <TouchableOpacity
                style={[
                  styles.searchButton,
                  (!lotNumber.trim() || isLoading || validationError) && styles.searchButtonDisabled
                ]}
                onPress={handleSearch}
                disabled={!lotNumber.trim() || isLoading || !!validationError}
                activeOpacity={0.9}
              >
                <Search size={20} color="#FFFFFF" style={{ marginRight: 12 }} />
                <Text style={styles.searchButtonText}>
                  {isLoading ? 'Processing...' : 'Search Traceability'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.createButton}
                onPress={() => setShowCreateForm(!showCreateForm)}
                activeOpacity={0.9}
              >
                <Plus size={20} color="#10B981" style={{ marginRight: 12 }} />
                <Text style={styles.createButtonText}>Create New Lot</Text>
              </TouchableOpacity>
            </View>

            {/* Create Lot Form */}
            {showCreateForm && (
              <View style={styles.createForm}>
                <Text style={styles.createFormTitle}>Create New Lot</Text>
                
                <View style={styles.formRow}>
                  <Text style={styles.formLabel}>Farm Name *</Text>
                  <TextInput
                    style={styles.formInput}
                    value={newLotData.farmName}
                    onChangeText={(value) => setNewLotData({...newLotData, farmName: value})}
                    placeholder="e.g., Sunshine Organic Farm"
                    placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                  />
                </View>

                <View style={styles.formRow}>
                  <Text style={styles.formLabel}>Product *</Text>
                  <TextInput
                    style={styles.formInput}
                    value={newLotData.product}
                    onChangeText={(value) => setNewLotData({...newLotData, product: value})}
                    placeholder="e.g., Premium Valencia Oranges"
                    placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                  />
                </View>

                <View style={styles.formRow}>
                  <Text style={styles.formLabel}>Harvest Date</Text>
                  <TextInput
                    style={styles.formInput}
                    value={newLotData.harvestDate}
                    onChangeText={(value) => setNewLotData({...newLotData, harvestDate: value})}
                    placeholder="YYYY-MM-DD (optional)"
                    placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                  />
                </View>

                <View style={styles.formRow}>
                  <Text style={styles.formLabel}>Destination</Text>
                  <TextInput
                    style={styles.formInput}
                    value={newLotData.destination}
                    onChangeText={(value) => setNewLotData({...newLotData, destination: value})}
                    placeholder="e.g., Netherlands Distribution Center"
                    placeholderTextColor={isDark ? '#64748B' : '#94A3B8'}
                  />
                </View>

                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    (!lotNumber.trim() || !newLotData.farmName || !newLotData.product || isLoading) && styles.submitButtonDisabled
                  ]}
                  onPress={handleCreateLot}
                  disabled={!lotNumber.trim() || !newLotData.farmName || !newLotData.product || isLoading}
                >
                  <Package size={20} color="#FFFFFF" style={{ marginRight: 12 }} />
                  <Text style={styles.submitButtonText}>
                    {isLoading ? 'Creating...' : 'Create Lot'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Alternative Actions */}
            <View style={styles.alternativeSection}>

              <TouchableOpacity
                style={styles.alternativeButton}
                onPress={() => router.push('/scanner')}
                activeOpacity={0.9}
              >
                <Scan size={20} color="#3B82F6" style={{ marginRight: 12 }} />
                <Text style={styles.alternativeButtonText}>Use QR Scanner Instead</Text>
              </TouchableOpacity>
            </View>

            {/* Information Cards */}
            <View style={styles.infoSection}>
              <View style={styles.infoCard}>
                <View style={styles.infoHeader}>
                  <History size={20} color="#10B981" />
                  <Text style={styles.infoTitle}>Traceability Standards</Text>
                </View>
                <Text style={styles.infoText}>
                  Our system complies with ISO 22005, GS1 standards, and FDA traceability requirements for complete supply chain transparency.
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
  },
  scrollView: {
    flex: 1,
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
  backButton: {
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
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 12,
    color: isDark ? '#94A3B8' : '#64748B',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  inputSection: {
    marginBottom: 32,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  inputContainer: {
    position: 'relative',
  },
  input: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderWidth: 2,
    borderColor: isDark ? '#334155' : '#E2E8F0',
    borderRadius: 16,
    padding: 20,
    paddingRight: 56,
    fontSize: 16,
    color: isDark ? '#FFFFFF' : '#0F172A',
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  inputError: {
    borderColor: '#EF4444',
    backgroundColor: isDark ? '#1E293B' : '#FEF2F2',
  },
  inputValid: {
    borderColor: '#10B981',
    backgroundColor: isDark ? '#1E293B' : '#F0FDF4',
  },
  inputIcon: {
    position: 'absolute',
    right: 20,
    top: 20,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#EF4444',
    fontWeight: '500',
  },
  hint: {
    fontSize: 14,
    color: isDark ? '#94A3B8' : '#64748B',
    lineHeight: 20,
    marginTop: 8,
    fontWeight: '500',
  },
  quickAccessSection: {
    marginBottom: 32,
  },
  quickAccessTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  quickAccessGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickAccessItem: {
    backgroundColor: isDark ? '#334155' : '#F1F5F9',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: isDark ? '#475569' : '#E2E8F0',
  },
  quickAccessText: {
    fontSize: 14,
    color: isDark ? '#94A3B8' : '#64748B',
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  actionSection: {
    gap: 16,
    marginBottom: 32,
  },
  searchButton: {
    backgroundColor: '#10B981',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  searchButtonDisabled: {
    backgroundColor: isDark ? '#334155' : '#E2E8F0',
    shadowOpacity: 0,
  },
  searchButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  alternativeButton: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#3B82F6' + '40',
  },
  alternativeButtonText: {
    color: '#3B82F6',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  infoSection: {
    gap: 16,
  },
  infoCard: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: isDark ? '#334155' : '#E2E8F0',
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    letterSpacing: -0.3,
  },
  infoText: {
    fontSize: 14,
    color: isDark ? '#94A3B8' : '#64748B',
    lineHeight: 20,
    fontWeight: '500',
  },
  createButton: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#10B981' + '40',
    marginTop: 12,
  },
  createButtonText: {
    color: '#10B981',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  createForm: {
    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    marginTop: 20,
    borderWidth: 1,
    borderColor: isDark ? '#334155' : '#E2E8F0',
  },
  createFormTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 20,
    letterSpacing: -0.3,
  },
  formRow: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: isDark ? '#FFFFFF' : '#0F172A',
    marginBottom: 8,
  },
  formInput: {
    borderWidth: 1,
    borderColor: isDark ? '#334155' : '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: isDark ? '#FFFFFF' : '#0F172A',
    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
  },
  submitButton: {
    backgroundColor: '#10B981',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  submitButtonDisabled: {
    backgroundColor: '#6B7280',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  alternativeSection: {
    marginTop: 24,
  },
});