<script>
  import '../lib/styles/global.css';
  import { page } from '$app/stores';
  import { userStore } from '../lib/stores/userStore';
  import { onMount } from 'svelte';
  import WeatherWidget from '../lib/components/WeatherWidget.svelte';

  // Initialize user data from localStorage on mount
  onMount(() => {
    const savedUser = localStorage.getItem('py_user');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        userStore.set({ isLoggedIn: true, data: userData });
      } catch (e) {
        console.error('Error parsing saved user data', e);
      }
    }
  });

  // Weather data state
  let showWeather = true;
</script>

<div class="app-container">
  <aside class="sidebar">
    <div class="logo">
      <span class="glow-text">PY</span>
    </div>

    <nav>
      <ul>
        <li><a href="/" class:active={$page.url.pathname === '/'}>Dashboard</a></li>
        <li><a href="/editor" class:active={$page.url.pathname.startsWith('/editor')}>Documents</a></li>
        <li><a href="/calendar" class:active={$page.url.pathname.startsWith('/calendar')}>Calendar</a></li>
        <li><a href="/character-match" class:active={$page.url.pathname.startsWith('/character-match')}>Character Match</a></li>
        <li><a href="/profile" class:active={$page.url.pathname.startsWith('/profile')}>Profile</a></li>
      </ul>
    </nav>

    {#if $userStore.isLoggedIn && showWeather}
      <div class="weather-container">
        <WeatherWidget />
      </div>
    {/if}

    <div class="user-section">
      {#if $userStore.isLoggedIn}
        <div class="user-info">
          <div class="avatar">
            {$userStore.data.name.charAt(0)}
          </div>
          <div class="user-name">{$userStore.data.name}</div>
        </div>
        <button class="btn btn-small" on:click={() => userStore.logout()}>Logout</button>
      {:else}
        <a href="/login" class="btn btn-primary">Login</a>
      {/if}
    </div>
  </aside>

  <main class="content">
    <slot />
  </main>
</div>

<style>
  .app-container {
    display: flex;
    height: 100vh;
    width: 100vw;
    overflow: hidden;
  }

  .sidebar {
    width: 250px;
    background-color: var(--secondary-bg);
    padding: var(--spacing-md);
    display: flex;
    flex-direction: column;
    border-right: 1px solid rgba(255, 255, 255, 0.05);
  }

  .logo {
    padding: var(--spacing-md) 0;
    font-size: var(--font-size-xl);
    font-weight: 700;
    margin-bottom: var(--spacing-lg);
  }

  nav {
    flex: 1;
  }

  nav ul {
    list-style: none;
  }

  nav li {
    margin-bottom: var(--spacing-sm);
  }

  nav a {
    display: block;
    padding: var(--spacing-sm) var(--spacing-md);
    color: var(--secondary-text);
    text-decoration: none;
    border-radius: var(--border-radius-md);
    transition: all var(--transition-fast);
  }

  nav a:hover {
    background-color: rgba(255, 255, 255, 0.05);
    color: var(--primary-text);
    text-decoration: none;
  }

  nav a.active {
    background-color: rgba(138, 43, 226, 0.15);
    color: var(--accent-color);
    box-shadow: 0 0 5px rgba(138, 43, 226, 0.2);
  }

  .content {
    flex: 1;
    padding: var(--spacing-lg);
    overflow-y: auto;
  }

  .weather-container {
    margin-bottom: var(--spacing-lg);
    margin-top: auto;
  }

  .user-section {
    margin-top: var(--spacing-lg);
    padding-top: var(--spacing-lg);
    border-top: 1px solid rgba(255, 255, 255, 0.05);
  }

  .user-info {
    display: flex;
    align-items: center;
    margin-bottom: var(--spacing-sm);
  }

  .avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background-color: var(--accent-color);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: var(--spacing-sm);
    font-weight: bold;
  }

  .user-name {
    font-size: var(--font-size-sm);
    color: var(--primary-text);
  }

  .btn-small {
    font-size: var(--font-size-sm);
    padding: var(--spacing-xs) var(--spacing-sm);
  }
</style>