const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const weatherContainer = document.getElementById('weather-container');
const errorMessage = document.getElementById('error-message');
const cityName = document.getElementById('city-name');
const dateElement = document.getElementById('date');
const weatherIcon = document.getElementById('weather-icon');
const temp = document.getElementById('temp');
const description = document.getElementById('description');
const feelsLike = document.getElementById('feels-like');
const humidity = document.getElementById('humidity');
const wind = document.getElementById('wind');
const pressure = document.getElementById('pressure');
const forecastContainer = document.getElementById('forecast-7days');
const forecastPrevBtn = document.getElementById('forecast-prev');
const forecastNextBtn = document.getElementById('forecast-next');

// FORECAST MODAL
const forecastModal        = document.getElementById('forecast-modal');
const forecastModalOverlay = document.getElementById('forecast-modal-overlay');
const forecastModalClose   = document.getElementById('forecast-modal-close');
const forecastModalDate    = document.getElementById('forecast-modal-date');
const forecastModalTitle   = document.getElementById('forecast-modal-title');
const forecastModalIcon    = document.getElementById('forecast-modal-icon');
const forecastModalTemp    = document.getElementById('forecast-modal-temp');
const forecastModalDesc    = document.getElementById('forecast-modal-desc');
const forecastModalFeels   = document.getElementById('forecast-modal-feels');
const forecastModalRain    = document.getElementById('forecast-modal-rain');
const forecastModalWind    = document.getElementById('forecast-modal-wind');
const forecastModalSun     = document.getElementById('forecast-modal-sun');

const historyPanel     = document.getElementById('history-panel');
const historicalFactEl = document.getElementById('historical-fact');
const historyYearEl    = document.getElementById('history-year');

const quotePanel    = document.getElementById('quote-panel');
const quoteTextEl   = document.getElementById('quote-text');
const quoteAuthorEl = document.getElementById('quote-author');

const moodPanel       = document.getElementById('mood-panel');
const moodStep1       = document.getElementById('mood-step-1');
const moodStep2       = document.getElementById('mood-step-2');
const moodStep3       = document.getElementById('mood-step-3');
const moodBackBtn     = document.getElementById('mood-back');
const activityBackBtn = document.getElementById('activity-back');
const activityList    = document.getElementById('activity-list');
const placesList      = document.getElementById('places-list');
const placesLabel     = document.getElementById('places-label');

// ─── STATE ────────────────────────────────────────────────────────────────────
let currentHistoricalEvent = null;
let forecastDailyData      = null;
let currentQuote           = null;
let currentMood            = null;
let currentCoords          = { lat: null, lon: null };

// ─── WEATHER MAP ──────────────────────────────────────────────────────────────
const WEATHER_MAP = {
  0:  ['Sunny',                   '01d'],
  1:  ['Mainly clear',            '02d'],
  2:  ['Partly cloudy',           '03d'],
  3:  ['Overcast',                '04d'],
  45: ['Fog',                     '50d'],
  48: ['Freezing fog',            '50d'],
  51: ['Light drizzle',           '10d'],
  53: ['Moderate drizzle',        '10d'],
  55: ['Dense drizzle',           '10d'],
  61: ['Light rain',              '10d'],
  63: ['Moderate rain',           '10d'],
  65: ['Heavy rain',              '10d'],
  71: ['Light snow',              '13d'],
  73: ['Moderate snow',           '13d'],
  75: ['Heavy snow',              '13d'],
  80: ['Light showers',           '10d'],
  81: ['Moderate showers',        '10d'],
  82: ['Heavy showers',           '10d'],
  95: ['Thunderstorm',            '11d'],
  96: ['Thunderstorm with hail',  '11d'],
  99: ['Thunderstorm with heavy hail', '11d']
};

const FALLBACK_QUOTES = [
  { q: "Life is like riding a bicycle. To keep your balance, you must keep moving.", a: 'Albert Einstein' },
  { q: "The only way to do great work is to love what you do.", a: 'Steve Jobs' },
  { q: "Imagination is more important than knowledge.", a: 'Albert Einstein' },
  { q: "Be the change you wish to see in the world.", a: 'Mahatma Gandhi' },
  { q: "There is no favorable wind for the sailor who doesn't know where to go.", a: 'Seneca' },
  { q: "Knowledge is acquired through experience, everything else is just information.", a: 'Albert Einstein' },
  { q: "The man who moves a mountain begins by carrying away small stones.", a: 'Confucius' },
  { q: "The secret of getting ahead is getting started.", a: 'Mark Twain' }
];

