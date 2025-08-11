<script>
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { documentStore } from '$lib/stores/documentStore';

  let isLoading = true;
  let error = null;

  onMount(async () => {
    try {
      // Create a basic empty document
      const newDoc = await documentStore.createDocument({
        title: 'Untitled',
        content: {
          type: 'doc',
          content: [
            {
              type: 'paragraph',
              content: [{ type: 'text', text: '' }]
            }
          ]
        },
        emoji: '📄',
        userId: 'user_demo'
      });
      
      // Wait a moment to ensure the document is created
      setTimeout(() => {
        // Navigate to the document edit page
        if (newDoc && newDoc.id) {
          window.location.href = `/editor/${newDoc.id}`;
        } else {
          throw new Error("Failed to create document");
        }
      }, 500);
    } catch (err) {
      console.error("Error creating document:", err);
      error = "Couldn't create a new document. Please try again.";
      isLoading = false;
    }
  });
</script>

<div class="creating-document">
  {#if error}
    <div class="error-message">
      <p>{error}</p>
      <button class="btn" on:click={() => window.location.href = '/editor'}>
        Back to Documents
      </button>
    </div>
  {:else}
    <div class="loading-spinner"></div>
    <p>Creating your new document...</p>
  {/if}
</div>

<style>
  .creating-document {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 300px;
  }
  
  .loading-spinner {
    width: 40px;
    height: 40px;
    border: 3px solid rgba(138, 43, 226, 0.2);
    border-radius: 50%;
    border-top-color: var(--accent-color);
    animation: spin 1s ease-in-out infinite;
    margin-bottom: var(--spacing-md);
  }
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  .error-message {
    text-align: center;
    color: #ff6b6b;
  }
  
  .error-message button {
    margin-top: var(--spacing-md);
  }
</style>