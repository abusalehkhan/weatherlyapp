const weatherForm = document.getElementById("weatherForm");
const apiKeyInput = document.getElementById("apiKey");
const cityInput = document.getElementById("city");
const countryInput = document.getElementById("country");
const formMessage = document.getElementById("formMessage");
const emptyState = document.getElementById("emptyState");
const weatherResult = document.getElementById("weatherResult");
const locationName = document.getElementById("locationName");
const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const submitButton = weatherForm.querySelector("button[type='submit']");

const savedApiKey = localStorage.getItem("weatherly-api-key");
if (savedApiKey) {
  apiKeyInput.value = savedApiKey;
}

function showMessage(message) {
  formMessage.textContent = message;
}

function toggleLoading(isLoading) {
  submitButton.disabled = isLoading;
  submitButton.textContent = isLoading ? "Loading..." : "Get Weather";
}

function showResult(data) {
  const weather = data.weather[0];
  const iconCode = weather.icon;

  locationName.textContent = `${data.name}, ${data.sys.country}`;
  weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  weatherIcon.alt = weather.description;
  temperature.textContent = `${Math.round(data.main.temp)}°C`;
  condition.textContent = weather.main;
  feelsLike.textContent = `Feels like ${Math.round(data.main.feels_like)}°C`;
  humidity.textContent = `${data.main.humidity}%`;
  windSpeed.textContent = `${data.wind.speed} m/s`;

  emptyState.classList.add("hidden");
  weatherResult.classList.remove("hidden");
}

function hideResult() {
  weatherResult.classList.add("hidden");
  emptyState.classList.remove("hidden");
}

async function fetchWeather(city, country, apiKey) {
  const query = `${city},${country}`;
  const endpoint = new URL("https://api.openweathermap.org/data/2.5/weather");
  endpoint.searchParams.set("q", query);
  endpoint.searchParams.set("appid", apiKey);
  endpoint.searchParams.set("units", "metric");

  const response = await fetch(endpoint);
  const data = await response.json();

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("No weather data found for that city and country. Check the spelling and try again.");
    }

    if (response.status === 401) {
      throw new Error("The API key was rejected. Confirm it is valid and active.");
    }

    throw new Error(data.message ? `Weather request failed: ${data.message}` : "Weather request failed. Try again in a moment.");
  }

  return data;
}

weatherForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage("");

  const apiKey = apiKeyInput.value.trim();
  const city = cityInput.value.trim();
  const country = countryInput.value.trim();

  if (!apiKey || !city || !country) {
    hideResult();
    showMessage("Enter an API key, city, and country before requesting the weather.");
    return;
  }

  localStorage.setItem("weatherly-api-key", apiKey);
  toggleLoading(true);

  try {
    const data = await fetchWeather(city, country, apiKey);
    showResult(data);
  } catch (error) {
    hideResult();
    showMessage(error.message || "A network error prevented the lookup. Try again shortly.");
  } finally {
    toggleLoading(false);
  }
});

window.addEventListener("offline", () => {
  showMessage("You appear to be offline. Reconnect to request the latest weather.");
});