const moodToActivities = {
  happy:  ['Go to a bar', 'Go to a restaurant', 'Go to a concert'],
  chill:  ['Go to a cafe', 'Go to a movie theater', 'Go for a walk in the park'],
  tired:  ['Go to a spa', 'Go to a quiet cafe', 'Go to a bookstore'],
  sporty: ['Go to the gym', 'Go to the pool', 'Go for a run in the park']
};

const activityToPlaceType = {
  'Go to a bar':                 'catering.bar',
  'Go to a restaurant':          'catering.restaurant',
  'Go to a concert':             'entertainment.cinema',
  'Go to a cafe':                'catering.cafe',
  'Go to a movie theater':       'entertainment.cinema',
  'Go for a walk in the park':   'leisure.park',
  'Go to a spa':                 'leisure.spa',
  'Go to a quiet cafe':          'catering.cafe',
  'Go to a bookstore':           'commercial.books',
  'Go to the gym':               'sport.sports_centre',
  'Go to the pool':              'sport.swimming_pool',
  'Go for a run in the park':    'leisure.park'
};

const getWeatherLabel = code => WEATHER_MAP[code]?.[0] ?? 'Variable weather';
const getWeatherIcon  = code => WEATHER_MAP[code]?.[1] ?? '03d';

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const hide = el => el?.classList.add('hidden');
const show = el => el?.classList.remove('hidden');

// ─── PANELS ───────────────────────────────────────────────────────────────────
const ALL_PANELS = [historyPanel, quotePanel, moodPanel];

function isPanelOpen(panel) {
  return panel?.classList.contains('panel-open');
}

function openPanel(panel) {
  panel.classList.add('panel-open');
  panel.setAttribute('aria-expanded', 'true');
}

function closePanel(panel) {
  panel?.classList.remove('panel-open');
  panel?.setAttribute('aria-expanded', 'false');
}

function closeAllPanels() {
  ALL_PANELS.forEach(closePanel);
}

function togglePanel(panel) {
  const wasOpen = isPanelOpen(panel);
  closeAllPanels();
  if (!wasOpen) {
    openPanel(panel);
    return true;
  }
  return false;
}

function stopPropagationOnBody(panel) {
  panel.querySelector('.panel-body')?.addEventListener('click', e => e.stopPropagation());
}

// ─── HISTORICAL FACT ──────────────────────────────────────────────────────────
historyPanel?.addEventListener('click', async () => {
  const opened = togglePanel(historyPanel);
  if (!opened) return;

  if (!currentHistoricalEvent) {
    if (historicalFactEl) historicalFactEl.textContent = 'Loading...';
    if (historyYearEl)    historyYearEl.textContent    = '';
    await loadHistoricalFact();
  }
});

historyPanel?.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    historyPanel.click();
  }
});

async function loadHistoricalFact() {
  try {
    const res = await fetch('/api/history');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    currentHistoricalEvent = data?.event
      ? data
      : { event: 'No historical event found for today.', year: '' };
  } catch (error) {
    console.error('Error loadHistoricalFact:', error);
    currentHistoricalEvent = { event: "Unable to load today's historical fact.", year: '' };
  }

  if (historicalFactEl) historicalFactEl.textContent = currentHistoricalEvent.event;
  if (historyYearEl)    historyYearEl.textContent    = currentHistoricalEvent.year ? `(${currentHistoricalEvent.year})` : '';
}

// ─── QUOTE OF THE DAY ─────────────────────────────────────────────────────────
quotePanel?.addEventListener('click', async () => {
  const opened = togglePanel(quotePanel);
  if (!opened) return;

  if (!currentQuote) {
    if (quoteTextEl)   quoteTextEl.textContent   = 'Loading...';
    if (quoteAuthorEl) quoteAuthorEl.textContent = '';
    await loadQuote();
  } else {
    renderQuote();
  }
});

