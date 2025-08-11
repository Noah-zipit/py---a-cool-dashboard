<script>
  import { onMount } from 'svelte';
  import { userStore } from '$lib/stores/userStore';
  import { goto } from '$app/navigation';
  
  // Dynamic loading of compromise
  let compromise;
  let characters = [];
  let isLoading = true;
  let bio = '';
  let isAnalyzing = false;
  let matchedCharacter = null;
  let error = null;
  
  onMount(async () => {
    try {
      // Check if user is logged in
      if (!$userStore.isLoggedIn) {
        goto('/login');
        return;
      }
      
      // If user has a bio, pre-fill it
      if ($userStore.data.bio) {
        bio = $userStore.data.bio;
      }
      
      // Dynamically import compromise
      const compromiseModule = await import('compromise');
      compromise = compromiseModule.default;
      
      // Load character database
      const response = await fetch('/anime-characters.json');
      if (!response.ok) {
        throw new Error('Failed to load character database');
      }
      characters = await response.json();
    } catch (err) {
      error = 'Could not load character database. Please try again later.';
      console.error('Error loading characters:', err);
    } finally {
      isLoading = false;
    }
  });
  
  async function matchCharacter() {
    if (!bio || bio.length < 20 || !compromise) return;
    
    isAnalyzing = true;
    
    try {
      // Use compromise.js for simple NLP analysis
      const doc = compromise(bio);
      
      // Extract potential personality traits
      const adjectives = doc.adjectives().out('array');
      const nouns = doc.nouns().out('array');
      const verbs = doc.verbs().out('array');
      
      // Combine into traits
      const bioTraits = [...adjectives, ...nouns.slice(0, 5), ...verbs.slice(0, 3)];
      
      // Match against character database
      const matches = characters.map(character => {
        let matchScore = 0;
        let sharedTraits = [];
        
        bioTraits.forEach(trait => {
          // Check if trait is in character traits
          if (character.traits.some(charTrait => 
            charTrait.toLowerCase().includes(trait.toLowerCase())
          )) {
            matchScore += 2;
            sharedTraits.push(trait);
          }
          
          // Check if trait is in character description
          if (character.description.toLowerCase().includes(trait.toLowerCase())) {
            matchScore += 1;
            if (!sharedTraits.includes(trait)) {
              sharedTraits.push(trait);
            }
          }
        });
        
        // Calculate compatibility percentage (max score capped at 100%)
        const compatibilityPercentage = Math.min(
          100, 
          Math.round((matchScore / Math.max(1, character.traits.length + 3)) * 100)
        );
        
        return {
          ...character,
          compatibilityPercentage,
          sharedTraits
        };
      });
      
      // Sort by compatibility
      matches.sort((a, b) => b.compatibilityPercentage - a.compatibilityPercentage);
      
      // Get the best match
      matchedCharacter = matches[0];
      
      // Update user profile with character match
      if (matchedCharacter) {
        userStore.update({
          animeCharacter: matchedCharacter.name
        });
        
        // Add XP for finding character match
        userStore.addXP(100);
      }
      
      // Add a slight delay for effect
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (err) {
      console.error('Error matching character:', err);
      error = 'Error analyzing personality. Please try again.';
    } finally {
      isAnalyzing = false;
    }
  }
  
  function resetMatch() {
    matchedCharacter = null;
    error = null;
  }
</script>

<div class="character-match-page">
  <h1>Find Your Anime Character Match</h1>
  
  {#if isLoading}
    <div class="loading card glow-box">Loading character database...</div>
  {:else if error}
    <div class="error-card card glow-box">
      <p>{error}</p>
      <button class="btn" on:click={() => window.location.reload()}>Retry</button>
    </div>
  {:else if matchedCharacter}
    <div class="match-result card glow-box">
      <div class="match-header">
        <h2>Your Character Match</h2>
        <div class="compatibility">
          <div class="compatibility-bar">
            <div 
              class="compatibility-fill" 
              style="width: {matchedCharacter.compatibilityPercentage}%"
            ></div>
          </div>
          <div class="compatibility-text">
            {matchedCharacter.compatibilityPercentage}% Match
          </div>
        </div>
      </div>
      
      <div class="character-info">
        <div class="character-basics">
          <h3 class="character-name glow-text">{matchedCharacter.name}</h3>
          <div class="anime-title">{matchedCharacter.anime}</div>
        </div>
        
        <div class="character-description">
          <p>{matchedCharacter.description}</p>
        </div>
        
        <div class="character-traits">
          <h4>Character Traits:</h4>
          <div class="traits-list">
            {#each matchedCharacter.traits as trait}
              <span class="trait-tag">{trait}</span>
            {/each}
          </div>
        </div>
        
        <div class="character-shared">
          <h4>Shared Traits:</h4>
          <div class="traits-list">
            {#each matchedCharacter.sharedTraits as trait}
              <span class="trait-tag shared">{trait}</span>
            {/each}
          </div>
        </div>
      </div>
      
      <div class="match-actions">
        <button class="btn" on:click={resetMatch}>Try Again</button>
        <a href="/profile" class="btn btn-primary">View in Profile</a>
      </div>
    </div>
  {:else}
    <div class="bio-form card glow-box">
      <p class="form-intro">
        Tell us about yourself, and we'll match you with an anime character that shares your personality traits!
      </p>
      
      <div class="form-group">
        <label for="bio">Your Bio</label>
        <textarea 
          id="bio" 
          bind:value={bio} 
          rows="6"
          placeholder="Describe your personality, interests, values, and what makes you unique..."
          disabled={isAnalyzing}
        ></textarea>
        {#if bio.length > 0 && bio.length < 20}
          <div class="error-message">Please provide at least 20 characters.</div>
        {/if}
      </div>
      
      <button 
        class="btn btn-primary match-btn" 
        on:click={matchCharacter}
        disabled={bio.length < 20 || isAnalyzing}
      >
        {#if isAnalyzing}
          <span class="analyzing">
            Analyzing personality...
          </span>
        {:else}
          Find My Anime Character Match
        {/if}
      </button>
    </div>
  {/if}
</div>

<style>
  .character-match-page {
    max-width: 800px;
    margin: 0 auto;
  }
  
  h1 {
    margin-bottom: var(--spacing-xl);
    text-align: center;
    color: var(--accent-color);
  }
  
  .loading {
    padding: var(--spacing-xl);
    text-align: center;
  }
  
  .error-card {
    padding: var(--spacing-xl);
    text-align: center;
    color: #ff6b6b;
    background-color: rgba(255, 107, 107, 0.1);
  }
  
  .error-card button {
    margin-top: var(--spacing-md);
  }
  
  .form-intro {
    margin-bottom: var(--spacing-lg);
    text-align: center;
  }
  
  .error-message {
    color: #ff6b6b;
    font-size: var(--font-size-sm);
    margin-top: var(--spacing-xs);
  }
  
  .match-btn {
    width: 100%;
    margin-top: var(--spacing-lg);
    padding: var(--spacing-md);
  }
  
  .analyzing {
    display: inline-block;
    position: relative;
  }
  
  .analyzing:after {
    content: '...';
    position: absolute;
    width: 24px;
    text-align: left;
    animation: ellipsis 1.5s infinite;
  }
  
  @keyframes ellipsis {
    0% { content: '.'; }
    33% { content: '..'; }
    66% { content: '...'; }
  }
  
  .match-result {
    padding: var(--spacing-xl);
  }
  
  .match-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--spacing-lg);
  }
  
  .compatibility {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
  }
  
  .compatibility-bar {
    width: 120px;
    height: 8px;
    background-color: rgba(255, 255, 255, 0.1);
    border-radius: 4px;
    overflow: hidden;
    margin-bottom: var(--spacing-xs);
  }
  
  .compatibility-fill {
    height: 100%;
    background-color: var(--accent-color);
    border-radius: 4px;
  }
  
  .compatibility-text {
    font-size: var(--font-size-sm);
    color: var(--accent-color);
    font-weight: 500;
  }
  
  .character-info {
    margin-bottom: var(--spacing-xl);
  }
  
  .character-basics {
    margin-bottom: var(--spacing-md);
  }
  
  .character-name {
    font-size: 28px;
    margin-bottom: var(--spacing-xs);
  }
  
  .anime-title {
    color: var(--secondary-text);
  }
  
  .character-description {
    margin-bottom: var(--spacing-lg);
    line-height: 1.6;
  }
  
  .character-traits, .character-shared {
    margin-bottom: var(--spacing-md);
  }
  
  .traits-list {
    display: flex;
    flex-wrap: wrap;
    gap: var(--spacing-sm);
    margin-top: var(--spacing-xs);
  }
  
  .trait-tag {
    background-color: rgba(255, 255, 255, 0.1);
    color: var(--secondary-text);
    padding: var(--spacing-xs) var(--spacing-sm);
    border-radius: 20px;
    font-size: var(--font-size-sm);
  }
  
  .trait-tag.shared {
    background-color: rgba(138, 43, 226, 0.2);
    color: var(--accent-color);
  }
  
  .match-actions {
    display: flex;
    justify-content: space-between;
    margin-top: var(--spacing-xl);
  }
</style>