<script>
  import { page } from '$app/stores';
</script>

<div class="error-container">
  <h1>Something went wrong</h1>
  <p>Error: {$page.status} - {$page.error?.message || 'Unknown error'}</p>
  <button class="btn" on:click={() => window.location.href = '/'}>Back to Home</button>
</div>

<style>
  .error-container {
    max-width: 600px;
    margin: 0 auto;
    padding: var(--spacing-xl);
    text-align: center;
  }
  
  h1 {
    color: #ff6b6b;
    margin-bottom: var(--spacing-lg);
  }
  
  p {
    margin-bottom: var(--spacing-xl);
  }
</style>