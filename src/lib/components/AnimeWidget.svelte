<script>
  import { onMount } from 'svelte';
  import { animeService } from '$lib/services/animeService';
  
  let animeList = [];
  let isLoading = true;
  let error = null;
  let searchTerm = '';
  let searchResults = [];
  let isSearching = false;
  let viewMode = 'list'; // list, search
  
  onMount(async () => {
    await loadAnimeList();
  });
  
  async function loadAnimeList() {
    try {
      animeList = await animeService.getUserAnimeList();
      isLoading = false;
    } catch (err) {
      error = 'Failed to load anime list';
      isLoading = false;
    }
  }
  
  async function searchAnime() {
    if (!searchTerm.trim()) return;
    
    isSearching = true;
    try {
      searchResults = await animeService.searchAnime(searchTerm);
      viewMode = 'search';
    } catch (err) {
      error = 'Search failed';
    } finally {
      isSearching = false;
    }
  }
  
  async function addAnime(anime) {
    try {
      await animeService.saveToList(anime);
      viewMode = 'list';
      await loadAnimeList();
    } catch (err) {
      error = 'Failed to add anime';
    }
  }
  
  async function updateStatus(anime, status) {
    try {
      await animeService.updateAnimeStatus(anime.id, status);
      await loadAnimeList();
    } catch (err) {
      error = 'Failed to update status';
    }
  }
  
  function toggleView(mode) {
    viewMode = mode;
    if (mode === 'list') {
      searchTerm = '';
      searchResults = [];
    }
  }
</script>

<div class="anime-widget">
  <div class="anime-header">
    <div class="view-toggle">
      <button 
        class="toggle-btn" 
        class:active={viewMode === 'list'} 
        on:click={() => toggleView('list')}
      >
        My List
      </button>
      <button 
        class="toggle-btn" 
        class:active={viewMode === 'search'} 
        on:click={() => toggleView('search')}
      >
        Search
      </button>
    </div>
    
    {#if viewMode === 'search'}
      <div class="search-bar">
        <input 
          type="text" 
          bind:value={searchTerm}
          placeholder="Search anime..."
          on:keydown={(e) => e.key === 'Enter' && searchAnime()}
        />
        <button 
          class="btn search-btn" 
          on:click={searchAnime}
          disabled={isSearching}
        >
          {#if isSearching}
            <span class="spinner"></span>
          {:else}
            Search
          {/if}
        </button>
      </div>
    {/if}
  </div>
  
  {#if isLoading}
    <div class="loading">Loading anime collection...</div>
  {:else if error}
    <div class="error">{error}</div>
  {:else if viewMode === 'list'}
    {#if animeList.length > 0}
      <div class="anime-grid">
        {#each animeList as anime}
          <div class="anime-card glow-box">
            <div class="anime-cover">
              <img src={anime.image} alt={anime.title} />
              <div class="anime-status status-{anime.status}">{anime.status}</div>
            </div>
            <div class="anime-info">
              <h3 class="anime-title">{anime.title}</h3>
              <div class="anime-meta">
                <span>{anime.type}</span>
                <span>{anime.episodes} eps</span>
              </div>
              <div class="anime-actions">
                <select 
                  value={anime.status}
                  on:change={(e) => updateStatus(anime, e.target.value)}
                >
                  <option value="watching">Watching</option>
                  <option value="completed">Completed</option>
                  <option value="plan-to-watch">Plan to Watch</option>
                  <option value="dropped">Dropped</option>
                </select>
              </div>
            </div>
          </div>
        {/each}
      </div>
    {:else}
      <div class="empty-list">
        Your anime list is empty. Search for anime to add them to your list.
      </div>
    {/if}
  {:else if viewMode === 'search'}
    {#if searchResults.length > 0}
      <div class="anime-grid">
        {#each searchResults as anime}
          <div class="anime-card glow-box">
            <div class="anime-cover">
              <img src={anime.image} alt={anime.title} />
            </div>
            <div class="anime-info">
              <h3 class="anime-title">{anime.title}</h3>
              <div class="anime-meta">
                <span>{anime.type}</span>
                <span>{anime.episodes} eps</span>
              </div>
              <div class="anime-actions">
                <button class="btn add-btn" on:click={() => addAnime(anime)}>
                  Add to List
                </button>
              </div>
            </div>
          </div>
        {/each}
      </div>
    {:else}
      <div class="empty-search">
        {searchTerm ? 'No results found. Try a different search term.' : 'Search for anime to add to your list.'}
      </div>
    {/if}
  {/if}
</div>

<style>
  .anime-widget {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
  }
  
  .anime-header {
    display: flex;
    flex-direction: column;
    gap: 15px;
    margin-bottom: 20px;
  }
  
  .view-toggle {
    display: flex;
    gap: 10px;
  }
  
  .toggle-btn {
    padding: 8px 16px;
    border: none;
    border-radius: 4px;
    background: #2c2c2c;
    color: #fff;
    cursor: pointer;
  }
  
  .toggle-btn.active {
    background: #7e57c2;
  }
  
  .search-bar {
    display: flex;
    gap: 10px;
  }
  
  .search-bar input {
    flex: 1;
    padding: 8px 12px;
    border-radius: 4px;
    border: 1px solid #444;
    background: #222;
    color: #fff;
  }
  
  .btn {
    padding: 8px 16px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    color: #fff;
  }
  
  .search-btn {
    background: #7e57c2;
  }
  
  .add-btn {
    background: #66bb6a;
    width: 100%;
  }
  
  .anime-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 20px;
  }
  
  .anime-card {
    border-radius: 8px;
    overflow: hidden;
    background: #2c2c2c;
    transition: transform 0.2s;
  }
  
  .anime-card:hover {
    transform: translateY(-5px);
  }
  
  .anime-cover {
    position: relative;
    aspect-ratio: 2/3;
  }
  
  .anime-cover img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .anime-status {
    position: absolute;
    top: 10px;
    right: 10px;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    color: #fff;
  }
  
  .status-watching {
    background: #2196f3;
  }
  
  .status-completed {
    background: #66bb6a;
  }
  
  .status-plan-to-watch {
    background: #ff9800;
  }
  
  .status-dropped {
    background: #f44336;
  }
  
  .anime-info {
    padding: 15px;
  }
  
  .anime-title {
    margin: 0 0 10px;
    font-size: 16px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  
  .anime-meta {
    display: flex;
    justify-content: space-between;
    margin-bottom: 15px;
    font-size: 14px;
    color: #aaa;
  }
  
  .anime-actions select {
    width: 100%;
    padding: 6px;
    border-radius: 4px;
    background: #333;
    color: #fff;
    border: 1px solid #444;
  }
  
  .empty-list, .empty-search, .loading, .error {
    padding: 30px;
    text-align: center;
    color: #aaa;
  }
  
  .error {
    color: #f44336;
  }
  
  .glow-box {
    box-shadow: 0 0 15px rgba(126, 87, 194, 0.1);
  }
  
  .spinner {
    display: inline-block;
    width: 16px;
    height: 16px;
    border: 2px solid #ffffff80;
    border-top-color: #fff;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
</style>