quotePanel?.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    quotePanel.click();
  }
});

async function loadQuote() {
  try {
    const res = await fetch('https://api.quotable.io/random');
    if (!res.ok) throw new Error();
    const data = await res.json();
    currentQuote = { q: data.content, a: data.author };
  } catch {
    currentQuote = FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)];
  }
  renderQuote();
}

function renderQuote() {
  if (quoteTextEl)   quoteTextEl.textContent   = `"${currentQuote.q}"`;
  if (quoteAuthorEl) quoteAuthorEl.textContent = `— ${currentQuote.a}`;
}

// ─── MOOD OF THE DAY ──────────────────────────────────────────────────────────
moodPanel?.addEventListener('click', () => {
  const opened = togglePanel(moodPanel);
  if (!opened) return;
  resetMoodSteps();
});

moodPanel?.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    moodPanel.click();
  }
});

function resetMoodSteps() {
  show(moodStep1);
  hide(moodStep2);
  hide(moodStep3);
  if (activityList) activityList.innerHTML = '';
  if (placesList)   placesList.innerHTML   = '';
  if (placesLabel)  placesLabel.textContent = 'Best places nearby';
}

moodStep1?.querySelectorAll('.mood-item').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    currentMood = btn.dataset.mood;
    renderActivities(currentMood);
  });
});

function renderActivities(mood) {
  const activities = moodToActivities[mood] || [];
  if (!activityList) return;

  activityList.innerHTML = activities
    .map(a => `<button type="button" class="activity-item" data-activity="${a}">${a}</button>`)
    .join('');

  activityList.querySelectorAll('.activity-item').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();

      const activity  = btn.dataset.activity;
      const placeType = activityToPlaceType[activity] || 'point_of_interest';

      if (placesLabel) placesLabel.textContent = `Places for: ${activity}`;
      if (placesList)  placesList.innerHTML    = '<p class="places-loading">Searching for places...</p>';

      hide(moodStep2);
      show(moodStep3);

      if (currentCoords.lat && currentCoords.lon) {
        getPlacesByActivity(currentCoords.lat, currentCoords.lon, placeType, activity);
      } else if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          ({ coords }) => getPlacesByActivity(coords.latitude, coords.longitude, placeType, activity),
          () => { if (placesList) placesList.innerHTML = '<p class="places-loading">Unable to retrieve your location.</p>'; }
        );
      } else {
        if (placesList) placesList.innerHTML = '<p class="places-loading">Geolocation is not supported.</p>';
      }
    });
  });

  hide(moodStep1);
  show(moodStep2);
  hide(moodStep3);
}

moodBackBtn?.addEventListener('click', e => {
  e.stopPropagation();
  hide(moodStep2);
  hide(moodStep3);
  show(moodStep1);
});

activityBackBtn?.addEventListener('click', e => {
  e.stopPropagation();
  hide(moodStep3);
  show(moodStep2);
});

async function getPlacesByActivity(lat, lon, placeType, label) {
  try {
    const params = new URLSearchParams({
      lat: String(lat),
      lng: String(lon),
      type: placeType
    });

    const res = await fetch(`/api/places?${params.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    renderPlaces(data, lat, lon, label);
  } catch (error) {
    console.error('Error getPlacesByActivity:', error);
    if (placesLabel) placesLabel.textContent = `Places for: ${label}`;
    if (placesList)  placesList.innerHTML    = '<p class="places-loading">Unable to load places.</p>';
  }
}

function renderPlaces(places, userLat, userLon, label) {
  if (placesLabel) placesLabel.textContent = `Places for: ${label}`;

  if (!Array.isArray(places) || !places.length) {
    if (placesList) placesList.innerHTML = '<p class="places-loading">No places found.</p>';
    return;
  }

  placesList.innerHTML = places.map((place, i) => {
    const name    = place.name || 'Place';
    const address = place.address || place.vicinity || '';
    const rating  = place.rating ? `${place.rating} ★` : '';
    const lat     = place.lat || place.geometry?.location?.lat;
    const lng     = place.lng || place.geometry?.location?.lng;

    return `
      <div class="place-card">
        <div class="place-main">
          <strong>${i + 1}. ${name}</strong>
          ${rating ? `<span class="place-rating">${rating}</span>` : ''}
        </div>
        ${address ? `<div class="place-address">${address}</div>` : ''}
        ${lat && lng ? `<button type="button" class="place-directions-btn" data-lat="${lat}" data-lng="${lng}">Directions →</button>` : ''}
      </div>`;
  }).join('');

  placesList.querySelectorAll('.place-directions-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(`${userLat},${userLon}`)}&destination=${encodeURIComponent(`${btn.dataset.lat},${btn.dataset.lng}`)}&travelmode=walking`;
      window.open(url, '_blank');
    });
  });
}

