/**
 * Open-Meteo API functions for geocoding and weather data
 * No API key required!
 */

/**
 * Geocodes a city name to get its location coordinates
 * @param name - The city name to search for
 * @returns Object with city name, country, latitude, and longitude
 * @throws Error if city is not found
 */
export async function geocodeCity(name: string): Promise<{
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}> {
  // Build the geocoding API URL
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1`;
  
  try {
    // Fetch the geocoding data
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch geocoding data: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    // Check if any results were found
    if (!data.results || data.results.length === 0) {
      throw new Error(`City "${name}" not found. Please check the spelling and try again.`);
    }
    
    // Extract the first result
    const result = data.results[0];
    
    return {
      name: result.name,
      country: result.country,
      latitude: result.latitude,
      longitude: result.longitude,
    };
  } catch (error) {
    // Re-throw with a clearer message if it's our custom error
    if (error instanceof Error) {
      throw error;
    }
    // Handle network errors
    throw new Error(`Network error: Could not connect to geocoding service. Please check your internet connection.`);
  }
}

/**
 * Gets current weather data for a specific location
 * @param lat - Latitude of the location
 * @param lon - Longitude of the location
 * @returns Object with temperature, windspeed, winddirection, and time
 * @throws Error if weather data cannot be fetched
 */
export async function getCurrentWeather(
  lat: number,
  lon: number
): Promise<{
  temperature: number;
  windspeed: number;
  winddirection: number;
  time: string;
}> {
  // Build the forecast API URL
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
  
  try {
    // Fetch the weather data
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch weather data: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    // Check if current_weather data exists
    if (!data.current_weather) {
      throw new Error('Weather data not available for this location.');
    }
    
    const weather = data.current_weather;
    
    return {
      temperature: weather.temperature,
      windspeed: weather.windspeed,
      winddirection: weather.winddirection,
      time: weather.time,
    };
  } catch (error) {
    // Re-throw with a clearer message if it's our custom error
    if (error instanceof Error) {
      throw error;
    }
    // Handle network errors
    throw new Error(`Network error: Could not connect to weather service. Please check your internet connection.`);
  }
}

