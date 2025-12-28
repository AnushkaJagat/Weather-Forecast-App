const API_KEY = "f03e4193fe2e42cb6af183ca7232f861";
let unit = "metric"; // metric = Celsius

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const recentCities = document.getElementById("recentCities"); 

const currentWeather = document.getElementById("currentWeather");
const forecastSection = document.getElementById("forecast");
const errorMsg = document.getElementById("error");

const cityName = document.getElementById("cityName");
const dateEl = document.getElementById("date");
const temperature = document.getElementById("temperature");
const wind = document.getElementById("wind");
const humidity = document.getElementById("humidity");
const weatherIcon = document.getElementById("weatherIcon");
const alertBox = document.getElementById("alert");
const forecastCards = document.getElementById("forecastCards");

const body = document.getElementById("body");

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (!city) {
    showError("Please enter a city name");
    return;
  }
  fetchWeatherByCity(city);
});

locationBtn.addEventListener("click", getLocation);

document.getElementById("toggleUnit").addEventListener("click", () => {
  if (!cityName.innerText) return;
  unit = unit === "metric" ? "imperial" : "metric";
  fetchWeatherByCity(cityName.innerText);
});

// Fetch Weather by City name

function fetchWeatherByCity(city) {
  clearError();

  fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=${unit}&appid=${API_KEY}`)
    .then(res => {
      if (!res.ok) throw new Error("City not found");
      return res.json();
    })
    .then(data => {
      updateCurrentWeather(data);
      saveCity(city);
      fetchForecast(data.coord.lat, data.coord.lon);
    })
    .catch(err => showError(err.message));
}

// Fetch weather by location

function getLocation() {
  navigator.geolocation.getCurrentPosition(
    position => {
      fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${position.coords.latitude}&lon=${position.coords.longitude}&units=${unit}&appid=${API_KEY}`)
        .then(res => res.json())
        .then(data => {
          updateCurrentWeather(data);
          fetchForecast(data.coord.lat, data.coord.lon);
        });
    },
    () => showError("Location access denied")
  );
}

// Update Current Weather 

function updateCurrentWeather(data) {
  currentWeather.classList.remove("hidden");
  forecastSection.classList.remove("hidden");

  cityName.innerText = data.name;
  dateEl.innerText = new Date().toDateString();

  temperature.innerText = `${Math.round(data.main.temp)}°`;
  wind.innerText = `${data.wind.speed} m/s`;
  humidity.innerText = `${data.main.humidity}%`;

  weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  setBackground(data.weather[0].main);
  extremeAlert(data.main.temp);
}

// 5-Day Forecast

function fetchForecast(lat, lon) {
  fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=${unit}&appid=${API_KEY}`)
    .then(res => res.json())
    .then(data => {
      forecastCards.innerHTML = "";

      const days = data.list.filter((_, index) => index % 8 === 0);

      days.forEach(day => {
        forecastCards.innerHTML += `
          <div class="bg-white/20 p-4 rounded text-center">
            <p class="font-bold">${new Date(day.dt_txt).toDateString()}</p>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" class="mx-auto" />
            <p>🌡️: ${Math.round(day.main.temp)}°</p>
            <p>💨: ${day.wind.speed} m/s</p>
            <p>💧: ${day.main.humidity}%</p>
          </div>
        `;
      });
    });
}

//Background Change

function setBackground(condition) {
  body.className = "min-h-screen";

  if (condition.includes("Rain")) body.classList.add("rainy");
  else if (condition.includes("Cloud")) body.classList.add("cloudy");
  else if (condition.includes("Snow")) body.classList.add("snowy");
  else body.classList.add("sunny");
}

//Weather Alert

function extremeAlert(temp) {
  if (temp > 40) {
    alertBox.innerText = "⚠️ Extreme Heat Alert!";
    alertBox.classList.remove("hidden");
  } else {
    alertBox.classList.add("hidden");
  }
}

//Save Recent Cities

function saveCity(city) {
  let cities = JSON.parse(localStorage.getItem("cities")) || [];
  city = city.trim();

  if (!cities.includes(city)) {
    cities.unshift(city);
    if (cities.length > 5) cities.pop();
  }

  localStorage.setItem("cities", JSON.stringify(cities));
}

// Error Handling

function showError(message) {
  errorMsg.innerText = message;
  errorMsg.classList.remove("hidden");
}

function clearError() {
  errorMsg.classList.add("hidden");
}


