// components/FirebaseExample.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { getLotData, saveLotData, getAllLots } from '@/utils/firebase';
import { traceabilityAPI } from '@/services/traceabilityApi';
import { TraceabilityData } from '@/types/traceability';

export default function FirebaseExample() {
  const [lotNumber, setLotNumber] = useState('');
  const [lotData, setLotData] = useState<TraceabilityData | null>(null);
  const [allLots, setAllLots] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Example: Get specific lot data
  const handleGetLot = async () => {
    if (!lotNumber.trim()) {
      Alert.alert('Error', 'Please enter a lot number');
      return;
    }

    setLoading(true);
    try {
      // Using the updated traceability API (which now uses Firebase)
      const data = await traceabilityAPI.getTraceabilityData(lotNumber);
      setLotData(data);
      Alert.alert('Success', 'Lot data retrieved successfully!');
    } catch (error) {
      console.error('Error getting lot:', error);
      Alert.alert('Error', 'Failed to get lot data');
    } finally {
      setLoading(false);
    }
  };

  // Example: Get all lots
  const handleGetAllLots = async () => {
    setLoading(true);
    try {
      const lots = await getAllLots();
      setAllLots(lots);
      Alert.alert('Success', `Found ${lots.length} lots`);
    } catch (error) {
      console.error('Error getting all lots:', error);
      Alert.alert('Error', 'Failed to get all lots');
    } finally {
      setLoading(false);
    }
  };

  // Example: Create a new lot
  const handleCreateLot = async () => {
    if (!lotNumber.trim()) {
      Alert.alert('Error', 'Please enter a lot number');
      return;
    }

    setLoading(true);
    try {
      const newLotData: TraceabilityData = {
        lotNumber,
        product: 'Sample Product',
        origin: 'Sample Farm - Country',
        currentStatus: 'Created',
        qualityChecks: 1,
        certifications: ['Organic'],
        stages: [
          {
            step: 'Created',
            date: new Date().toISOString().split('T')[0],
            location: 'System',
            status: 'completed' as const
          }
        ]
      };

      const success = await saveLotData(lotNumber, newLotData);
      if (success) {
        Alert.alert('Success', 'Lot created successfully!');
        setLotData(newLotData);
      } else {
        Alert.alert('Error', 'Failed to create lot');
      }
    } catch (error) {
      console.error('Error creating lot:', error);
      Alert.alert('Error', 'Failed to create lot');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Firebase Integration Example</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Enter Lot Number"
        value={lotNumber}
        onChangeText={setLotNumber}
        autoCapitalize="none"
      />

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.button, styles.primaryButton]} 
          onPress={handleGetLot}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Get Lot Data</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.secondaryButton]} 
          onPress={handleCreateLot}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Create Lot</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.tertiaryButton]} 
          onPress={handleGetAllLots}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Get All Lots</Text>
        </TouchableOpacity>
      </View>

      {loading && <Text style={styles.loading}>Loading...</Text>}

      {lotData && (
        <View style={styles.dataContainer}>
          <Text style={styles.dataTitle}>Lot Data:</Text>
          <Text style={styles.dataText}>Product: {lotData.product}</Text>
          <Text style={styles.dataText}>Origin: {lotData.origin}</Text>
          <Text style={styles.dataText}>Status: {lotData.currentStatus}</Text>
          <Text style={styles.dataText}>Stages: {lotData.stages?.length || 0}</Text>
        </View>
      )}

      {allLots.length > 0 && (
        <View style={styles.dataContainer}>
          <Text style={styles.dataTitle}>All Lots ({allLots.length}):</Text>
          {allLots.slice(0, 5).map((lot, index) => (
            <Text key={index} style={styles.dataText}>
              {lot.lotNumber} - {lot.product}
            </Text>
          ))}
          {allLots.length > 5 && (
            <Text style={styles.dataText}>... and {allLots.length - 5} more</Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'white',
    marginBottom: 15,
    fontSize: 16,
  },
  buttonContainer: {
    gap: 10,
    marginBottom: 20,
  },
  button: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#007AFF',
  },
  secondaryButton: {
    backgroundColor: '#34C759',
  },
  tertiaryButton: {
    backgroundColor: '#FF9500',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  loading: {
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    marginVertical: 10,
  },
  dataContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginVertical: 10,
  },
  dataTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  dataText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
});
