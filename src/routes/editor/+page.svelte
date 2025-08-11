 
<script>
  import { onMount } from 'svelte';
  import { documentStore } from '../../lib/stores/documentStore';
  
  let documents = [];
  let isLoading = true;
  let searchQuery = '';
  
  onMount(async () => {
    documents = await documentStore.loadDocuments();
    isLoading = false;
  });
  
  $: filteredDocuments = searchQuery 
    ? documents.filter(doc => 
        doc.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : documents;
    
  function createNewDocument() {
    window.location.href = '/editor/new';
  }
</script>

<div class="documents-page">
  <div class="header">
    <h1>Your Documents</h1>
    <button class="btn btn-primary" on:click={createNewDocument}>
      New Document
    </button>
  </div>
  
  <div class="search-bar">
    <input 
      type="text" 
      placeholder="Search documents..." 
      bind:value={searchQuery}
    />
  </div>
  
  {#if isLoading}
    <div class="loading">Loading documents...</div>
  {:else if filteredDocuments.length === 0}
    <div class="empty-state">
      {#if searchQuery}
        <p>No documents matching "{searchQuery}"</p>
      {:else}
        <p>You don't have any documents yet.</p>
        <button class="btn btn-primary" on:click={createNewDocument}>
          Create your first document
        </button>
      {/if}
    </div>
  {:else}
    <div class="documents-grid">
      {#each filteredDocuments as document}
        <a href={`/editor/${document.id}`} class="document-card glow-box">
          <div class="document-emoji">{document.emoji || '📄'}</div>
          <h3 class="document-title">{document.title || 'Untitled'}</h3>
          <div class="document-updated">
            Last edited {new Date(document.updatedAt).toLocaleDateString()}
          </div>
        </a>
      {/each}
    </div>
  {/if}
</div>

<style>
  .documents-page {
    max-width: 1200px;
    margin: 0 auto;
  }
  
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--spacing-lg);
  }
  
  .search-bar {
    margin-bottom: var(--spacing-xl);
  }
  
  .loading, .empty-state {
    padding: var(--spacing-xl);
    text-align: center;
    background-color: var(--secondary-bg);
    border-radius: var(--border-radius-lg);
  }
  
  .empty-state p {
    margin-bottom: var(--spacing-lg);
    color: var(--secondary-text);
  }
  
  .documents-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: var(--spacing-lg);
  }
  
  .document-card {
    background-color: var(--secondary-bg);
    border-radius: var(--border-radius-lg);
    padding: var(--spacing-lg);
    text-decoration: none;
    color: var(--primary-text);
    transition: all var(--transition-normal);
    display: flex;
    flex-direction: column;
  }
  
  .document-card:hover {
    transform: translateY(-3px);
    background-color: var(--tertiary-bg);
  }
  
  .document-emoji {
    font-size: 32px;
    margin-bottom: var(--spacing-md);
  }
  
  .document-title {
    margin-bottom: var(--spacing-sm);
    font-size: var(--font-size-lg);
  }
  
  .document-updated {
    margin-top: auto;
    font-size: var(--font-size-sm);
    color: var(--secondary-text);
  }
</style>