// ─── FORECAST CAROUSEL ────────────────────────────────────────────────────────
function getForecastScrollAmount() {
  if (!forecastContainer) return 0;
  const firstCard = forecastContainer.querySelector('.forecast-card');
  if (!firstCard) return forecastContainer.clientWidth * 0.8;
  const gap = parseFloat(window.getComputedStyle(forecastContainer).columnGap || '10');
  return firstCard.offsetWidth + gap;
}

function setupForecastCarousel() {
  forecastPrevBtn?.addEventListener('click', () =>
    forecastContainer?.scrollBy({ left: -getForecastScrollAmount(), behavior: 'smooth' })
  );
  forecastNextBtn?.addEventListener('click', () =>
    forecastContainer?.scrollBy({ left: getForecastScrollAmount(), behavior: 'smooth' })
  );
}

// ─── FORECAST MODAL ───────────────────────────────────────────────────────────
function openForecastModal(index) {
  if (!forecastDailyData || !forecastModal) return;

  const d    = forecastDailyData;
  const code = d.weather_code[index];

  forecastModalDate.textContent  = new Date(d.time[index]).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  forecastModalTitle.textContent = getWeatherLabel(code);
  forecastModalIcon.src          = `https://openweathermap.org/img/wn/${getWeatherIcon(code)}@2x.png`;
  forecastModalIcon.alt          = getWeatherLabel(code);
  forecastModalTemp.textContent  = `${Math.round(d.temperature_2m_max[index])}° / ${Math.round(d.temperature_2m_min[index])}°`;
  forecastModalDesc.textContent  = getWeatherLabel(code);

  const aMax = d.apparent_temperature_max?.[index];
  const aMin = d.apparent_temperature_min?.[index];
  forecastModalFeels.textContent = aMax != null && aMin != null ? `${Math.round(aMax)}° / ${Math.round(aMin)}°` : '--';

  const rain = d.precipitation_probability_max?.[index];
  forecastModalRain.textContent = rain != null ? `${Math.round(rain)}%` : '--';

  const w = d.wind_speed_10m_max?.[index];
  forecastModalWind.textContent = w != null ? `${Math.round(w)} km/h` : '--';

  const sr  = d.sunrise?.[index];
  const ss  = d.sunset?.[index];
  const fmt = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  forecastModalSun.textContent = sr && ss ? `${fmt(sr)} / ${fmt(ss)}` : '--';

  forecastModal.classList.remove('hidden');
  requestAnimationFrame(() => forecastModal.classList.add('visible'));
}

function closeForecastModal() {
  if (!forecastModal) return;
  forecastModal.classList.remove('visible');
  forecastModal.addEventListener('transitionend', () => forecastModal.classList.add('hidden'), { once: true });
}

// ─── WEATHER FETCH ────────────────────────────────────────────────────────────
searchBtn?.addEventListener('click', () => {
  const city = cityInput?.value.trim();
  if (city) getWeatherByCity(city);
});

cityInput?.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    const city = cityInput.value.trim();
    if (city) getWeatherByCity(city);
  }
});

async function getWeatherByCity(city) {
  try {
    const res = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(errData?.error || `HTTP ${res.status}`);
    }
    const data = await res.json();
    displayWeather(data);
    if (data.coord?.lat && data.coord?.lon) {
      await get7DayForecast(data.coord.lat, data.coord.lon);
    }
  } catch (error) {
    console.error('Error getWeatherByCity:', error);
    showError('City not found. Please try again.');
  }
}

