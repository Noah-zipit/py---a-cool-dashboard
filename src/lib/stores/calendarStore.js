import { writable } from 'svelte/store';
import { addDays } from 'date-fns';

// Sample events for demo
const today = new Date();
const tomorrow = addDays(today, 1);
const nextWeek = addDays(today, 7);

const sampleEvents = [
  {
    id: 'event1',
    title: 'Team Meeting',
    start: new Date(today.setHours(10, 0, 0, 0)).toISOString(),
    end: new Date(today.setHours(11, 30, 0, 0)).toISOString(),
    description: 'Weekly team sync',
    userId: 'user_demo'
  },
  {
    id: 'event2',
    title: 'Watch Anime',
    start: new Date(tomorrow.setHours(20, 0, 0, 0)).toISOString(),
    end: new Date(tomorrow.setHours(22, 0, 0, 0)).toISOString(),
    description: 'New episode release',
    userId: 'user_demo'
  },
  {
    id: 'event3',
    title: 'Doctor Appointment',
    start: new Date(nextWeek.setHours(14, 0, 0, 0)).toISOString(),
    end: new Date(nextWeek.setHours(15, 0, 0, 0)).toISOString(),
    description: 'Annual checkup',
    userId: 'user_demo'
  }
];

// Natural language processing for extracting dates from text
function extractDatesFromText(text) {
  // Simple regex for date patterns
  // In a real app, use a more robust NLP library
  const datePatterns = [
    {
      regex: /tomorrow at (\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i,
      parse: (match) => {
        const tomorrow = addDays(new Date(), 1);
        let hours = parseInt(match[1]);
        const minutes = match[2] ? parseInt(match[2]) : 0;
        const ampm = match[3] ? match[3].toLowerCase() : null;
        
        if (ampm === 'pm' && hours < 12) hours += 12;
        if (ampm === 'am' && hours === 12) hours = 0;
        
        tomorrow.setHours(hours, minutes, 0, 0);
        return tomorrow;
      }
    },
    {
      regex: /today at (\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i,
      parse: (match) => {
        const today = new Date();
        let hours = parseInt(match[1]);
        const minutes = match[2] ? parseInt(match[2]) : 0;
        const ampm = match[3] ? match[3].toLowerCase() : null;
        
        if (ampm === 'pm' && hours < 12) hours += 12;
        if (ampm === 'am' && hours === 12) hours = 0;
        
        today.setHours(hours, minutes, 0, 0);
        return today;
      }
    }
  ];
  
  let extractedDates = [];
  
  datePatterns.forEach(pattern => {
    const matches = [...text.matchAll(new RegExp(pattern.regex, 'g'))];
    matches.forEach(match => {
      const date = pattern.parse(match);
      extractedDates.push({
        date,
        text: match[0],
        index: match.index
      });
    });
  });
  
  return extractedDates;
}

// Create calendar store
function createCalendarStore() {
  const { subscribe, set, update } = writable([]);
  
  return {
    subscribe,
    loadEvents: async () => {
      // In a real app, this would fetch from an API
      // For demo, return sample events
      return new Promise((resolve) => {
        setTimeout(() => {
          set(sampleEvents);
          resolve(sampleEvents);
        }, 300);
      });
    },
    createEvent: async (event) => {
      // In a real app, this would call an API
      const newEvent = {
        ...event,
        id: `event_${Date.now()}`
      };
      
      update(events => [...events, newEvent]);
      return newEvent;
    },
    updateEvent: async (id, updates) => {
      // In a real app, this would call an API
      update(events => {
        const index = events.findIndex(e => e.id === id);
        if (index !== -1) {
          events[index] = { ...events[index], ...updates };
        }
        return events;
      });
    },
    deleteEvent: async (id) => {
      // In a real app, this would call an API
      update(events => events.filter(e => e.id !== id));
    },
    extractEventsFromText: (text) => {
      const dates = extractDatesFromText(text);
      if (dates.length === 0) return null;
      
      // Extract potential event title
      const firstDate = dates[0];
      const precedingText = text.substring(0, firstDate.index).trim();
      const lastSentenceMatch = precedingText.match(/([^.!?]+)[.!?]*$/);
      const eventTitle = lastSentenceMatch ? lastSentenceMatch[1].trim() : 'New Event';
      
      // Create event with 1-hour duration
      const startDate = firstDate.date;
      const endDate = new Date(startDate);
      endDate.setHours(endDate.getHours() + 1);
      
      return {
        title: eventTitle,
        start: startDate.toISOString(),
        end: endDate.toISOString(),
        description: `Created from: "${text}"`
      };
    }
  };
}

export const calendarStore = createCalendarStore();