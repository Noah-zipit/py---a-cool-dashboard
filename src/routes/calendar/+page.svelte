 
<script>
  import { onMount } from 'svelte';
  import { calendarStore } from '../../lib/stores/calendarStore';
  import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isToday, isSameMonth, isWeekend } from 'date-fns';
  
  let currentDate = new Date();
  let events = [];
  let isLoading = true;
  let selectedEvent = null;
  let showEventForm = false;
  let newEvent = {
    title: '',
    start: '',
    end: '',
    description: '',
    userId: 'user_demo' // In a real app, get from userStore
  };
  
  $: monthStart = startOfMonth(currentDate);
  $: monthEnd = endOfMonth(currentDate);
  $: daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  $: monthDays = Array(getDay(monthStart)).fill(null).concat(daysInMonth);
  
  onMount(async () => {
    events = await calendarStore.loadEvents();
    isLoading = false;
  });
  
  function prevMonth() {
    currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
  }
  
  function nextMonth() {
    currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
  }
  
  function getEventsForDay(day) {
    if (!day) return [];
    
    return events.filter(event => {
      const eventDate = new Date(event.start);
      return eventDate.getDate() === day.getDate() &&
             eventDate.getMonth() === day.getMonth() &&
             eventDate.getFullYear() === day.getFullYear();
    });
  }
  
  function selectDay(day) {
    if (!day) return;
    
    // Create a default time range for new events (9 AM to 10 AM)
    const defaultStart = new Date(day);
    defaultStart.setHours(9, 0, 0, 0);
    
    const defaultEnd = new Date(day);
    defaultEnd.setHours(10, 0, 0, 0);
    
    newEvent = {
      title: '',
      start: formatDateTimeForInput(defaultStart),
      end: formatDateTimeForInput(defaultEnd),
      description: '',
      userId: 'user_demo'
    };
    
    showEventForm = true;
    selectedEvent = null;
  }
  
  function selectEvent(event) {
    selectedEvent = event;
    
    newEvent = {
      ...event,
      start: formatDateTimeForInput(new Date(event.start)),
      end: formatDateTimeForInput(new Date(event.end))
    };
    
    showEventForm = true;
  }
  
  function formatDateTimeForInput(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}T${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
  
  async function saveEvent() {
    try {
      // Convert input string dates to ISO string format
      const formattedEvent = {
        ...newEvent,
        start: new Date(newEvent.start).toISOString(),
        end: new Date(newEvent.end).toISOString()
      };
      
      if (selectedEvent) {
        await calendarStore.updateEvent(selectedEvent.id, formattedEvent);
      } else {
        await calendarStore.createEvent(formattedEvent);
      }
      
      // Reload events
      events = await calendarStore.loadEvents();
      
      // Close form
      showEventForm = false;
      selectedEvent = null;
      newEvent = {
        title: '',
        start: '',
        end: '',
        description: '',
        userId: 'user_demo'
      };
    } catch (error) {
      console.error('Error saving event:', error);
    }
  }
  
  async function deleteEvent() {
    if (!selectedEvent) return;
    
    if (confirm('Are you sure you want to delete this event?')) {
      try {
        await calendarStore.deleteEvent(selectedEvent.id);
        
        // Reload events
        events = await calendarStore.loadEvents();
        
        // Close form
        showEventForm = false;
        selectedEvent = null;
      } catch (error) {
        console.error('Error deleting event:', error);
      }
    }
  }
</script>

<div class="calendar-page">
  <div class="calendar-header">
    <h1>Calendar</h1>
    <div class="calendar-controls">
      <button class="btn" on:click={prevMonth}>Previous</button>
      <h2>{format(currentDate, 'MMMM yyyy')}</h2>
      <button class="btn" on:click={nextMonth}>Next</button>
    </div>
  </div>
  
  {#if isLoading}
    <div class="loading">Loading calendar...</div>
  {:else}
    <div class="calendar card glow-box">
      <div class="weekdays">
        <div>Sun</div>
        <div>Mon</div>
        <div>Tue</div>
        <div>Wed</div>
        <div>Thu</div>
        <div>Fri</div>
        <div>Sat</div>
      </div>
      
      <div class="days">
        {#each monthDays as day, i}
          <div 
            class="day" 
            class:empty={!day}
            class:today={day && isToday(day)}
            class:other-month={day && !isSameMonth(day, currentDate)}
            class:weekend={day && isWeekend(day)}
            on:click={() => day && selectDay(day)}
          >
            {#if day}
              <div class="day-number">{format(day, 'd')}</div>
              
              {#if getEventsForDay(day).length > 0}
                <div class="day-events">
                  {#each getEventsForDay(day).slice(0, 2) as event}
                    <div 
                      class="event" 
                      on:click|stopPropagation={() => selectEvent(event)}
                    >
                      {event.title}
                    </div>
                  {/each}
                  
                  {#if getEventsForDay(day).length > 2}
                    <div class="more-events">+{getEventsForDay(day).length - 2} more</div>
                  {/if}
                </div>
              {/if}
            {/if}
          </div>
        {/each}
      </div>
    </div>
    
    {#if showEventForm}
      <div class="event-form-overlay" on:click={() => showEventForm = false}>
        <div class="event-form card" on:click|stopPropagation>
          <h3>{selectedEvent ? 'Edit Event' : 'New Event'}</h3>
          
          <div class="form-group">
            <label for="title">Title</label>
            <input type="text" id="title" bind:value={newEvent.title} required>
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label for="start">Start</label>
              <input type="datetime-local" id="start" bind:value={newEvent.start} required>
            </div>
            
            <div class="form-group">
              <label for="end">End</label>
              <input type="datetime-local" id="end" bind:value={newEvent.end} required>
            </div>
          </div>
          
          <div class="form-group">
            <label for="description">Description (Optional)</label>
            <textarea id="description" bind:value={newEvent.description} rows="3"></textarea>
          </div>
          
          <div class="form-actions">
            {#if selectedEvent}
              <button class="btn btn-danger" on:click={deleteEvent}>Delete</button>
            {/if}
            <button class="btn" on:click={() => showEventForm = false}>Cancel</button>
            <button class="btn btn-primary" on:click={saveEvent} disabled={!newEvent.title}>Save</button>
          </div>
        </div>
      </div>
    {/if}
  {/if}
  
  <div class="calendar-actions">
    <button class="btn btn-primary" on:click={() => selectDay(new Date())}>
      Add Event
    </button>
  </div>
</div>

<style>
  .calendar-page {
    max-width: 1200px;
    margin: 0 auto;
  }
  
  .calendar-header {
    margin-bottom: var(--spacing-lg);
  }
  
  .calendar-controls {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
    margin-top: var(--spacing-md);
  }
  
  .calendar-controls h2 {
    margin: 0;
  }
  
  .loading {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 300px;
    background-color: var(--secondary-bg);
    border-radius: var(--border-radius-lg);
  }
  
  .calendar {
    padding: var(--spacing-md);
  }
  
  .weekdays {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    text-align: center;
    font-weight: 600;
    color: var(--secondary-text);
    padding-bottom: var(--spacing-sm);
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }
  
  .days {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 1px;
    background-color: rgba(255, 255, 255, 0.05);
    margin-top: 1px;
  }
  
  .day {
    min-height: 100px;
    background-color: var(--secondary-bg);
    padding: var(--spacing-xs);
    cursor: pointer;
    position: relative;
  }
  
  .day:hover {
    background-color: var(--tertiary-bg);
  }
  
  .empty {
    background-color: var(--secondary-bg);
    cursor: default;
  }
  
  .today {
    background-color: rgba(138, 43, 226, 0.1);
  }
  
  .today .day-number {
    color: var(--accent-color);
    font-weight: bold;
  }
  
  .other-month {
    opacity: 0.5;
  }
  
  .weekend {
    background-color: rgba(0, 0, 0, 0.1);
  }
  
  .day-number {
    position: absolute;
    top: var(--spacing-xs);
    right: var(--spacing-xs);
    font-size: var(--font-size-sm);
    color: var(--secondary-text);
  }
  
  .day-events {
    margin-top: 20px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  
  .event {
    background-color: var(--accent-color);
    color: white;
    padding: 2px 4px;
    border-radius: 2px;
    font-size: 12px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .more-events {
    font-size: 10px;
    color: var(--secondary-text);
    text-align: center;
  }
  
  .calendar-actions {
    margin-top: var(--spacing-lg);
    display: flex;
    justify-content: flex-end;
  }
  
  .event-form-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.7);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
  }
  
  .event-form {
    width: 90%;
    max-width: 500px;
    max-height: 90vh;
    overflow-y: auto;
  }
  
  .form-row {
    display: flex;
    gap: var(--spacing-md);
  }
  
  .form-row .form-group {
    flex: 1;
  }
  
  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--spacing-sm);
    margin-top: var(--spacing-lg);
  }
  
  .btn-danger {
    background-color: #e53935;
    margin-right: auto;
  }
  
  .btn-danger:hover {
    background-color: #f44336;
  }
</style>