<script>
  import { userStore } from '$lib/stores/userStore';
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';

  let error = '';
  let isLoading = false;

  onMount(() => {
    // Redirect if already logged in
    if ($userStore.isLoggedIn) {
      goto('/');
    }
  });

  async function handleGoogleLogin() {
    error = '';
    isLoading = true;

    try {
      await userStore.googleLogin();
      goto('/');
    } catch (err) {
      error = err.message || 'Authentication failed';
    } finally {
      isLoading = false;
    }
  }
</script>

<div class="login-container">
  <div class="card login-card glow-box">
    <div class="app-logo">
      <span class="glow-text">PY</span>
    </div>
    
    <h1>Welcome to PY</h1>
    <p class="login-desc">Your personal productivity app with anime integration</p>
    
    {#if error}
      <div class="error-message">{error}</div>
    {/if}
    
    <button 
      class="btn btn-google" 
      on:click={handleGoogleLogin}
      disabled={isLoading}
    >
      {#if isLoading}
        <span class="spinner"></span>
      {:else}
        <svg viewBox="0 0 24 24" width="24" height="24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
        Continue with Google
      {/if}
    </button>
  </div>
</div>

<style>
  .login-container {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    background-color: var(--primary-bg);
  }
  
  .login-card {
    width: 100%;
    max-width: 450px;
    padding: var(--spacing-xl);
    text-align: center;
  }
  
  .app-logo {
    font-size: 36px;
    font-weight: 700;
    margin-bottom: var(--spacing-xl);
  }
  
  .login-desc {
    color: var(--secondary-text);
    margin-bottom: var(--spacing-xl);
  }
  
  .btn-google {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-md);
    width: 100%;
    background-color: white;
    color: #333;
    padding: var(--spacing-md);
    border-radius: var(--border-radius-md);
    font-weight: 500;
    margin-top: var(--spacing-lg);
  }
  
  .btn-google:hover {
    background-color: #f5f5f5;
  }
  
  .spinner {
    width: 20px;
    height: 20px;
    border: 2px solid rgba(0, 0, 0, 0.1);
    border-top-color: #333;
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  .error-message {
    background-color: rgba(255, 0, 0, 0.1);
    color: #ff6b6b;
    padding: var(--spacing-sm);
    border-radius: var(--border-radius-sm);
    margin-bottom: var(--spacing-md);
  }
</style>