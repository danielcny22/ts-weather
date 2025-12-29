/**
 * Simple Weather App using Open-Meteo API
 * Self-contained - no imports, no frameworks
 */
// Wait for DOM to be fully loaded before setting up event listeners
document.addEventListener('DOMContentLoaded', function () {
    // Get all required DOM elements
    const cityInput = document.getElementById('cityInput');
    const searchBtn = document.getElementById('searchBtn');
    const locationText = document.getElementById('locationText');
    const tempText = document.getElementById('tempText');
    const windText = document.getElementById('windText');
    const errorText = document.getElementById('errorText');
    // Throw clear error if any required element is missing
    if (!cityInput) {
        throw new Error('Element with id "cityInput" not found');
    }
    if (!searchBtn) {
        throw new Error('Element with id "searchBtn" not found');
    }
    if (!locationText) {
        throw new Error('Element with id "locationText" not found');
    }
    if (!tempText) {
        throw new Error('Element with id "tempText" not found');
    }
    if (!windText) {
        throw new Error('Element with id "windText" not found');
    }
    if (!errorText) {
        throw new Error('Element with id "errorText" not found');
    }
    /**
     * Geocodes a city name to get its location coordinates
     * @param name - The city name to search for
     * @returns Promise with city name, country, latitude, and longitude
     * @throws Error if city is not found
     */
    async function geocodeCity(name) {
        // Build the geocoding API URL
        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1`;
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
    }
    /**
     * Gets current weather data for a specific location
     * @param lat - Latitude of the location
     * @param lon - Longitude of the location
     * @returns Promise with temperature, windspeed, winddirection, and time
     * @throws Error if weather data cannot be fetched
     */
    async function getCurrentWeather(lat, lon) {
        // Build the forecast API URL
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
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
    }
    /**
     * Clears error message from the UI
     */
    function clearError() {
        errorText.textContent = '';
        errorText.classList.remove('show');
    }
    /**
     * Displays an error message in the UI
     * @param message - The error message to display
     */
    function showError(message) {
        errorText.textContent = message;
        errorText.classList.add('show');
    }
    /**
     * Clears all weather information from the UI
     */
    function clearResults() {
        locationText.textContent = '';
        tempText.textContent = '';
        windText.textContent = '';
    }
    /**
     * Handles the search button click event
     */
    async function handleSearch() {
        // Get the city name from the input field
        const cityName = cityInput.value.trim();
        // Clear previous results and errors
        clearResults();
        clearError();
        // Check if city name is empty
        if (cityName === '') {
            showError('Please enter a city name.');
            return;
        }
        try {
            // Step 1: Geocode the city to get coordinates
            const location = await geocodeCity(cityName);
            // Step 2: Get current weather using the coordinates
            const weather = await getCurrentWeather(location.latitude, location.longitude);
            // Step 3: Display the results
            locationText.textContent = `📍 ${location.name}, ${location.country}`;
            tempText.textContent = `🌡️ Temperature: ${weather.temperature}°C`;
            windText.textContent = `💨 Wind: ${weather.windspeed} km/h (direction: ${weather.winddirection}°)`;
        }
        catch (error) {
            // Handle errors - display message in errorText
            if (error instanceof Error) {
                showError(error.message);
            }
            else {
                showError('An unexpected error occurred. Please try again.');
            }
            // Clear results on error
            clearResults();
        }
    }
    // Set up event listener for the search button
    searchBtn.addEventListener('click', handleSearch);
    // Also allow searching by pressing Enter in the input field
    cityInput.addEventListener('keypress', function (event) {
        if (event.key === 'Enter') {
            handleSearch();
        }
    });
});
