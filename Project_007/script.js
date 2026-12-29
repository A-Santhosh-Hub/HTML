// Sample values are shown only when live weather cannot be loaded
const weatherData = {
  erode: {
    name: "Erode",
    lat: 11.341,
    lon: 77.7172,
    temp: "32°C",
    condition: "Sunny",
    icon: "☀️",
    theme: "sunny"
  },
  chennai: {
    name: "Chennai",
    lat: 13.0827,
    lon: 80.2707,
    temp: "32°C",
    condition: "Sunny",
    icon: "☀️",
    theme: "sunny"
  },
  mumbai: {
    name: "Mumbai",
    lat: 19.076,
    lon: 72.8777,
    temp: "28°C",
    condition: "Cloudy",
    icon: "☁️",
    theme: "cloudy"
  },
  delhi: {
    name: "Delhi",
    lat: 28.6139,
    lon: 77.209,
    temp: "26°C",
    condition: "Rainy",
    icon: "🌧️",
    theme: "rainy"
  },
  bangalore: {
    name: "Bangalore",
    lat: 12.9716,
    lon: 77.5946,
    temp: "22°C",
    condition: "Thunderstorm",
    icon: "⛈️",
    theme: "thunderstorm"
  },
};

const citySelect = document.getElementById("citySelect");
const cityName = document.getElementById("cityName");
const temp = document.getElementById("temp");
const condition = document.getElementById("condition");
const weatherIcon = document.getElementById("weatherIcon");
const effects = document.getElementById("weatherEffects");

// Turn the weather code from Open-Meteo into text, icon and theme
function describeWeather(code, isDay) {
  if (code >= 95) return { condition: "Thunderstorm", icon: "⛈️", theme: "thunderstorm" };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { condition: "Snow", icon: "❄️", theme: "cloudy" };
  if (code >= 51) return { condition: "Rainy", icon: "🌧️", theme: "rainy" };
  if (code >= 45) return { condition: "Foggy", icon: "🌫️", theme: "cloudy" };
  if (code >= 2) return { condition: "Cloudy", icon: "☁️", theme: "cloudy" };
  return isDay
    ? { condition: "Sunny", icon: "☀️", theme: "sunny" }
    : { condition: "Clear night", icon: "🌙", theme: "night" };
}

async function getLiveWeather(city) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,weather_code,is_day`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Weather not available");
  const { current } = await response.json();
  return {
    temp: `${Math.round(current.temperature_2m)}°C`,
    ...describeWeather(current.weather_code, current.is_day === 1)
  };
}

async function updateWeather(cityKey) {
  const city = weatherData[cityKey];
  cityName.textContent = city.name;
  temp.textContent = "--°C";
  condition.textContent = "Loading...";

  let data;
  try {
    data = await getLiveWeather(city);
  } catch (err) {
    data = { ...city, condition: `${city.condition} (sample data)` };
  }

  // Ignore the answer if another city was selected meanwhile
  if (citySelect.value === cityKey) showWeather(data);
}

function showWeather(data) {
  // Update weather info
  temp.textContent = data.temp;
  condition.textContent = data.condition;
  weatherIcon.textContent = data.icon;

  // Set theme
  document.body.className = data.theme;

  // Clear previous effects
  effects.innerHTML = "";
  effects.className = "";

  // Add new effects
  if (data.theme === "sunny") {
    effects.classList.add("sun-rays");
  } else if (data.theme === "cloudy") {
    for (let i = 0; i < 3; i++) {
      const cloud = document.createElement("div");
      cloud.className = "cloud";
      cloud.style.top = `${10 + i * 25}%`;
      effects.appendChild(cloud);
    }
  } else if (data.theme === "rainy") {
    for (let i = 0; i < 50; i++) {
      const drop = document.createElement("div");
      drop.className = "raindrop";
      drop.style.left = `${Math.random() * 100}%`;
      drop.style.animationDelay = `${Math.random()}s`;
      effects.appendChild(drop);
    }
  } else if (data.theme === "thunderstorm") {
    effects.classList.add("flash");
    for (let i = 0; i < 50; i++) {
      const drop = document.createElement("div");
      drop.className = "raindrop";
      drop.style.left = `${Math.random() * 100}%`;
      drop.style.animationDelay = `${Math.random()}s`;
      effects.appendChild(drop);
    }
  }
}

// Load default
updateWeather(citySelect.value);

// Handle city change
citySelect.addEventListener("change", () => {
  updateWeather(citySelect.value);
});
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js")
      .then(reg => console.log("Service Worker Registered"))
      .catch(err => console.log("Service Worker Failed:", err));
  });
}
