/**
 * CLI Weather App using Open-Meteo
 * A beginner-friendly weather application that fetches weather data for any city
 */

import readline from 'readline';
import { geocodeCity, getCurrentWeather } from './openMeteo.js';

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

/**
 * Prompts the user for input and returns a Promise with their answer
 */
function askQuestion(question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, (answer: string) => {
      resolve(answer);
    });
  });
}

/**
 * Fetches and displays weather information for a given city
 */
async function getWeatherForCity(cityName: string): Promise<void> {
  try {
    console.log(`\nFetching weather for ${cityName}...`);
    
    // Step 1: Geocode the city to get coordinates
    const location = await geocodeCity(cityName);
    
    // Step 2: Get current weather using the coordinates
    const weather = await getCurrentWeather(location.latitude, location.longitude);
    
    // Step 3: Display the results
    console.log('\n' + '='.repeat(50));
    console.log(`📍 ${location.name}, ${location.country}`);
    console.log('='.repeat(50));
    console.log(`🌡️  Temperature: ${weather.temperature}°C`);
    console.log(`💨 Wind: ${weather.windspeed} km/h (direction: ${weather.winddirection}°)`);
    console.log(`🕐 Time: ${weather.time}`);
    console.log('='.repeat(50) + '\n');
    
  } catch (error) {
    // Handle errors with helpful messages
    if (error instanceof Error) {
      console.error(`\n❌ Error: ${error.message}\n`);
    } else {
      console.error('\n❌ An unexpected error occurred. Please try again.\n');
    }
  }
}

/**
 * Main function that runs the CLI loop
 */
async function main(): Promise<void> {
  console.log('🌤️  Welcome to the Weather App!');
  console.log('Enter a city name to get the current weather.');
  console.log('Type "q" to quit.\n');
  
  // Main loop: keep asking for cities until user quits
  while (true) {
    const input = await askQuestion('Enter city name (or "q" to quit): ');
    const cityName = input.trim();
    
    // Check if user wants to quit
    if (cityName.toLowerCase() === 'q' || cityName.toLowerCase() === 'quit') {
      console.log('\n👋 Thanks for using the Weather App! Goodbye!\n');
      break;
    }
    
    // Skip empty input
    if (cityName === '') {
      console.log('Please enter a valid city name.\n');
      continue;
    }
    
    // Fetch and display weather
    await getWeatherForCity(cityName);
  }
  
  // Close the readline interface
  rl.close();
}

// Start the app
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});

