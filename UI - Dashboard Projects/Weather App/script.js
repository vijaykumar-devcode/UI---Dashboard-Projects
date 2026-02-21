/**************************************
 * WeatherPro - India Edition
 * Vanilla JavaScript, Modular & Clean
 **************************************/

// ---------- CONFIG ----------
const API_KEY = '2cd7474afb4d0c7f3b36c9394e82c32c'; // OpenWeatherMap API key
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// ---------- GLOBAL STATE ----------
let currentCity = 'Mumbai';           // default Indian city
let unit = 'metric';                  // 'metric' = Celsius, 'imperial' = Fahrenheit
let favorites = [];                   // array of city names
let darkMode = false;                 // track dark mode
let activePage = 'dashboard';         // dashboard | forecast | saved | settings
let sidebarCollapsed = false;
let isMobile = window.innerWidth <= 768;

// ---------- DOM ELEMENTS ----------
const body = document.body;
const sidebar = document.getElementById('sidebar');
const mainContent = document.getElementById('mainContent');
const pageContentDiv = document.getElementById('pageContent');
const loader = document.getElementById('loader');
const searchForm = document.getElementById('searchForm');
const cityInput = document.getElementById('cityInput');
const profileBtn = document.getElementById('profileBtn');
const dropdownMenu = document.getElementById('dropdownMenu');
const darkModeCheckbox = document.getElementById('darkModeCheckbox');
const sidebarToggle = document.getElementById('sidebarToggle');
const menuItems = document.querySelectorAll('.menu-item');

// ---------- UTILITY FUNCTIONS ----------
const showLoader = () => loader.classList.remove('hidden');
const hideLoader = () => loader.classList.add('hidden');

const showError = (message) => {
  pageContentDiv.innerHTML = `<div class="error-message"><i class="fas fa-exclamation-circle"></i> ${message}</div>`;
};

const getDayName = (dt) => {
  return new Date(dt * 1000).toLocaleDateString('en-IN', { weekday: 'short' });
};

// LocalStorage functions
const saveFavorites = () => localStorage.setItem('weatherFavorites', JSON.stringify(favorites));
const loadFavorites = () => {
  const stored = localStorage.getItem('weatherFavorites');
  if (stored) {
    try { favorites = JSON.parse(stored); } catch { favorites = []; }
  }
};

const saveUnit = () => localStorage.setItem('weatherUnit', unit);
const loadUnit = () => {
  const stored = localStorage.getItem('weatherUnit');
  if (stored === 'metric' || stored === 'imperial') unit = stored;
};

const saveDarkMode = () => localStorage.setItem('weatherDarkMode', darkMode);
const loadDarkMode = () => {
  const stored = localStorage.getItem('weatherDarkMode');
  if (stored !== null) {
    darkMode = stored === 'true';
    body.classList.toggle('dark-mode', darkMode);
    darkModeCheckbox.checked = darkMode;
  }
};

// ---------- API CALLS ----------
async function fetchWeather(city) {
  const url = `${BASE_URL}/weather?q=${encodeURIComponent(city)},IN&appid=${API_KEY}&units=${unit}`;
  const response = await fetch(url);
  if (!response.ok) {
    if (response.status === 404) throw new Error('City not found in India');
    throw new Error('Failed to fetch weather');
  }
  return response.json();
}

