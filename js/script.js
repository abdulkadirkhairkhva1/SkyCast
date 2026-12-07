
// Default city and coordinates
let currentCity = "Los Angeles";
let latitude = 34.0522;
let longitude = -118.2437;
let temperatureUnit = "fahrenheit";

// Weather API
const weatherAPI = "https://api.open-meteo.com/v1/forecast";

// Function to retrieve weather data
async function getWeather() {

    const status = document.getElementById("status-message");

    status.textContent = "Loading weather information...";

    try {

        // Build the API request
        const url = `${weatherAPI}?latitude=${latitude}&longitude=${longitude}`
            + "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day"
            + "&hourly=temperature_2m,weather_code,visibility,uv_index,is_day"
            
            + "&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,wind_speed_10m_max,uv_index_max"

            + `&temperature_unit=${temperatureUnit}`
            + "&wind_speed_unit=mph"
            + "&timezone=auto";

        // Request data from the API
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to retrieve weather data.");
        }

        const data = await response.json();

        // Display current weather
               displayWeather(data);
        displayHourlyForecast(data);
        displayWeeklyForecast(data);

        status.textContent = "";

        // Show API data in the browser console
        console.log("Weather Data:", data);

    } catch (error) {

        status.textContent = "Unable to load weather. Please try again.";
        console.error(error);

    }
}

// Function to display weather information
function displayWeather(data) {

    const current = data.current;
    const unit = temperatureUnit === "fahrenheit" ? "°F" : "°C";

    document.getElementById("city-name").textContent =
        currentCity;

    document.getElementById("current-date").textContent =
        new Date(current.time.split("T")[0] + "T12:00:00")
        .toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        });

    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m) + unit;

    document.getElementById("feels-like").textContent =
        "Feels like " + Math.round(current.apparent_temperature) + unit;

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("wind-speed").textContent =
        Math.round(current.wind_speed_10m) + " mph";

   
// Display actual weather conditions
const weather = getWeatherCondition(
    current.weather_code, current.is_day
);

document.getElementById("weather-description").textContent =
    weather.description;

document.getElementById("weather-icon").textContent =
    weather.icon;

// Change background based on weather
document.body.className = weather.background;

// Find the current hourly weather data
const currentHour = current.time.slice(0, 13) + ":00";
const hourIndex = data.hourly.time.indexOf(currentHour);

const visibility = data.hourly.visibility[hourIndex];
const uvIndex = data.hourly.uv_index[hourIndex];

// Display visibility in miles
document.getElementById("visibility").textContent =
    visibility != null
        ? (visibility / 1609.344).toFixed(1) + " mi"
        : "N/A";

// Display UV index
document.getElementById("uv-index").textContent =
    uvIndex != null ? uvIndex.toFixed(1) : "N/A";

// Display sunrise and sunset
document.getElementById("sunrise").textContent =
    formatTime(data.daily.sunrise[0]);

document.getElementById("sunset").textContent =
    formatTime(data.daily.sunset[0]);


}

// Load weather when the website opens
getWeather();


// Convert weather codes into descriptions and icons
function getWeatherCondition(code, isDay = 1) {

    const conditions = {
        0: ["Clear Sky", "☀️", "sunny"],
        1: ["Mainly Clear", "🌤️", "sunny"],
        2: ["Partly Cloudy", "⛅", "cloudy"],
        3: ["Overcast", "☁️", "cloudy"],

        45: ["Fog", "🌫️", "cloudy"],
        48: ["Freezing Fog", "🌫️", "cloudy"],

        51: ["Light Drizzle", "🌦️", "rainy"],
        53: ["Moderate Drizzle", "🌦️", "rainy"],
        55: ["Heavy Drizzle", "🌧️", "rainy"],
        56: ["Light Freezing Drizzle", "🌧️", "rainy"],
        57: ["Heavy Freezing Drizzle", "🌧️", "rainy"],

        61: ["Light Rain", "🌧️", "rainy"],
        63: ["Moderate Rain", "🌧️", "rainy"],
        65: ["Heavy Rain", "🌧️", "rainy"],
        66: ["Light Freezing Rain", "🌨️", "rainy"],
        67: ["Heavy Freezing Rain", "🌨️", "rainy"],

        71: ["Light Snow", "🌨️", "snowy"],
        73: ["Moderate Snow", "❄️", "snowy"],
        75: ["Heavy Snow", "❄️", "snowy"],
        77: ["Snow Grains", "❄️", "snowy"],

        80: ["Light Rain Showers", "🌦️", "rainy"],
        81: ["Moderate Rain Showers", "🌧️", "rainy"],
        82: ["Heavy Rain Showers", "🌧️", "rainy"],

        85: ["Light Snow Showers", "🌨️", "snowy"],
        86: ["Heavy Snow Showers", "🌨️", "snowy"],

        95: ["Thunderstorm", "⛈️", "stormy"],
        96: ["Thunderstorm with Hail", "⛈️", "stormy"],
        99: ["Severe Thunderstorm with Hail", "⛈️", "stormy"]
    };

    let [description, icon, background] =
        conditions[code] || ["Unknown Weather", "🌡️", "cloudy"];

    // Nighttime weather
    if (isDay === 0 && code >= 0 && code <= 2) {
        icon = code === 2 ? "☁️" : "🌙";
        background = "night";
    }

    return { description, icon, background };
}

