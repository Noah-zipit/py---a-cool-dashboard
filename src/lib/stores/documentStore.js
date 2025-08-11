import { writable } from 'svelte/store';
import { db, auth } from '$lib/services/firebaseConfig';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc, 
  doc, 
  query, 
  where,
  orderBy,
  onSnapshot,
  serverTimestamp 
} from 'firebase/firestore';

function createDocumentStore() {
  const { subscribe, set, update } = writable([]);
  let unsubscribe = null;
  
  return {
    subscribe,
    
    // Setup real-time listener for documents
    startRealtimeUpdates: () => {
      if (!auth.currentUser) return;
      
      // Clear any existing subscription
      if (unsubscribe) unsubscribe();
      
      // Create query for user's documents
      const docsQuery = query(
        collection(db, "documents"),
        where("userId", "==", auth.currentUser.uid),
        orderBy("updatedAt", "desc")
      );
      
      // Setup real-time listener
      unsubscribe = onSnapshot(docsQuery, (snapshot) => {
        const documents = [];
        snapshot.forEach((doc) => {
          documents.push({
            id: doc.id,
            ...doc.data()
          });
        });
        
        set(documents);
      });
    },
    
    stopRealtimeUpdates: () => {
      if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }
    },
    
    loadDocuments: async () => {
      try {
        if (!auth.currentUser) return [];
        
        const docsQuery = query(
          collection(db, "documents"),
          where("userId", "==", auth.currentUser.uid),
          orderBy("updatedAt", "desc")
        );
        
        const querySnapshot = await getDocs(docsQuery);
        const documents = [];
        
        querySnapshot.forEach((doc) => {
          documents.push({
            id: doc.id,
            ...doc.data()
          });
        });
        
        set(documents);
        return documents;
      } catch (error) {
        console.error("Error loading documents:", error);
        return [];
      }
    },
    
    getDocument: async (id) => {
      try {
        const docRef = doc(db, "documents", id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          return {
            id: docSnap.id,
            ...docSnap.data()
          };
        }
        
        return null;
      } catch (error) {
        console.error("Error getting document:", error);
        return null;
      }
    },
    
    createDocument: async (document) => {
      try {
        if (!auth.currentUser) throw new Error("Not authenticated");
        
        const docData = {
          ...document,
          userId: auth.currentUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        };
        
        const docRef = await addDoc(collection(db, "documents"), docData);
        
        const newDoc = {
          id: docRef.id,
          ...docData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        update(docs => [newDoc, ...docs]);
        
        return newDoc;
      } catch (error) {
        console.error("Error creating document:", error);
        throw error;
      }
    },
    
    updateDocument: async (id, updates) => {
      try {
        const docRef = doc(db, "documents", id);
        
        await updateDoc(docRef, {
          ...updates,
          updatedAt: serverTimestamp()
        });
        
        // Store will be updated by real-time listener
        return true;
      } catch (error) {
        console.error("Error updating document:", error);
        return false;
      }
    },
    
    deleteDocument: async (id) => {
      try {
        const docRef = doc(db, "documents", id);
        await deleteDoc(docRef);
        
        // Store will be updated by real-time listener
        return true;
      } catch (error) {
        console.error("Error deleting document:", error);
        return false;
      }
    }
  };
}

export const documentStore = createDocumentStore();