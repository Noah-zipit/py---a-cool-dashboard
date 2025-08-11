 
<script>
  import { onMount } from 'svelte';
  import { userStore } from '../lib/stores/userStore';
  import { documentStore } from '../lib/stores/documentStore';
  import { calendarStore } from '../lib/stores/calendarStore';
  import { goto } from '$app/navigation';
  import { format } from 'date-fns';
  import AnimeWidget from '../lib/components/AnimeWidget.svelte';

  let recentDocuments = [];
  let upcomingEvents = [];
  let isLoading = true;

  onMount(async () => {
    // Redirect to login if not logged in
    if (!$userStore.isLoggedIn) {
      goto('/login');
      return;
    }

    // Load recent documents
    documentStore.loadDocuments().then((documents) => {
      recentDocuments = documents.slice(0, 3);
    });

    // Load upcoming events
    calendarStore.loadEvents().then((events) => {
      const now = new Date();
      upcomingEvents = events
        .filter(event => new Date(event.start) > now)
        .sort((a, b) => new Date(a.start) - new Date(b.start))
        .slice(0, 3);
    });

    isLoading = false;
  });

  function createNewDocument() {
    goto('/editor/new');
  }
</script>

<div class="dashboard">
  <header>
    <h1>Welcome back, {$userStore.isLoggedIn ? $userStore.data.name : 'Guest'}</h1>
    <p class="date-info">{format(new Date(), 'EEEE, MMMM do, yyyy')}</p>
  </header>

  {#if isLoading}
    <div class="loading">Loading your dashboard...</div>
  {:else}
    <div class="dashboard-grid">
      <section class="card glow-box documents-section">
        <div class="section-header">
          <h2>Recent Documents</h2>
          <button class="btn btn-primary" on:click={createNewDocument}>New Document</button>
        </div>

        {#if recentDocuments.length > 0}
          <div class="documents-list">
            {#each recentDocuments as doc}
              <a href={`/editor/${doc.id}`} class="document-item">
                <div class="document-emoji">{doc.emoji || '📄'}</div>
                <div class="document-info">
                  <h3>{doc.title || 'Untitled'}</h3>
                  <p class="document-date">Last edited {format(new Date(doc.updatedAt), 'MMM d, yyyy')}</p>
                </div>
              </a>
            {/each}
          </div>
        {:else}
          <div class="empty-state">
            <p>No documents yet. Create your first document to get started!</p>
          </div>
        {/if}
      </section>

      <section class="card glow-box calendar-section">
        <div class="section-header">
          <h2>Upcoming Events</h2>
          <a href="/calendar" class="btn">View Calendar</a>
        </div>

        {#if upcomingEvents.length > 0}
          <div class="events-list">
            {#each upcomingEvents as event}
              <div class="event-item">
                <div class="event-time">
                  {format(new Date(event.start), 'MMM d, h:mm a')}
                </div>
                <div class="event-info">
                  <h3>{event.title}</h3>
                  {#if event.description}
                    <p class="event-description">{event.description}</p>
                  {/if}
                </div>
              </div>
            {/each}
          </div>
        {:else}
          <div class="empty-state">
            <p>No upcoming events. Add events to your calendar to see them here.</p>
          </div>
        {/if}
      </section>

      <section class="card glow-box anime-section">
        <h2>Your Anime Collection</h2>
        <AnimeWidget />
      </section>
    </div>
  {/if}
</div>

<style>
  .dashboard {
    max-width: 1200px;
    margin: 0 auto;
  }

  header {
    margin-bottom: var(--spacing-xl);
  }

  .date-info {
    color: var(--secondary-text);
    margin-top: var(--spacing-xs);
  }

  .dashboard-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--spacing-lg);
  }

  .anime-section {
    grid-column: span 2;
  }

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--spacing-lg);
  }

  .documents-list, .events-list {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-md);
  }

  .document-item {
    display: flex;
    padding: var(--spacing-md);
    background-color: var(--tertiary-bg);
    border-radius: var(--border-radius-md);
    text-decoration: none;
    color: var(--primary-text);
    transition: all var(--transition-fast);
  }

  .document-item:hover {
    background-color: #333;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  }

  .document-emoji {
    font-size: 24px;
    margin-right: var(--spacing-md);
  }

  .document-info h3 {
    margin-bottom: var(--spacing-xs);
    font-size: var(--font-size-lg);
  }

  .document-date {
    font-size: var(--font-size-sm);
    color: var(--secondary-text);
  }

  .event-item {
    display: flex;
    padding: var(--spacing-md);
    background-color: var(--tertiary-bg);
    border-radius: var(--border-radius-md);
    gap: var(--spacing-md);
  }

  .event-time {
    min-width: 100px;
    color: var(--accent-color);
    font-weight: 500;
  }

  .event-info h3 {
    margin-bottom: var(--spacing-xs);
    font-size: var(--font-size-base);
  }

  .event-description {
    font-size: var(--font-size-sm);
    color: var(--secondary-text);
  }

  .empty-state {
    padding: var(--spacing-lg);
    text-align: center;
    color: var(--secondary-text);
    background-color: var(--tertiary-bg);
    border-radius: var(--border-radius-md);
  }

  .loading {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 200px;
    color: var(--secondary-text);
  }

  @media (max-width: 768px) {
    .dashboard-grid {
      grid-template-columns: 1fr;
    }

    .anime-section {
      grid-column: span 1;
    }
  }
</style>