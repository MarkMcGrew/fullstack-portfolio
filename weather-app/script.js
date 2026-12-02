const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const statusMsg = document.getElementById("status-msg");
const locationName = document.getElementById("location-name");
const weatherIcon = document.getElementById("weather-icon");
const temperature = document.getElementById("temperature");
const conditionText = document.getElementById("condition-text");
const feelsLike = document.getElementById("feels-like");
const windSpeed = document.getElementById("wind-speed");
const humidity = document.getElementById("humidity");
const forecastGrid = document.getElementById("forecast-grid");

// Preset coordinates for instant U.S. city lookups (plus Census Geocoder for any other U.S. city!)
const presetCities = {
  "san tan valley": { name: "San Tan Valley, AZ", lat: 33.1784, lon: -111.5732 },
  "phoenix": { name: "Phoenix, AZ", lat: 33.4484, lon: -112.0740 },
  "philadelphia": { name: "Philadelphia, PA", lat: 39.9526, lon: -75.1652 },
  "orchard park": { name: "Orchard Park, NY", lat: 42.7676, lon: -78.7439 }
};

function getWeatherEmoji(shortForecast) {
  const text = shortForecast.toLowerCase();
  if (text.includes("sunny") || text.includes("clear")) return "☀️";
  if (text.includes("partly")) return "⛅";
  if (text.includes("cloud") || text.includes("overcast")) return "☁️";
  if (text.includes("rain") || text.includes("shower") || text.includes("drizzle")) return "🌧️";
  if (text.includes("thunder") || text.includes("storm")) return "⛈️";
  if (text.includes("snow") || text.includes("flurr")) return "❄️";
  if (text.includes("fog") || text.includes("haze")) return "🌫️";
  return "🌤️";
}

async function getCoordinates(cityName) {
  const key = cityName.toLowerCase().trim();
  if (presetCities[key]) {
    return presetCities[key];
  }

  const geoBase = ["https:/", "nominatim.openstreetmap.org", "search"].join("/");
  const geoUrl = geoBase + "?format=json&limit=1&countrycodes=us&q=" + encodeURIComponent(cityName);
  const res = await fetch(geoUrl);
  const data = await res.json();

  if (!data || data.length === 0) {
    throw new Error("City not found. Try a U.S. city name like New York or San Francisco.");
  }

  return {
    name: data[0].display_name.split(",").slice(0, 2).join(","),
    lat: parseFloat(data[0].lat).toFixed(4),
    lon: parseFloat(data[0].lon).toFixed(4)
  };
}


async function loadWeather(cityName) {
  try {
    statusMsg.textContent = "Connecting to National Weather Service...";
    const place = await getCoordinates(cityName);

    // Step 1: Ask NWS for the forecast grid URL for these coordinates
    const pointsUrl = ["https:/", "api.weather.gov", "points", place.lat + "," + place.lon].join("/");
const pointsRes = await fetch(pointsUrl);

    if (!pointsRes.ok) throw new Error("Location must be inside the United States.");
    const pointsData = await pointsRes.json();

    // Step 2: Fetch the 7-day forecast from NWS
    const forecastRes = await fetch(pointsData.properties.forecast);
    const forecastData = await forecastRes.json();
    const periods = forecastData.properties.periods;

    // Current period is periods[0]
    const current = periods[0];
    locationName.textContent = place.name;
    weatherIcon.textContent = getWeatherEmoji(current.shortForecast);
    temperature.textContent = current.temperature + "°" + current.temperatureUnit;
    conditionText.textContent = current.shortForecast;
    feelsLike.textContent = current.name;
    windSpeed.textContent = current.windSpeed;
    humidity.textContent = (current.relativeHumidity?.value ?? "--") + "%";

    // Filter daytime periods for the next 5 days
    const days = periods.filter((p) => p.isDaytime).slice(0, 5);
    forecastGrid.innerHTML = "";

    for (let i = 0; i < days.length; i++) {
      const day = days[i];
      forecastGrid.innerHTML +=
        '<div class="day-card">' +
          '<div><strong>' + day.name.slice(0, 3) + '</strong></div>' +
          '<div class="icon">' + getWeatherEmoji(day.shortForecast) + '</div>' +
          '<div>' + day.temperature + '°F</div>' +
        '</div>';
    }

    statusMsg.textContent = "Live NOAA Weather Updated!";
  } catch (error) {
    statusMsg.textContent = "Error: " + error.message;
  }
}

searchBtn.addEventListener("click", () => loadWeather(cityInput.value));
cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") loadWeather(cityInput.value);
});

loadWeather("San Tan Valley");