async function getWeatherByCoords(lat, lon) {
  try {
    currentCoords.lat = lat;
    currentCoords.lon = lon;

    const params = new URLSearchParams({ lat: String(lat), lon: String(lon) });
    const res    = await fetch(`/api/weather/coords?${params.toString()}`);

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    displayWeather(data);
    await get7DayForecast(lat, lon);

  } catch (error) {
    console.error('Error getWeatherByCoords:', error);
    showError('Unable to retrieve weather for your location.');
  }
}

async function get7DayForecast(lat, lon) {
  if (!forecastContainer) return;
  forecastContainer.innerHTML = '<p style="color:var(--muted);font-size:0.88rem;padding:8px 0;">Loading forecast...</p>';

  try {
    const params = new URLSearchParams({
      latitude:     String(lat),
      longitude:    String(lon),
      daily:        'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset',
      timezone:     'auto',
      forecast_days: '7'
    });

    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    forecastDailyData = data.daily;
    display7DayForecast(forecastDailyData);
  } catch (error) {
    console.error('Error get7DayForecast:', error);
    forecastContainer.innerHTML = '<p style="color:var(--muted);font-size:0.88rem;">Unable to load forecast.</p>';
  }
}

function display7DayForecast(daily) {
  if (!forecastContainer || !daily?.time) return;

  forecastContainer.innerHTML = daily.time.map((date, i) => `
    <button type="button" class="forecast-card" data-index="${i}">
      <p class="forecast-day">${new Date(date).toLocaleDateString('en-GB', { weekday: 'short' })}</p>
      <p class="forecast-temp">${Math.round(daily.temperature_2m_max[i])}° / ${Math.round(daily.temperature_2m_min[i])}°</p>
      <p class="forecast-desc">${getWeatherLabel(daily.weather_code[i])}</p>
    </button>
  `).join('');

  forecastContainer.querySelectorAll('.forecast-card').forEach(card =>
    card.addEventListener('click', () => openForecastModal(Number(card.dataset.index)))
  );
}

function displayWeather(data) {
  if (!data?.weather?.[0] || !data?.main || !data?.wind || !data?.sys) {
    showError('Invalid weather data.');
    return;
  }

  errorMessage.classList.add('hidden');
  weatherContainer.classList.remove('hidden');

  cityName.textContent    = `${data.name}, ${data.sys.country}`;
  dateElement.textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  weatherIcon.src         = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  weatherIcon.alt         = data.weather[0].description;
  temp.textContent        = Math.round(data.main.temp);
  description.textContent = data.weather[0].description;
  feelsLike.textContent   = `${Math.round(data.main.feels_like)}°C`;
  humidity.textContent    = `${data.main.humidity}%`;
  wind.textContent        = `${Math.round(data.wind.speed * 3.6)} km/h`;
  pressure.textContent    = `${data.main.pressure} hPa`;

  currentCoords.lat = data.coord.lat;
  currentCoords.lon = data.coord.lon;

  currentMood = null;
  resetMoodSteps();
  closePanel(moodPanel);
}

function showError(message) {
  weatherContainer?.classList.add('hidden');
  if (!errorMessage) return;
  errorMessage.textContent = message;
  errorMessage.classList.remove('hidden');
}

function getLocation() {
  if (!navigator.geolocation) {
    showError('Geolocation is not supported by your browser.');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => getWeatherByCoords(coords.latitude, coords.longitude),
    error => {
      const messages = {
        1: 'You denied access to your location.',
        2: 'Location unavailable.',
        3: 'The request timed out.'
      };
      showError(messages[error.code] || 'Unable to get your location.');
    }
  );
}

// ─── GLOBAL EVENTS ────────────────────────────────────────────────────────────
forecastModalClose?.addEventListener('click', closeForecastModal);
forecastModalOverlay?.addEventListener('click', closeForecastModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeForecastModal(); });

// ─── INIT ─────────────────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  [historyPanel, quotePanel, moodPanel].forEach(stopPropagationOnBody);
  setupForecastCarousel();
  closeAllPanels();
  resetMoodSteps();
  getLocation();
});