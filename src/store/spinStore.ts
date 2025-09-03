import { create } from 'zustand';
import { httpsCallable } from 'firebase/functions';
import { doc, getDoc, addDoc, collection, getDocs, onSnapshot, query, orderBy } from 'firebase/firestore';
import { functions, db } from '../config/firebase';

// Types
export interface WheelSegment {
  id: string;
  label: string;
  weight: string;
  color: string;
  prize: string;
}

export interface SpinResult {
  segmentId: string;
  segment: WheelSegment;
  nextAllowedAt: number;
  clientRequestId: string;
}

export interface SpinRecord {
  id: string;
  userId: string;
  segmentId: string;
  segment: WheelSegment;
  timestamp: number;
  clientRequestId: string;
}

export interface WheelConfig {
  segment: WheelSegment[];
  cooldownSeconds: string;
}

// Store interface
interface SpinStore {
  // State
  wheelConfig: WheelConfig | null;
  isSpinning: boolean;
  lastSpinResult: SpinResult | null;
  spinHistory: SpinRecord[];
  nextAllowedAt: number | null;
  showRewardPopup: boolean;
  loading: boolean;
  error: string | null;
  historyUnsubscribe: (() => void) | null;

  // Actions
  loadWheelConfig: () => Promise<void>;

  setSpinResult: (result: SpinResult) => Promise<void>;
  updateNextAllowedAt: (nextAllowedAt: number) => void;
  loadSpinHistory: () => Promise<void>;
  startHistoryListener: () => (() => void) | null;
  stopHistoryListener: () => void;
  hideRewardPopup: () => void;
  clearError: () => void;
  reset: () => void;
}

// Generate unique client request ID
const generateClientRequestId = (): string => {
  return `spin_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Create the store
export const useSpinStore = create<SpinStore>((set, get) => ({
  // Initial state
  wheelConfig: null,
  isSpinning: false,
  lastSpinResult: null,
  spinHistory: [],
  nextAllowedAt: null,
  showRewardPopup: false,
  loading: false,
  error: null,
  historyUnsubscribe: null,

  // Load wheel configuration
  loadWheelConfig: async () => {
    try {
      set({ loading: true, error: null });
      
      // Load directly from Firestore instead of Cloud Function
      const wheelConfigDoc = await getDoc(doc(db, 'wheelConfig', 'default'));
      
      if (wheelConfigDoc.exists()) {
        const data = wheelConfigDoc.data();
        
        set({ 
          wheelConfig: data as WheelConfig,
          loading: false 
        });
      } else {
        throw new Error('Wheel configuration document not found in Firestore');
      }
    } catch (error: any) {
      console.error('❌ Error loading wheel config:', error);
      set({ 
        error: `Failed to load wheel configuration: ${error.message}`,
        loading: false 
      });
    }
  },



  // Set spin result (for animation coordination)
  setSpinResult: async (result: SpinResult) => {
    try {
      // Save to Firestore database
      const spinRecord: SpinRecord = {
        id: result.clientRequestId,
        userId: 'user_123', // You can replace this with actual user ID
        segmentId: result.segmentId,
        segment: result.segment,
        timestamp: Date.now(),
        clientRequestId: result.clientRequestId,
      };

      // Add to Firestore
      await addDoc(collection(db, 'spins'), spinRecord);

      // Update local state
      set({
        lastSpinResult: result,
        nextAllowedAt: result.nextAllowedAt,
        showRewardPopup: true,
        isSpinning: false
      });
    } catch (error: any) {
      console.error('❌ Error saving spin to database:', error);
      
      // Still update local state even if database save fails
      set({
        lastSpinResult: result,
        nextAllowedAt: result.nextAllowedAt,
        showRewardPopup: true,
        isSpinning: false,
        error: `Failed to save spin: ${error.message}`
      });
    }
  },

  // Update nextAllowedAt without saving to database
  updateNextAllowedAt: (nextAllowedAt: number) => {
    set({ nextAllowedAt });
  },

  // Load spin history (initial load)
  loadSpinHistory: async () => {
    try {
      set({ loading: true, error: null });
      
      // Load from Firestore
      const spinsRef = collection(db, 'spins');
      const querySnapshot = await getDocs(spinsRef);
      
      const history: SpinRecord[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        
        // Validate the data structure
        if (data && data.segment && data.timestamp) {
          history.push({ id: doc.id, ...data } as SpinRecord);
        }
      });
      
      // Sort by timestamp (newest first)
      history.sort((a, b) => b.timestamp - a.timestamp);
      
      set({ 
        spinHistory: history,
        loading: false 
      });
    } catch (error: any) {
      console.error('❌ Error loading spin history:', error);
      set({ 
        error: `Failed to load spin history: ${error.message}`,
        loading: false 
      });
    }
  },

  // Start real-time listener for spin history
  startHistoryListener: () => {
    try {
      const spinsRef = collection(db, 'spins');
      const q = query(spinsRef, orderBy('timestamp', 'desc'));
      
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const history: SpinRecord[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          
          // Validate the data structure
          if (data && data.segment && data.timestamp) {
            history.push({ id: doc.id, ...data } as SpinRecord);
          }
        });
        
        set({ 
          spinHistory: history,
          loading: false,
          error: null
        });
      }, (error) => {
        console.error('❌ Real-time listener error:', error);
        set({ 
          error: `Real-time update failed: ${error.message}`,
          loading: false 
        });
      });
      
      // Store the unsubscribe function
      set({ historyUnsubscribe: unsubscribe });
      
      return unsubscribe;
    } catch (error: any) {
      console.error('❌ Error starting history listener:', error);
      set({ 
        error: `Failed to start real-time updates: ${error.message}`,
        loading: false 
      });
      return null;
    }
  },

  // Stop real-time listener
  stopHistoryListener: () => {
    const { historyUnsubscribe } = get();
    if (historyUnsubscribe) {
      historyUnsubscribe();
      set({ historyUnsubscribe: null });
    }
  },

  // Hide reward popup
  hideRewardPopup: () => {
    set({ showRewardPopup: false });
  },

  // Clear error
  clearError: () => {
    set({ error: null });
  },

  // Reset store
  reset: () => {
    // Stop any active listeners
    const { historyUnsubscribe } = get();
    if (historyUnsubscribe) {
      historyUnsubscribe();
    }
    
    set({
      wheelConfig: null,
      isSpinning: false,
      lastSpinResult: null,
      spinHistory: [],
      nextAllowedAt: null,
      showRewardPopup: false,
      loading: false,
      error: null,
      historyUnsubscribe: null,
    });
  },
}));
