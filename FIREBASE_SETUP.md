
# Firebase Setup Guide - Fruits For You Industrial

## ✅ Completed Setup Steps

### 1. Google Services Gradle Plugin Configuration
- **Project-level build.gradle** (`android/build.gradle`): Added Google services plugin dependency
- **App-level build.gradle** (`android/app/build.gradle`): Applied Google services plugin and added Firebase dependencies
- **Firebase BoM**: Ensures all Firebase libraries use compatible versions
- **Firebase Analytics**: Basic analytics functionality enabled

### 2. Firebase Configuration Files Created

#### `/firebaseConfig.js`
- Main Firebase configuration with your project settings
- Initializes Firebase app, Firestore, Auth, and Analytics
- Mobile + Web compatible with proper error handling

#### `/utils/firebase.js`
- Utility functions for common Firebase operations:
  - `getLotData(lotNumber)` - Retrieve lot data
  - `saveLotData(lotNumber, data)` - Create/update lot data
  - `getAllLots()` - Get all lots
  - `searchLots(field, value)` - Search lots by criteria
  - `deleteLot(lotNumber)` - Delete lot data

#### `/services/traceabilityApi.ts` (Updated)
- Enhanced to use Firebase as primary data source
- Falls back to external API if needed
- Automatically saves API responses to Firebase
- Added methods for creating and updating lot data

#### `/components/FirebaseExample.tsx`
- Complete example component showing Firebase integration
- Demonstrates CRUD operations
- Includes loading states and error handling
- TypeScript compatible

## 🔧 Your Firebase Project Configuration

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyC0bMWINNGLLS6bfnK-hfRQwHFnBSJqMhI",
  authDomain: "fruitsforyou-10acc.firebaseapp.com",
  projectId: "fruitsforyou-10acc",
  storageBucket: "fruitsforyou-10acc.firebasestorage.app",
  messagingSenderId: "774475210821",
  appId: "1:774475210821:web:b70ceab6562385fa5f032c",
  measurementId: "G-6EMQ9TRW9N"
};
```

## 🚀 Usage Examples

### Basic Usage
```javascript
import { getLotData, saveLotData } from '@/utils/firebase';

// Get lot data
const lotData = await getLotData('LOT123');

// Save lot data
const success = await saveLotData('LOT123', {
  product: 'Organic Avocados',
  origin: 'Morocco Farm',
  // ... other data
});
```

### Using the Enhanced Traceability API
```javascript
import { traceabilityAPI } from '@/services/traceabilityApi';

// Get data (tries Firebase first, then external API)
const data = await traceabilityAPI.getTraceabilityData('LOT123');

// Create new lot
const success = await traceabilityAPI.createLotData(lotData);

// Update existing lot
const updated = await traceabilityAPI.updateLotData('LOT123', updates);
```

## 📱 Next Steps

### 1. Test the Setup
Run your app to ensure Firebase is working:
```bash
npx expo run:android
```

### 2. Add Firebase to Your Existing Screens
You can now integrate Firebase into your existing screens:
- `app/scanner.tsx` - Save scanned lot data
- `app/manual-entry.tsx` - Create new lot entries
- `app/results.tsx` - Display Firebase data
- `app/(tabs)/history.tsx` - Show Firebase history

### 3. Optional Enhancements
- **Authentication**: Add user login/registration
- **Real-time Updates**: Use Firebase listeners for live data
- **Offline Support**: Firebase automatically handles offline mode
- **Cloud Functions**: Add server-side logic if needed

## 🔒 Security Considerations

1. **Firestore Rules**: Configure security rules in Firebase Console
2. **API Keys**: Your current config is for development - consider environment variables for production
3. **Authentication**: Add user authentication for sensitive operations

## 📊 Firebase Console Features

Access your project at: https://console.firebase.google.com/project/fruitsforyou-10acc

- **Firestore Database**: View and manage lot data
- **Analytics**: Track app usage
- **Authentication**: Manage users (if added)
- **Storage**: Store images/documents (if needed)

Your Firebase integration is now complete and ready to use! 🎉