// Convert API time into 12-hour format
function formatTime(time) {

    if (!time) return "N/A";

    const [hours, minutes] = time.split("T")[1].split(":");

    const hour = Number(hours);
    const period = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;

    return `${displayHour}:${minutes} ${period}`;
}


// Worldwide city search API
const geocodingAPI =
    "https://geocoding-api.open-meteo.com/v1/search";

// Search form elements
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");

// Detect when the user searches for a city
searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (city.length < 2) {
        document.getElementById("status-message").textContent =
            "Please enter a valid city name.";
        return;
    }

    searchCity(city);

});

// Find the city coordinates
async function searchCity(city) {

    const status = document.getElementById("status-message");
    const searchButton = document.getElementById("search-btn");

    status.textContent = "Searching for " + city + "...";
    searchButton.disabled = true;

    try {

        const url = `${geocodingAPI}?name=${encodeURIComponent(city)}`
            + "&count=1&language=en&format=json";

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("City search failed.");
        }

        const data = await response.json();

        // Check if the city exists
        if (!data.results || data.results.length === 0) {
            status.textContent = "City not found. Please try again.";
            return;
        }

        const location = data.results[0];

        // Update the selected city
        currentCity = [location.name, location.country]
            .filter(Boolean).join(", ");

        latitude = location.latitude;
        longitude = location.longitude;

        // Retrieve weather for the selected city
        await getWeather();

        cityInput.value = location.name;

    } catch (error) {

        status.textContent = "Unable to search for the city.";
        console.error(error);

    } finally {

        searchButton.disabled = false;

    }
}


// Display the next 24 hours of weather
function displayHourlyForecast(data) {

    const container = document.getElementById("hourly-container");
    container.innerHTML = "";

    const hourly = data.hourly;
    const unit = temperatureUnit === "fahrenheit" ? "°F" : "°C";

    const currentHour = data.current.time.slice(0, 13) + ":00";

    const startIndex = hourly.time.indexOf(currentHour);

    if (startIndex === -1) return;

    // Create 24 hourly weather cards
    for (let i = startIndex;
        i < Math.min(startIndex + 24, hourly.time.length); i++) {

        const weather = getWeatherCondition(
            hourly.weather_code[i],
            hourly.is_day[i]
        );

        const card = document.createElement("div");
        card.className = "hourly-card";

        card.innerHTML = `
            <p>${i === startIndex ? "Now" : formatTime(hourly.time[i])}</p>
            <span title="${weather.description}">${weather.icon}</span>
            <h3>${Math.round(hourly.temperature_2m[i])}${unit}</h3>
        `;

        container.appendChild(card);
    }
}

// Display the 7-day weather forecast
function displayWeeklyForecast(data) {

    const container = document.getElementById("weekly-container");
    container.innerHTML = "";

    const daily = data.daily;
    const unit = temperatureUnit === "fahrenheit" ? "°F" : "°C";

    // Create daily weather cards
    for (let i = 0; i < Math.min(7, daily.time.length); i++) {

        const date = new Date(daily.time[i] + "T12:00:00");

        const day = i === 0 ? "Today" :
            date.toLocaleDateString("en-US", {
                weekday: "short"
            });

        const weather = getWeatherCondition(daily.weather_code[i]);

        const high = Math.round(daily.temperature_2m_max[i]);
        const low = Math.round(daily.temperature_2m_min[i]);

        const card = document.createElement("div");
        card.className = "daily-card";

card.tabIndex = 0;
card.setAttribute("role", "button");
card.setAttribute("aria-haspopup", "dialog");
card.setAttribute("aria-label", "View forecast for " + day);

card.addEventListener("click", function() {
    showDailyDetails(data, i);
});

card.addEventListener("keydown", function(event) {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showDailyDetails(data, i);
    }
});

        card.innerHTML = `
            <h3>${day}</h3>
            <span title="${weather.description}">${weather.icon}</span>
            <p>H: ${high}${unit}</p>
            <p style="opacity: 0.7;">L: ${low}${unit}</p>
        `;

        container.appendChild(card);
    }
}


