// utils/seedFirebaseData.js
// This file demonstrates how to add sample lot data to Firebase
// Run this to populate your Firebase with test data

import { saveLotData } from './firebase';

export const createSampleLotData = async () => {
  const sampleLots = [
    {
      lotNumber: "LOT001",
      status: "Delivered",
      harvest: {
        farmName: "Sunshine Organic Farm",
        date: "2025-08-15",
        location: "Valencia, Spain",
        farmer: "Carlos Rodriguez",
        variety: "Valencia Oranges"
      },
      transport: {
        company: "FreshTrans Logistics",
        driver: "Miguel Santos",
        vehicle: "REF-4521",
        departureDate: "2025-08-16",
        temperature: "2-4°C"
      },
      export: {
        destination: "Netherlands Distribution Center",
        portOfExit: "Port of Valencia",
        exportDate: "2025-08-17",
        certificate: "EU-ORG-2025-1234"
      },
      delivery: {
        customer: "Fresh Market Amsterdam",
        address: "Hoofddorpweg 123, Amsterdam",
        deliveryDate: "2025-08-20",
        signedBy: "Jan de Vries"
      },
      // Original traceability fields
      origin: "Sunshine Organic Farm - Valencia, Spain",
      product: "Premium Valencia Oranges",
      currentStatus: "Delivered",
      qualityChecks: 5,
      certifications: ["EU Organic", "GlobalGAP", "Fair Trade"],
      stages: [
        {
          step: "Harvested",
          date: "2025-08-15",
          location: "Sunshine Organic Farm",
          status: "completed",
          operator: "Carlos Rodriguez",
          details: "Hand-picked at optimal ripeness"
        },
        {
          step: "Quality Check",
          date: "2025-08-15", 
          location: "Farm Processing Center",
          status: "completed",
          operator: "Farm QC Team",
          details: "Brix level: 12.5°, No defects found"
        },
        {
          step: "Packed",
          date: "2025-08-16",
          location: "Packing Facility",
          status: "completed",
          temperature: "4°C",
          details: "Packed in ventilated boxes, labeled for export"
        },
        {
          step: "Transport Started",
          date: "2025-08-16",
          location: "Farm Depot",
          status: "completed",
          operator: "FreshTrans Logistics",
          details: "Refrigerated transport to export terminal"
        },
        {
          step: "Export Processing",
          date: "2025-08-17",
          location: "Port of Valencia",
          status: "completed",
          details: "Export documentation completed, phytosanitary certificate issued"
        },
        {
          step: "In Transit",
          date: "2025-08-18",
          location: "En route to Netherlands",
          status: "completed",
          temperature: "3°C",
          details: "Temperature monitored, ETA on schedule"
        },
        {
          step: "Delivered",
          date: "2025-08-20",
          location: "Fresh Market Amsterdam",
          status: "completed",
          operator: "Jan de Vries",
          details: "Delivery accepted, quality verified"
        }
      ]
    },
    {
      lotNumber: "LOT002",
      status: "In Transit",
      harvest: {
        farmName: "Atlas Mountain Organics",
        date: "2025-08-20",
        location: "Agadir, Morocco",
        farmer: "Ahmed El Mansouri",
        variety: "Hass Avocados"
      },
      transport: {
        company: "Mediterranean Express",
        driver: "Omar Benali",
        vehicle: "COOL-7890",
        departureDate: "2025-08-22",
        temperature: "12-15°C"
      },
      export: {
        destination: "Port of Rotterdam",
        portOfExit: "Port of Casablanca",
        exportDate: "2025-08-23",
        certificate: "MAR-ORG-2025-5678"
      },
      delivery: {
        customer: "EuroFresh Distribution",
        address: "Distributieweg 45, Rotterdam",
        deliveryDate: "2025-08-26",
        signedBy: "Pending"
      },
      origin: "Atlas Mountain Organics - Agadir, Morocco",
      product: "Premium Hass Avocados",
      currentStatus: "In Transit",
      qualityChecks: 3,
      certifications: ["Organic Morocco", "Fair Trade", "Rainforest Alliance"],
      stages: [
        {
          step: "Harvested",
          date: "2025-08-20",
          location: "Atlas Mountain Organics",
          status: "completed",
          operator: "Ahmed El Mansouri",
          details: "Harvested at perfect maturity, 22% dry matter"
        },
        {
          step: "Quality Inspection",
          date: "2025-08-21",
          location: "Farm Processing Center",
          status: "completed",
          details: "Grade A quality, uniform size, no blemishes"
        },
        {
          step: "Packed",
          date: "2025-08-21",
          location: "Export Packing House",
          status: "completed",
          temperature: "15°C",
          details: "Packed in cardboard boxes with protective padding"
        },
        {
          step: "Transport to Port",
          date: "2025-08-22",
          location: "En route to Casablanca",
          status: "completed",
          operator: "Mediterranean Express",
          details: "Climate-controlled transport"
        },
        {
          step: "Export Terminal",
          date: "2025-08-23",
          location: "Port of Casablanca",
          status: "completed",
          details: "Loaded on vessel 'Atlantic Star'"
        },
        {
          step: "Sea Transit",
          date: "2025-08-24",
          location: "Mediterranean Sea",
          status: "pending",
          temperature: "13°C",
          details: "Vessel in transit to Rotterdam, ETA Aug 26"
        }
      ]
    },
    {
      lotNumber: "LOT003",
      status: "Quality Check",
      harvest: {
        farmName: "Alpine Berry Gardens",
        date: "2025-08-25",
        location: "Limburg, Netherlands",
        farmer: "Pieter van Bergen",
        variety: "Mixed Berries"
      },
      transport: {
        company: "Local Fresh Express",
        driver: "Hans de Wit",
        vehicle: "LFE-1234",
        departureDate: "2025-08-25",
        temperature: "1-3°C"
      },
      export: {
        destination: "Local Distribution",
        portOfExit: "N/A - Domestic",
        exportDate: "N/A",
        certificate: "NL-ORG-2025-9012"
      },
      delivery: {
        customer: "SuperFresh Supermarkets",
        address: "Various locations, Netherlands",
        deliveryDate: "2025-08-27",
        signedBy: "Pending"
      },
      origin: "Alpine Berry Gardens - Limburg, Netherlands",
      product: "Organic Mixed Berries",
      currentStatus: "Quality Check",
      qualityChecks: 2,
      certifications: ["EU Organic", "SKAL Certified", "Local Farm"],
      stages: [
        {
          step: "Harvested",
          date: "2025-08-25",
          location: "Alpine Berry Gardens",
          status: "completed",
          operator: "Pieter van Bergen",
          details: "Hand-picked early morning, optimal freshness"
        },
        {
          step: "Initial Sorting",
          date: "2025-08-25",
          location: "Farm Sorting Facility",
          status: "completed",
          temperature: "2°C",
          details: "Sorted by size and quality, damaged berries removed"
        },
        {
          step: "Quality Control",
          date: "2025-08-26",
          location: "Quality Control Lab",
          status: "pending",
          details: "Testing for pesticide residues and bacterial count"
        }
      ]
    }
  ];

  console.log('🌱 Starting to seed Firebase with sample lot data...');
  
  for (const lot of sampleLots) {
    try {
      const success = await saveLotData(lot.lotNumber, lot);
      if (success) {
        console.log(`✅ Successfully saved ${lot.lotNumber}: ${lot.product}`);
      } else {
        console.log(`❌ Failed to save ${lot.lotNumber}`);
      }
    } catch (error) {
      console.error(`❌ Error saving ${lot.lotNumber}:`, error);
    }
  }
  
  console.log('🎉 Finished seeding Firebase data!');
  return sampleLots.length;
};

// Usage example:
// import { createSampleLotData } from '@/utils/seedFirebaseData';
// await createSampleLotData();
