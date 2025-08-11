// API key would normally be kept in environment variables
// const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;
const API_KEY = 'demo_key';

// Get weather by location
export async function getWeather(location) {
  try {
    // In a real app, this would call a weather API
    // For demo, return mock data
    
    // Uncomment this to use a real API:
    /*
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${location}&units=metric&appid=${API_KEY}`
    );
    
    if (!response.ok) {
      throw new Error('Weather data not available');
    }
    
    const data = await response.json();
    
    return {
      temp: Math.round(data.main.temp),
      condition: data.weather[0].main,
      icon: getWeatherIcon(data.weather[0].id),
      humidity: data.main.humidity,
      wind: Math.round(data.wind.speed)
    };
    */
    
    // Return mock data for demo
    return {
      temp: 22,
      condition: 'Partly Cloudy',
      icon: '🌤️',
      humidity: 65,
      wind: 12
    };
  } catch (error) {
    console.error('Error fetching weather:', error);
    throw error;
  }
}

// Map weather codes to emoji icons
function getWeatherIcon(code) {
  if (code >= 200 && code < 300) return '⛈️'; // Thunderstorm
  if (code >= 300 && code < 400) return '🌧️'; // Drizzle
  if (code >= 500 && code < 600) return '🌧️'; // Rain
  if (code >= 600 && code < 700) return '❄️'; // Snow
  if (code >= 700 && code < 800) return '🌫️'; // Atmosphere
  if (code === 800) return '☀️'; // Clear
  if (code > 800) return '🌤️'; // Clouds
  return '❓';
}

// Get user's current location
export async function getUserLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'));
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          // In a real app, this would reverse geocode coordinates
          // For demo, return a default location
          resolve('New York');
        } catch (error) {
          reject(error);
        }
      },
      (error) => {
        reject(error);
      }
    );
  });
}