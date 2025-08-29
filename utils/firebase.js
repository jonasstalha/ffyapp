// utils/firebase.js
import { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebaseConfig';

/**
 * Get lot data from Firestore
 * @param {string} lotNumber - The lot number to retrieve
 * @returns {Object|null} - Lot data or null if not found
 */
export const getLotData = async (lotNumber) => {
  try {
    const docRef = doc(db, "lots", lotNumber);
    const snap = await getDoc(docRef);

    if (snap.exists()) {
      return snap.data();
    } else {
      console.log("Lot not found!");
      return null;
    }
  } catch (err) {
    console.error("Error getting lot data:", err);
    return null;
  }
};

/**
 * Create or update lot data in Firestore
 * @param {string} lotNumber - The lot number
 * @param {Object} lotData - The lot data to save
 * @returns {boolean} - Success status
 */
export const saveLotData = async (lotNumber, lotData) => {
  try {
    const docRef = doc(db, "lots", lotNumber);
    await setDoc(docRef, {
      ...lotData,
      lastUpdated: new Date().toISOString(),
      lotNumber
    }, { merge: true });
    
    console.log("Lot data saved successfully");
    return true;
  } catch (err) {
    console.error("Error saving lot data:", err);
    return false;
  }
};

/**
 * Get all lots from Firestore
 * @returns {Array} - Array of lot documents
 */
export const getAllLots = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "lots"));
    const lots = [];
    
    querySnapshot.forEach((doc) => {
      lots.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return lots;
  } catch (err) {
    console.error("Error getting all lots:", err);
    return [];
  }
};

/**
 * Search lots by criteria
 * @param {string} field - Field to search by
 * @param {any} value - Value to search for
 * @returns {Array} - Array of matching lot documents
 */
export const searchLots = async (field, value) => {
  try {
    const q = query(collection(db, "lots"), where(field, "==", value));
    const querySnapshot = await getDocs(q);
    const lots = [];
    
    querySnapshot.forEach((doc) => {
      lots.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    return lots;
  } catch (err) {
    console.error("Error searching lots:", err);
    return [];
  }
};

/**
 * Delete a lot from Firestore
 * @param {string} lotNumber - The lot number to delete
 * @returns {boolean} - Success status
 */
export const deleteLot = async (lotNumber) => {
  try {
    const docRef = doc(db, "lots", lotNumber);
    await deleteDoc(docRef);
    
    console.log("Lot deleted successfully");
    return true;
  } catch (err) {
    console.error("Error deleting lot:", err);
    return false;
  }
};
