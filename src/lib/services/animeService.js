import Jikan from 'jikan-node';
import { db, auth } from '$lib/services/firebaseConfig';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  getDocs, 
  getDoc, 
  setDoc,
  doc, 
  query, 
  where,
  deleteDoc
} from 'firebase/firestore';

const jikan = new Jikan();

export const animeService = {
  // Search for anime
  async searchAnime(term) {
    try {
      const results = await jikan.search('anime', term);
      return results.results.map(anime => ({
        id: anime.mal_id,
        title: anime.title,
        image: anime.image_url,
        synopsis: anime.synopsis,
        episodes: anime.episodes,
        score: anime.score,
        type: anime.type,
        airing: anime.airing
      }));
    } catch (error) {
      console.error("Error searching anime:", error);
      return [];
    }
  },
  
  // Get anime details
  async getAnimeDetails(id) {
    try {
      const anime = await jikan.findAnime(id);
      return {
        id: anime.mal_id,
        title: anime.title,
        englishTitle: anime.title_english,
        image: anime.image_url,
        synopsis: anime.synopsis,
        episodes: anime.episodes,
        score: anime.score,
        genres: anime.genres.map(g => g.name),
        status: anime.status,
        aired: anime.aired.string,
        type: anime.type
      };
    } catch (error) {
      console.error("Error getting anime details:", error);
      return null;
    }
  },
  
  // Save anime to user's list
  async saveToList(anime, status = 'watching') {
    try {
      if (!auth.currentUser) throw new Error("Not authenticated");
      
      const userAnimeRef = doc(db, "users", auth.currentUser.uid, "animeList", anime.id.toString());
      
      await setDoc(userAnimeRef, {
        ...anime,
        status,
        addedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      
      return true;
    } catch (error) {
      console.error("Error saving anime to list:", error);
      return false;
    }
  },
  
  // Get user's anime list
  async getUserAnimeList() {
    try {
      if (!auth.currentUser) return [];
      
      const animeQuery = query(
        collection(db, "users", auth.currentUser.uid, "animeList")
      );
      
      const querySnapshot = await getDocs(animeQuery);
      const animeList = [];
      
      querySnapshot.forEach((doc) => {
        animeList.push({
          ...doc.data()
        });
      });
      
      return animeList;
    } catch (error) {
      console.error("Error getting user anime list:", error);
      return [];
    }
  },
  
  // Update anime status
  async updateAnimeStatus(animeId, status) {
    try {
      if (!auth.currentUser) throw new Error("Not authenticated");
      
      const userAnimeRef = doc(db, "users", auth.currentUser.uid, "animeList", animeId.toString());
      
      await updateDoc(userAnimeRef, {
        status,
        updatedAt: new Date().toISOString()
      });
      
      return true;
    } catch (error) {
      console.error("Error updating anime status:", error);
      return false;
    }
  },
  
  // Remove anime from list
  async removeFromList(animeId) {
    try {
      if (!auth.currentUser) throw new Error("Not authenticated");
      
      const userAnimeRef = doc(db, "users", auth.currentUser.uid, "animeList", animeId.toString());
      await deleteDoc(userAnimeRef);
      
      return true;
    } catch (error) {
      console.error("Error removing anime from list:", error);
      return false;
    }
  }
};