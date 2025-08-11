import { google } from 'googleapis';
import { auth } from '$lib/services/firebaseConfig';
import { db } from '$lib/services/firebaseConfig';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  doc, 
  query, 
  where 
} from 'firebase/firestore';

// Get Google OAuth token from Firebase auth
async function getGoogleAuthClient() {
  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error("Not authenticated");
  
  // Get fresh token
  const token = await currentUser.getIdToken();
  
  // Create OAuth2 client
  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: token
  });
  
  return oauth2Client;
}

export const calendarService = {
  // List events from Google Calendar
  async fetchGoogleEvents(timeMin, timeMax) {
    try {
      const authClient = await getGoogleAuthClient();
      const calendar = google.calendar({ version: 'v3', auth: authClient });
      
      const response = await calendar.events.list({
        calendarId: 'primary',
        timeMin: timeMin || new Date().toISOString(),
        timeMax: timeMax || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        singleEvents: true,
        orderBy: 'startTime'
      });
      
      return response.data.items.map(event => ({
        id: event.id,
        title: event.summary,
        description: event.description,
        start: event.start.dateTime || event.start.date,
        end: event.end.dateTime || event.end.date,
        location: event.location,
        googleId: event.id
      }));
    } catch (error) {
      console.error("Error fetching Google events:", error);
      return [];
    }
  },
  
  // Add event to Google Calendar
  async addToGoogleCalendar(event) {
    try {
      const authClient = await getGoogleAuthClient();
      const calendar = google.calendar({ version: 'v3', auth: authClient });
      
      const response = await calendar.events.insert({
        calendarId: 'primary',
        resource: {
          summary: event.title,
          description: event.description,
          start: {
            dateTime: new Date(event.start).toISOString(),
            timeZone: 'UTC'
          },
          end: {
            dateTime: new Date(event.end).toISOString(),
            timeZone: 'UTC'
          },
          location: event.location
        }
      });
      
      return response.data.id;
    } catch (error) {
      console.error("Error adding to Google Calendar:", error);
      throw error;
    }
  },
  
  // Sync with local Firestore
  async saveEvent(event) {
    try {
      if (!auth.currentUser) throw new Error("Not authenticated");
      
      // Add to Google Calendar if connected
      let googleId = null;
      try {
        googleId = await this.addToGoogleCalendar(event);
      } catch (e) {
        console.warn("Could not add to Google Calendar", e);
      }
      
      // Save to Firestore
      const eventData = {
        ...event,
        userId: auth.currentUser.uid,
        googleId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      const docRef = await addDoc(collection(db, "events"), eventData);
      
      return {
        id: docRef.id,
        ...eventData
      };
    } catch (error) {
      console.error("Error saving event:", error);
      throw error;
    }
  },
  
  // Get user's events from Firestore
  async getEvents() {
    try {
      if (!auth.currentUser) return [];
      
      const eventsQuery = query(
        collection(db, "events"),
        where("userId", "==", auth.currentUser.uid)
      );
      
      const querySnapshot = await getDocs(eventsQuery);
      const events = [];
      
      querySnapshot.forEach((doc) => {
        events.push({
          id: doc.id,
          ...doc.data()
        });
      });
      
      return events;
    } catch (error) {
      console.error("Error fetching events:", error);
      return [];
    }
  }
};