// Temperature unit buttons
const celsiusButton = document.getElementById("celsius-btn");
const fahrenheitButton = document.getElementById("fahrenheit-btn");

// Switch to Celsius
celsiusButton.addEventListener("click", function() {

    temperatureUnit = "celsius";
    updateUnitButtons();
    getWeather();

});

// Switch to Fahrenheit
fahrenheitButton.addEventListener("click", function() {

    temperatureUnit = "fahrenheit";
    updateUnitButtons();
    getWeather();

});

// Highlight the selected temperature unit
function updateUnitButtons() {

    celsiusButton.classList.toggle(
        "active", temperatureUnit === "celsius"
    );

    fahrenheitButton.classList.toggle(
        "active", temperatureUnit === "fahrenheit"
    );

}

// Highlight Fahrenheit when the website opens
updateUnitButtons();


// My Location button
const locationButton = document.getElementById("location-btn");

// Detect the user's current location
locationButton.addEventListener("click", function() {

    const status = document.getElementById("status-message");

    // Check if the browser supports geolocation
    if (!navigator.geolocation) {
        status.textContent =
            "Geolocation is not supported by your browser.";
        return;
    }

    status.textContent = "Detecting your location...";
    locationButton.disabled = true;

    // Request the user's current location
    navigator.geolocation.getCurrentPosition(

        async function(position) {

            latitude = position.coords.latitude;
            longitude = position.coords.longitude;

            currentCity = "My Current Location";

            await getWeather();

            locationButton.disabled = false;
        },

        function(error) {

            if (error.code === 1) {
                status.textContent =
                    "Location permission denied. Please allow location access.";
            } else if (error.code === 2) {
                status.textContent =
                    "Your location is currently unavailable.";
            } else {
                status.textContent =
                    "Location request timed out. Please try again.";
            }

            locationButton.disabled = false;
        },

        {
            enableHighAccuracy: false,
            timeout: 15000,
            maximumAge: 60000
        }


    );
});


// Detailed Daily Forecast Popup
const dailyPopup = document.getElementById("daily-popup");
const closePopup = document.getElementById("close-popup");

// Display detailed weather for the selected day
function showDailyDetails(data, index) {

    const daily = data.daily;
    const unit = data.daily_units.temperature_2m_max;

    const date = new Date(daily.time[index] + "T12:00:00");

    const weather = getWeatherCondition(
        daily.weather_code[index]
    );

    // Format weather values
    function formatValue(value, suffix = "") {
        return value == null
            ? "N/A"
            : Math.round(value) + suffix;
    }

    // Display selected date
    document.getElementById("popup-date").textContent =
        date.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric"
        });

    // Display weather condition and icon
    document.getElementById("popup-icon").textContent =
        weather.icon;

    document.getElementById("popup-condition").textContent =
        weather.description;

    // High and low temperatures
    document.getElementById("popup-high").textContent =
        formatValue(daily.temperature_2m_max[index], unit);

    document.getElementById("popup-low").textContent =
        formatValue(daily.temperature_2m_min[index], unit);

    // Precipitation probability
    document.getElementById("popup-rain").textContent =
        formatValue(daily.precipitation_probability_max[index], "%");

    // Maximum wind speed
    document.getElementById("popup-wind").textContent =
        formatValue(daily.wind_speed_10m_max[index], " mph");

    // Sunrise and sunset
    document.getElementById("popup-sunrise").textContent =
        formatTime(daily.sunrise[index]);

    document.getElementById("popup-sunset").textContent =
        formatTime(daily.sunset[index]);

    // Maximum UV index
    const uv = daily.uv_index_max[index];

    document.getElementById("popup-uv").textContent =
        uv == null ? "N/A" : uv.toFixed(1);

    // Open the popup window
    dailyPopup.showModal();
}

// Close the popup using the close button
closePopup.addEventListener("click", function() {
    dailyPopup.close();
});

// Close when clicking outside the popup
dailyPopup.addEventListener("click", function(event) {
    if (event.target === dailyPopup) {

        const rect = dailyPopup.getBoundingClientRect();

        if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
        ) {
            dailyPopup.close();
        }
    }
});

