<script>
  import { onMount } from 'svelte';
  import { userStore } from '../../lib/stores/userStore';
  import { documentStore } from '../../lib/stores/documentStore';
  import { calendarStore } from '../../lib/stores/calendarStore';
  import { goto } from '$app/navigation';
  
  let documents = [];
  let events = [];
  let isLoading = true;
  let activeTab = 'overview';
  
  // XP and leveling system
  $: totalXP = calculateTotalXP();
  $: level = calculateLevel(totalXP);
  $: nextLevelXP = calculateNextLevelXP(level);
  $: xpProgress = (totalXP - calculateTotalXPForLevel(level)) / (nextLevelXP - calculateTotalXPForLevel(level)) * 100;
  
  // Achievements
  let achievements = [
    { id: 'first_doc', title: 'First Document', description: 'Created your first document', icon: '📝', unlocked: false },
    { id: 'calendar_master', title: 'Calendar Master', description: 'Created 5 calendar events', icon: '📅', unlocked: false },
    { id: 'anime_match', title: 'Soul Match', description: 'Found your anime character match', icon: '🎭', unlocked: false },
    { id: 'night_owl', title: 'Night Owl', description: 'Used PY during night hours', icon: '🦉', unlocked: false },
    { id: 'streak_3', title: 'Consistency', description: 'Used PY for 3 days in a row', icon: '🔥', unlocked: false },
    { id: 'level_5', title: 'Growing', description: 'Reached level 5', icon: '🌱', unlocked: false },
    { id: 'level_10', title: 'Flourishing', description: 'Reached level 10', icon: '🌿', unlocked: false },
    { id: 'level_20', title: 'Legendary', description: 'Reached level 20', icon: '✨', unlocked: false }
  ];
  
  onMount(async () => {
    if (!$userStore.isLoggedIn) {
      goto('/login');
      return;
    }
    
    try {
      // Load user data
      documents = await documentStore.loadDocuments();
      events = await calendarStore.loadEvents();
      
      // Check for achievements
      updateAchievements();
      
      // Record login for streak tracking
      recordLogin();
      
    } catch (error) {
      console.error('Error loading profile data:', error);
    } finally {
      isLoading = false;
    }
  });
  
  function calculateTotalXP() {
    // Base XP
    let xp = 100;
    
    // XP from documents (30 XP per document)
    xp += documents.length * 30;
    
    // XP from calendar events (15 XP per event)
    xp += events.length * 15;
    
    // XP from achievements (50 XP per achievement)
    xp += achievements.filter(a => a.unlocked).length * 50;
    
    // XP from character match (100 XP)
    if ($userStore.data.animeCharacter) {
      xp += 100;
    }
    
    // XP from login streak
    const streak = $userStore.data.loginStreak || 0;
    xp += streak * 5;
    
    return xp;
  }
  
  function calculateLevel(xp) {
    // Simple level formula: level = sqrt(xp / 100)
    return Math.floor(Math.sqrt(xp / 100));
  }
  
  function calculateTotalXPForLevel(level) {
    // XP required for a given level
    return level * level * 100;
  }
  
  function calculateNextLevelXP(currentLevel) {
    return calculateTotalXPForLevel(currentLevel + 1);
  }
  
  function updateAchievements() {
    // Check for document achievement
    if (documents.length > 0) {
      unlockAchievement('first_doc');
    }
    
    // Check for calendar achievement
    if (events.length >= 5) {
      unlockAchievement('calendar_master');
    }
    
    // Check for anime match achievement
    if ($userStore.data.animeCharacter) {
      unlockAchievement('anime_match');
    }
    
    // Check for night owl
    const currentHour = new Date().getHours();
    if (currentHour >= 22 || currentHour <= 5) {
      unlockAchievement('night_owl');
    }
    
    // Check for streak
    if (($userStore.data.loginStreak || 0) >= 3) {
      unlockAchievement('streak_3');
    }
    
    // Check for level achievements
    if (level >= 5) unlockAchievement('level_5');
    if (level >= 10) unlockAchievement('level_10');
    if (level >= 20) unlockAchievement('level_20');
  }
  
  function unlockAchievement(id) {
    const index = achievements.findIndex(a => a.id === id);
    if (index !== -1 && !achievements[index].unlocked) {
      achievements[index].unlocked = true;
      achievements = [...achievements]; // Trigger reactivity
    }
  }
  
  function recordLogin() {
    // Get last login date
    const lastLogin = new Date($userStore.data.lastLogin || 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // If last login was yesterday, increase streak
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    let streak = $userStore.data.loginStreak || 0;
    const lastLoginDay = new Date(lastLogin);
    lastLoginDay.setHours(0, 0, 0, 0);
    
    if (lastLoginDay.getTime() === yesterday.getTime()) {
      // Increase streak if last login was yesterday
      streak++;
    } else if (lastLoginDay.getTime() < yesterday.getTime()) {
      // Reset streak if last login was before yesterday
      streak = 1;
    }
    
    // Update user data with new streak and login time
    if (!lastLogin || lastLoginDay.getTime() < today.getTime()) {
      userStore.update({
        lastLogin: new Date().toISOString(),
        loginStreak: streak
      });
    }
  }
</script>

<div class="profile-page">
  {#if isLoading}
    <div class="loading">Loading your profile...</div>
  {:else}
    <div class="profile-header card glow-box">
      <div class="profile-avatar">
        {#if $userStore.data.animeCharacter}
          <div class="avatar-character">{$userStore.data.animeCharacter[0]}</div>
        {:else}
          <div class="avatar-letter">{$userStore.data.name[0]}</div>
        {/if}
      </div>
      
      <div class="profile-info">
        <h1>{$userStore.data.name}</h1>
        
        {#if $userStore.data.animeCharacter}
          <div class="character-match">
            <span class="match-label">Character Match:</span>
            <span class="match-name">{$userStore.data.animeCharacter}</span>
          </div>
        {/if}
        
        <div class="profile-level">
          <div class="level-badge glow-text">Lv.{level}</div>
          <div class="xp-progress">
            <div class="xp-bar">
              <div class="xp-fill" style="width: {xpProgress}%"></div>
            </div>
            <div class="xp-text">
              {totalXP - calculateTotalXPForLevel(level)} / {nextLevelXP - calculateTotalXPForLevel(level)} XP
            </div>
          </div>
        </div>
      </div>
      
      <div class="profile-actions">
        <a href="/character-match" class="btn">Change Character</a>
        <button class="btn" on:click={() => userStore.logout()}>Logout</button>
      </div>
    </div>
    
    <div class="profile-tabs">
      <button 
        class="tab-btn" 
        class:active={activeTab === 'overview'} 
        on:click={() => activeTab = 'overview'}
      >
        Overview
      </button>
      <button 
        class="tab-btn" 
        class:active={activeTab === 'achievements'} 
        on:click={() => activeTab = 'achievements'}
      >
        Achievements
      </button>
      <button 
        class="tab-btn" 
        class:active={activeTab === 'stats'} 
        on:click={() => activeTab = 'stats'}
      >
        Stats
      </button>
    </div>
    
    <div class="profile-content">
      {#if activeTab === 'overview'}
        <div class="overview-section">
          <div class="stats-cards">
            <div class="stat-card card glow-box">
              <div class="stat-icon">📝</div>
              <div class="stat-value">{documents.length}</div>
              <div class="stat-label">Documents</div>
            </div>
            
            <div class="stat-card card glow-box">
              <div class="stat-icon">📅</div>
              <div class="stat-value">{events.length}</div>
              <div class="stat-label">Events</div>
            </div>
            
            <div class="stat-card card glow-box">
              <div class="stat-icon">🏆</div>
              <div class="stat-value">{achievements.filter(a => a.unlocked).length}</div>
              <div class="stat-label">Achievements</div>
            </div>
            
            <div class="stat-card card glow-box">
              <div class="stat-icon">🔥</div>
              <div class="stat-value">{$userStore.data.loginStreak || 0}</div>
              <div class="stat-label">Day Streak</div>
            </div>
          </div>
          
          <div class="level-journey card glow-box">
            <h2>Your Journey</h2>
            <div class="journey-track">
              {#each Array(25).fill(0) as _, i}
                {@const levelReached = i < level}
                <div 
                  class="journey-node" 
                  class:reached={levelReached}
                  class:current={i === level}
                >
                  <div class="node-level">{i+1}</div>
                </div>
              {/each}
            </div>
          </div>
          
          <div class="recent-achievements card glow-box">
            <h2>Recent Achievements</h2>
            {#if achievements.filter(a => a.unlocked).length > 0}
              <div class="achievement-list">
                {#each achievements.filter(a => a.unlocked).slice(0, 3) as achievement}
                  <div class="achievement-item">
                    <div class="achievement-icon">{achievement.icon}</div>
                    <div class="achievement-info">
                      <div class="achievement-title">{achievement.title}</div>
                      <div class="achievement-description">{achievement.description}</div>
                    </div>
                  </div>
                {/each}
              </div>
            {:else}
              <div class="empty-state">
                <p>You haven't unlocked any achievements yet. Keep using PY to earn them!</p>
              </div>
            {/if}
          </div>
        </div>
      {:else if activeTab === 'achievements'}
        <div class="achievements-section card glow-box">
          <h2>Achievements</h2>
          <div class="achievements-grid">
            {#each achievements as achievement}
              <div class="achievement-card" class:unlocked={achievement.unlocked}>
                <div class="achievement-icon">{achievement.icon}</div>
                <div class="achievement-title">{achievement.title}</div>
                <div class="achievement-description">{achievement.description}</div>
                <div class="achievement-status">
                  {#if achievement.unlocked}
                    <span class="status-unlocked">Unlocked</span>
                  {:else}
                    <span class="status-locked">Locked</span>
                  {/if}
                </div>
              </div>
            {/each}
          </div>
        </div>
      {:else if activeTab === 'stats'}
        <div class="stats-section card glow-box">
          <h2>Your Statistics</h2>
          
          <div class="stats-details">
            <div class="stat-row">
              <div class="stat-label">Account created</div>
              <div class="stat-value">{new Date($userStore.data.createdAt).toLocaleDateString()}</div>
            </div>
            
            <div class="stat-row">
              <div class="stat-label">Total documents</div>
              <div class="stat-value">{documents.length}</div>
            </div>
            
            <div class="stat-row">
              <div class="stat-label">Total events</div>
              <div class="stat-value">{events.length}</div>
            </div>
            
            <div class="stat-row">
              <div class="stat-label">Current streak</div>
              <div class="stat-value">{$userStore.data.loginStreak || 0} days</div>
            </div>
            
            <div class="stat-row">
              <div class="stat-label">Total XP</div>
              <div class="stat-value">{totalXP} XP</div>
            </div>
            
            <div class="stat-row">
              <div class="stat-label">Current level</div>
              <div class="stat-value">Level {level}</div>
            </div>
            
            <div class="stat-row">
              <div class="stat-label">XP to next level</div>
              <div class="stat-value">{nextLevelXP - totalXP} XP needed</div>
            </div>
            
            <div class="stat-row">
              <div class="stat-label">Achievements unlocked</div>
              <div class="stat-value">{achievements.filter(a => a.unlocked).length} / {achievements.length}</div>
            </div>
          </div>
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .profile-page {
    max-width: 1000px;
    margin: 0 auto;
  }
  
  .loading {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 300px;
  }
  
  .profile-header {
    display: flex;
    align-items: center;
    padding: var(--spacing-lg);
    margin-bottom: var(--spacing-lg);
  }
  
  .profile-avatar {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32px;
    margin-right: var(--spacing-lg);
    box-shadow: 0 0 15px var(--accent-glow);
  }
  
  .avatar-letter {
    background-color: var(--accent-color);
    width: 100%;
    height: 100%;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
  }
  
  .avatar-character {
    background-color: var(--neon-green);
    color: var(--primary-bg);
    width: 100%;
    height: 100%;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
  }
  
  .profile-info {
    flex: 1;
  }
  
  .profile-info h1 {
    margin-bottom: var(--spacing-xs);
  }
  
  .character-match {
    margin-bottom: var(--spacing-md);
    font-size: var(--font-size-sm);
  }
  
  .match-label {
    color: var(--secondary-text);
    margin-right: var(--spacing-xs);
  }
  
  .match-name {
    color: var(--neon-green);
    font-weight: 500;
  }
  
  .profile-level {
    display: flex;
    align-items: center;
  }
  
  .level-badge {
    font-size: var(--font-size-lg);
    font-weight: bold;
    margin-right: var(--spacing-md);
  }
  
  .xp-progress {
    flex: 1;
  }
  
  .xp-bar {
    height: 10px;
    background-color: rgba(255, 255, 255, 0.1);
    border-radius: 5px;
    overflow: hidden;
    margin-bottom: var(--spacing-xs);
  }
  
  .xp-fill {
    height: 100%;
    background: linear-gradient(90deg, var(--accent-color), var(--neon-green));
    border-radius: 5px;
  }
  
  .xp-text {
    font-size: var(--font-size-sm);
    color: var(--secondary-text);
  }
  
  .profile-actions {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
  }
  
  .profile-tabs {
    display: flex;
    gap: var(--spacing-xs);
    margin-bottom: var(--spacing-lg);
  }
  
  .tab-btn {
    background: none;
    border: none;
    color: var(--secondary-text);
    padding: var(--spacing-sm) var(--spacing-md);
    cursor: pointer;
    border-radius: var(--border-radius-md);
    font-family: var(--font-family);
    font-size: var(--font-size-base);
    transition: all var(--transition-fast);
  }
  
  .tab-btn:hover {
    background-color: var(--tertiary-bg);
    color: var(--primary-text);
  }
  
  .tab-btn.active {
    background-color: var(--tertiary-bg);
    color: var(--accent-color);
    box-shadow: 0 0 5px var(--accent-glow);
  }
  
  .stats-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: var(--spacing-md);
    margin-bottom: var(--spacing-lg);
  }
  
  .stat-card {
    padding: var(--spacing-lg);
    text-align: center;
    transition: transform var(--transition-fast);
  }
  
  .stat-card:hover {
    transform: translateY(-3px);
  }
  
  .stat-icon {
    font-size: 28px;
    margin-bottom: var(--spacing-sm);
  }
  
  .stat-value {
    font-size: 24px;
    font-weight: bold;
    color: var(--accent-color);
    margin-bottom: var(--spacing-xs);
  }
  
  .stat-label {
    color: var(--secondary-text);
  }
  
  .level-journey {
    margin-bottom: var(--spacing-lg);
    padding: var(--spacing-lg);
  }
  
  .journey-track {
    display: flex;
    align-items: center;
    padding: var(--spacing-md) 0;
    position: relative;
    margin-top: var(--spacing-lg);
  }
  
  .journey-track::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    right: 0;
    height: 2px;
    background-color: rgba(255, 255, 255, 0.1);
    transform: translateY(-50%);
  }
  
  .journey-node {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background-color: var(--tertiary-bg);
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    z-index: 1;
    margin-right: auto;
    border: 2px solid rgba(255, 255, 255, 0.1);
    font-size: 12px;
    color: var(--secondary-text);
  }
  
  .journey-node.reached {
    background-color: var(--accent-color);
    color: white;
    border-color: var(--accent-color);
    box-shadow: 0 0 5px var(--accent-glow);
  }
  
  .journey-node.current {
    background-color: var(--neon-green);
    color: var(--primary-bg);
    border-color: var(--neon-green);
    box-shadow: 0 0 10px var(--neon-green-glow);
    transform: scale(1.2);
  }
  
  .achievement-list {
    margin-top: var(--spacing-md);
  }
  
  .achievement-item {
    display: flex;
    align-items: center;
    padding: var(--spacing-md);
    background-color: var(--tertiary-bg);
    border-radius: var(--border-radius-md);
    margin-bottom: var(--spacing-sm);
  }
  
  .achievement-icon {
    font-size: 24px;
    margin-right: var(--spacing-md);
  }
  
  .achievement-info {
    flex: 1;
  }
  
  .achievement-title {
    font-weight: 500;
    margin-bottom: var(--spacing-xs);
  }
  
  .achievement-description {
    font-size: var(--font-size-sm);
    color: var(--secondary-text);
  }
  
  .empty-state {
    padding: var(--spacing-lg);
    text-align: center;
    color: var(--secondary-text);
  }
  
  .achievements-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: var(--spacing-md);
    margin-top: var(--spacing-lg);
  }
  
  .achievement-card {
    background-color: var(--tertiary-bg);
    border-radius: var(--border-radius-md);
    padding: var(--spacing-md);
    text-align: center;
    opacity: 0.7;
    transition: all var(--transition-normal);
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  
  .achievement-card.unlocked {
    opacity: 1;
    box-shadow: 0 0 10px var(--accent-glow);
  }
  
  .achievement-card .achievement-icon {
    font-size: 36px;
    margin: var(--spacing-md) 0;
  }
  
  .achievement-card .achievement-title {
    font-weight: 600;
    margin-bottom: var(--spacing-sm);
  }
  
  .achievement-card .achievement-description {
    font-size: var(--font-size-sm);
    color: var(--secondary-text);
    margin-bottom: var(--spacing-md);
    flex: 1;
  }
  
  .achievement-status {
    font-size: var(--font-size-sm);
    padding: var(--spacing-xs) var(--spacing-sm);
    border-radius: var(--border-radius-sm);
    display: inline-block;
    margin-top: auto;
  }
  
  .status-unlocked {
    background-color: rgba(57, 255, 20, 0.2);
    color: var(--neon-green);
  }
  
  .status-locked {
    background-color: rgba(255, 255, 255, 0.1);
    color: var(--secondary-text);
  }
  
  .stats-details {
    margin-top: var(--spacing-lg);
  }
  
  .stat-row {
    display: flex;
    justify-content: space-between;
    padding: var(--spacing-sm) 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  }
  
  .stat-row:last-child {
    border-bottom: none;
  }
  
  @media (max-width: 768px) {
    .profile-header {
      flex-direction: column;
      text-align: center;
    }
    
    .profile-avatar {
      margin-right: 0;
      margin-bottom: var(--spacing-md);
    }
    
    .profile-level {
      flex-direction: column;
    }
    
    .level-badge {
      margin-right: 0;
      margin-bottom: var(--spacing-sm);
    }
    
    .profile-actions {
      margin-top: var(--spacing-md);
    }
  }
</style>