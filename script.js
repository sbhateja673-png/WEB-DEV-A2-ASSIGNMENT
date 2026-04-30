const API_KEY = "e081962236c01792ca9f1b68227b2fea";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherResult = document.getElementById("weatherResult");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

const STORAGE_KEY = "weather_search_history";

console.log("1. Script loaded");

loadHistory();

console.log("2. Initial synchronous code finished");

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();

  if (city === "") {
    showError("Please enter a city name.");
    return;
  }

  getWeather(city);
});

cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    searchBtn.click();
  }
});

clearHistoryBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  loadHistory();
});

async function getWeather(city) {
  console.log("3. getWeather() started");
  showLoading();

  try {
    console.log("4. Before fetch() call");

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

    const response = await fetch(url);

    console.log("5. After fetch() response received");

    if (!response.ok) {
      throw new Error("City not found or invalid API response.");
    }

    const data = await response.json();

    console.log("6. JSON data parsed");

    displayWeather(data);
    saveHistory(data.name);
  } catch (error) {
    console.error("7. Error caught:", error.message);
    showError(error.message);
  } finally {
    console.log("8. getWeather() finished");
  }
}

/* Promise demo using .then() / .catch() */
function promiseDemo() {
  console.log("A. Promise demo start");

  Promise.resolve("B. Promise resolved successfully")
    .then((message) => {
      console.log(message);
    })
    .catch((error) => {
      console.log("Promise error:", error);
    });

  console.log("C. Promise demo end");
}

promiseDemo();

function showLoading() {
  weatherResult.innerHTML = `<p class="muted">Loading weather data...</p>`;
}

function showError(message) {
  weatherResult.innerHTML = `
    <div class="error-box">
      <strong>Error:</strong> ${message}
    </div>
  `;
}

function displayWeather(data) {
  const city = data.name;
  const country = data.sys.country;
  const temperature = data.main.temp;
  const condition = data.weather[0].main;
  const description = data.weather[0].description;
  const humidity = data.main.humidity;
  const windSpeed = data.wind.speed;

  setTheme(condition);

  weatherResult.innerHTML = `
    <div class="weather-main">
      <div class="weather-icon">${getWeatherIcon(condition)}</div>
      <div>
        <h3>${city}, ${country}</h3>
        <p>${description}</p>
      </div>
    </div>

    <div class="weather-grid">
      <div class="weather-item">
        <span>Temperature</span>
        <strong>${temperature} °C</strong>
      </div>
      <div class="weather-item">
        <span>Condition</span>
        <strong>${condition}</strong>
      </div>
      <div class="weather-item">
        <span>Humidity</span>
        <strong>${humidity}%</strong>
      </div>
      <div class="weather-item">
        <span>Wind Speed</span>
        <strong>${windSpeed} m/s</strong>
      </div>
    </div>
  `;
}

function getWeatherIcon(condition) {
  const value = condition.toLowerCase();

  if (value.includes("clear")) return "☀️";
  if (value.includes("cloud")) return "☁️";
  if (value.includes("rain")) return "🌧️";
  if (value.includes("drizzle")) return "🌦️";
  if (value.includes("thunderstorm")) return "⛈️";
  if (value.includes("snow")) return "❄️";
  if (value.includes("mist") || value.includes("fog") || value.includes("haze")) return "🌫️";

  return "🌍";
}

function setTheme(condition) {
  const value = condition.toLowerCase();
  document.body.className = "";

  if (value.includes("clear")) {
    document.body.classList.add("sunny-weather");
  } else if (
    value.includes("rain") ||
    value.includes("drizzle") ||
    value.includes("thunderstorm")
  ) {
    document.body.classList.add("rainy-weather");
  } else if (
    value.includes("cloud") ||
    value.includes("mist") ||
    value.includes("fog") ||
    value.includes("haze") ||
    value.includes("snow")
  ) {
    document.body.classList.add("cloudy-weather");
  } else {
    document.body.classList.add("default-weather");
  }
}

function saveHistory(city) {
  let history = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

  history = history.filter((item) => item.toLowerCase() !== city.toLowerCase());
  history.unshift(city);

  if (history.length > 5) {
    history = history.slice(0, 5);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  loadHistory();
}

function loadHistory() {
  const history = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

  if (history.length === 0) {
    historyList.innerHTML = `<p class="muted">No recent searches yet.</p>`;
    return;
  }

  historyList.innerHTML = history
    .map(
      (city) =>
        `<button class="history-item" onclick="getWeather('${city}')">${city}</button>`
    )
    .join("");
}