async function fetchForecast(city) {
  const url = `${BASE_URL}/forecast?q=${encodeURIComponent(city)},IN&appid=${API_KEY}&units=${unit}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch forecast');
  return response.json();
}

function processDailyForecast(list) {
  const dailyMap = new Map();
  list.forEach(item => {
    const date = new Date(item.dt * 1000).toLocaleDateString('en-IN');
    if (!dailyMap.has(date)) {
      dailyMap.set(date, {
        dt: item.dt,
        temp_min: item.main.temp,
        temp_max: item.main.temp,
        icon: item.weather[0].icon,
        description: item.weather[0].description,
      });
    } else {
      const existing = dailyMap.get(date);
      existing.temp_min = Math.min(existing.temp_min, item.main.temp);
      existing.temp_max = Math.max(existing.temp_max, item.main.temp);
    }
  });
  return Array.from(dailyMap.values()).slice(0, 5);
}

// ---------- RENDER PAGES ----------
async function renderDashboard() {
  showLoader();
  pageContentDiv.innerHTML = '';
  try {
    const weather = await fetchWeather(currentCity);
    const forecastData = await fetchForecast(currentCity);
    const dailyForecast = processDailyForecast(forecastData.list);

    const isFavorite = favorites.includes(weather.name);
    const unitSymbol = unit === 'metric' ? '°C' : '°F';
    const windUnit = unit === 'metric' ? 'm/s' : 'mph';

    let html = `
      <div class="weather-current">
        <div class="city-header">
          <h2>${weather.name}, ${weather.sys.country}</h2>
          <button class="save-btn ${isFavorite ? 'active' : ''}" id="saveCityBtn" title="Save to favorites">
            <i class="${isFavorite ? 'fas' : 'far'} fa-heart"></i>
          </button>
        </div>
        <div class="weather-main">
          <div class="temp-large">${Math.round(weather.main.temp)}${unitSymbol}</div>
          <div class="weather-icon">
            <img src="https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png" alt="${weather.weather[0].description}">
          </div>
          <div class="condition">${weather.weather[0].description}</div>
        </div>
        <div class="weather-details">
          <div class="detail-item"><i class="fas fa-thermometer-half"></i> Feels like: ${Math.round(weather.main.feels_like)}${unitSymbol}</div>
          <div class="detail-item"><i class="fas fa-tint"></i> Humidity: ${weather.main.humidity}%</div>
          <div class="detail-item"><i class="fas fa-wind"></i> Wind: ${weather.wind.speed} ${windUnit}</div>
          <div class="detail-item"><i class="fas fa-compress-alt"></i> Pressure: ${weather.main.pressure} hPa</div>
        </div>
      </div>
      <h3>5-Day Forecast</h3>
      <div class="forecast-container">
    `;

    dailyForecast.forEach(day => {
      html += `
        <div class="forecast-card">
          <div class="forecast-day">${getDayName(day.dt)}</div>
          <div class="forecast-icon"><img src="https://openweathermap.org/img/wn/${day.icon}.png" alt=""></div>
          <div class="forecast-temp">
            <span class="max-temp">${Math.round(day.temp_max)}${unitSymbol}</span>
            <span class="min-temp">${Math.round(day.temp_min)}${unitSymbol}</span>
          </div>
        </div>
      `;
    });

    html += `</div>`;
    pageContentDiv.innerHTML = html;

    document.getElementById('saveCityBtn')?.addEventListener('click', () => {
      if (favorites.includes(weather.name)) favorites = favorites.filter(c => c !== weather.name);
      else favorites.push(weather.name);
      saveFavorites();
      renderDashboard();
    });

  } catch (error) {
    showError(error.message || 'Error loading weather');
  } finally {
    hideLoader();
  }
}

function renderForecast() { renderDashboard(); }

function renderSavedCities() {
  if (!favorites.length) {
    pageContentDiv.innerHTML = '<p>No saved cities yet. Click the heart icon on a city to save it.</p>';
    return;
  }

  let html = '<h3>Your Saved Cities</h3><div class="saved-cities-grid">';
  favorites.forEach(city => {
    html += `
      <div class="saved-city-card">
        <span>${city}</span>
        <div class="saved-city-actions">
          <button class="view-city" data-city="${city}"><i class="fas fa-eye"></i></button>
          <button class="remove-city" data-city="${city}"><i class="fas fa-trash"></i></button>
        </div>
      </div>
    `;
  });
  html += '</div>';
  pageContentDiv.innerHTML = html;

  document.querySelectorAll('.view-city').forEach(btn =>
    btn.addEventListener('click', e => { currentCity = e.currentTarget.dataset.city; setActivePage('dashboard'); renderDashboard(); })
  );
  document.querySelectorAll('.remove-city').forEach(btn =>
    btn.addEventListener('click', e => { favorites = favorites.filter(c => c !== e.currentTarget.dataset.city); saveFavorites(); renderSavedCities(); })
  );
}

function renderSettings() {
  pageContentDiv.innerHTML = `
    <div class="settings-card">
      <h3>Settings</h3>
      <div class="setting-item">
        <span><i class="fas fa-temperature-high"></i> Temperature Unit</span>
        <div class="unit-selector">
          <label><input type="radio" name="unit" value="metric" ${unit === 'metric' ? 'checked' : ''}> Celsius (°C)</label>
          <label><input type="radio" name="unit" value="imperial" ${unit === 'imperial' ? 'checked' : ''}> Fahrenheit (°F)</label>
        </div>
      </div>
      <div class="setting-item">
        <span><i class="fas fa-trash-alt"></i> Clear Saved Cities</span>
        <button class="danger-btn" id="clearFavoritesBtn">Clear All</button>
      </div>
      <div class="setting-item">
        <span><i class="fas fa-moon"></i> Dark Mode (also in profile)</span>
        <label class="switch">
          <input type="checkbox" id="settingsDarkMode" ${darkMode ? 'checked' : ''}>
          <span class="slider round"></span>
        </label>
      </div>
    </div>
  `;

  document.querySelectorAll('input[name="unit"]').forEach(radio =>
    radio.addEventListener('change', e => { unit = e.target.value; saveUnit(); if (activePage === 'dashboard' || activePage === 'forecast') renderDashboard(); })
  );
  document.getElementById('clearFavoritesBtn')?.addEventListener('click', () => { favorites = []; saveFavorites(); alert('All saved cities cleared.'); if (activePage === 'saved') renderSavedCities(); });
  document.getElementById('settingsDarkMode')?.addEventListener('click', e => { darkMode = e.target.checked; body.classList.toggle('dark-mode', darkMode); darkModeCheckbox.checked = darkMode; saveDarkMode(); });
}

// ---------- PAGE DISPATCH ----------
function renderPage() {
  switch (activePage) {
    case 'dashboard': renderDashboard(); break;
    case 'forecast': renderForecast(); break;
    case 'saved': renderSavedCities(); break;
    case 'settings': renderSettings(); break;
    default: renderDashboard();
  }
}

function setActivePage(page) {
  activePage = page;
  menuItems.forEach(item => item.classList.toggle('active', item.dataset.page === page));
  renderPage();
}

// ---------- SIDEBAR ----------
function toggleSidebar() {
  if (isMobile) sidebar.classList.toggle('mobile-visible');
  else { sidebarCollapsed = !sidebarCollapsed; sidebar.classList.toggle('collapsed', sidebarCollapsed); }
}

// ---------- EVENT LISTENERS ----------
searchForm.addEventListener('submit', e => { e.preventDefault(); const city = cityInput.value.trim(); if (city) { currentCity = city; setActivePage('dashboard'); } });
profileBtn.addEventListener('click', e => { e.stopPropagation(); dropdownMenu.classList.toggle('show'); });
window.addEventListener('click', () => dropdownMenu.classList.remove('show'));
darkModeCheckbox.addEventListener('change', e => { darkMode = e.target.checked; body.classList.toggle('dark-mode', darkMode); saveDarkMode(); });
document.getElementById('dropdownSettings').addEventListener('click', e => { e.preventDefault(); setActivePage('settings'); dropdownMenu.classList.remove('show'); });
document.getElementById('dropdownLogout').addEventListener('click', e => { e.preventDefault(); alert('Logged out (demo)'); });
menuItems.forEach(item => item.addEventListener('click', () => { setActivePage(item.dataset.page); if (isMobile) sidebar.classList.remove('mobile-visible'); }));
sidebarToggle.addEventListener('click', toggleSidebar);
window.addEventListener('resize', () => { isMobile = window.innerWidth <= 768; if (!isMobile) { sidebar.classList.remove('mobile-visible'); sidebar.classList.toggle('collapsed', sidebarCollapsed); } else sidebar.classList.remove('collapsed'); });

// ---------- INITIALIZE ----------
(async function init() {
  loadFavorites();
  loadUnit();
  loadDarkMode();
  setActivePage('dashboard');
})();