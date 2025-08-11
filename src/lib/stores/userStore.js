import { writable } from 'svelte/store';
import { auth, db } from '$lib/services/firebaseConfig';
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  onAuthStateChanged 
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';

const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/calendar');

// Default user state
const defaultUser = {
  isLoggedIn: false,
  data: null
};

function createUserStore() {
  const { subscribe, set, update: storeUpdate } = writable(defaultUser);
  
  // Initialize listener for auth state
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      // Get additional user data from Firestore
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);
      
      let userData = {
        id: user.uid,
        email: user.email,
        name: user.displayName,
        profileImage: user.photoURL,
        createdAt: user.metadata.creationTime
      };
      
      if (userSnap.exists()) {
        // Merge with existing Firestore data
        userData = { 
          ...userData, 
          ...userSnap.data(),
          lastLogin: new Date().toISOString()
        };
      } else {
        // Create new user record
        userData = {
          ...userData,
          bio: '',
          xp: 100,
          loginStreak: 1,
          lastLogin: new Date().toISOString()
        };
        
        await setDoc(userRef, userData);
      }
      
      set({
        isLoggedIn: true,
        data: userData
      });
    } else {
      set(defaultUser);
    }
  });
  
  return {
    subscribe,
    googleLogin: async () => {
      try {
        await signInWithPopup(auth, provider);
        // Auth state listener will handle the state update
        return true;
      } catch (error) {
        console.error("Error during Google sign in:", error);
        throw error;
      }
    },
    
    update: async (userData) => {
      if (!auth.currentUser) return;
      
      storeUpdate(state => {
        if (!state.isLoggedIn) return state;
        
        const updatedUser = {
          ...state,
          data: { ...state.data, ...userData }
        };
        
        return updatedUser;
      });
      
      // Update user data in Firestore
      try {
        const userRef = doc(db, "users", auth.currentUser.uid);
        await updateDoc(userRef, userData);
      } catch (error) {
        console.error("Error updating user data:", error);
      }
    },
    
    addXP: async (amount) => {
      if (!auth.currentUser) return;
      
      storeUpdate(state => {
        if (!state.isLoggedIn) return state;
        
        const currentXP = state.data.xp || 0;
        const updatedUser = {
          ...state,
          data: { 
            ...state.data, 
            xp: currentXP + amount 
          }
        };
        
        return updatedUser;
      });
      
      try {
        const userRef = doc(db, "users", auth.currentUser.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const currentXP = userSnap.data().xp || 0;
          await updateDoc(userRef, { xp: currentXP + amount });
        }
      } catch (error) {
        console.error("Error adding XP:", error);
      }
    },
    
    logout: async () => {
      try {
        await signOut(auth);
        // Auth state listener will handle the state update
      } catch (error) {
        console.error("Error signing out:", error);
      }
    }
  };
}

export const userStore = createUserStore();