<script>
  import { onMount } from 'svelte';
  
  let weather = null;
  let location = 'New York';
  let isLoading = true;
  let error = null;
  
  async function fetchWeather() {
    isLoading = true;
    error = null;
    
    try {
      // In a real app, this would call a weather API
      // For demo, we'll use mock data
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Mock weather data
      weather = {
        temp: 22,
        condition: 'Partly Cloudy',
        icon: '🌤️',
        humidity: 65,
        wind: 12
      };
    } catch (err) {
      error = 'Could not fetch weather data';
      console.error(err);
    } finally {
      isLoading = false;
    }
  }
  
  onMount(fetchWeather);
</script>

<div class="weather-widget card glow-box">
  {#if isLoading}
    <div class="loading">Loading weather...</div>
  {:else if error}
    <div class="error">{error}</div>
  {:else if weather}
    <div class="weather-info">
      <div class="weather-main">
        <div class="weather-icon">{weather.icon}</div>
        <div class="weather-temp">{weather.temp}°C</div>
      </div>
      <div class="weather-details">
        <div class="location">{location}</div>
        <div class="condition">{weather.condition}</div>
        <div class="weather-stats">
          <span>💧 {weather.humidity}%</span>
          <span>💨 {weather.wind} km/h</span>
        </div>
      </div>
    </div>
  {/if}
</div>

<style>
  .weather-widget {
    padding: var(--spacing-md);
    background-color: var(--tertiary-bg);
  }
  
  .loading, .error {
    text-align: center;
    padding: var(--spacing-sm);
    font-size: var(--font-size-sm);
  }
  
  .error {
    color: #ff6b6b;
  }
  
  .weather-info {
    display: flex;
    align-items: center;
  }
  
  .weather-main {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-right: var(--spacing-md);
  }
  
  .weather-icon {
    font-size: 28px;
  }
  
  .weather-temp {
    font-weight: bold;
    font-size: var(--font-size-lg);
  }
  
  .weather-details {
    flex: 1;
  }
  
  .location {
    font-weight: 500;
    font-size: var(--font-size-sm);
  }
  
  .condition {
    color: var(--secondary-text);
    font-size: var(--font-size-sm);
    margin-bottom: var(--spacing-xs);
  }
  
  .weather-stats {
    display: flex;
    gap: var(--spacing-md);
    font-size: var(--font-size-sm);
    color: var(--secondary-text);
  }
</style>