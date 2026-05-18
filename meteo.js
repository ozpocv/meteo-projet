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

// MODAL PRÉVISIONS
const forecastModal = document.getElementById('forecast-modal');
const forecastModalOverlay = document.getElementById('forecast-modal-overlay');
const forecastModalClose = document.getElementById('forecast-modal-close');
const forecastModalDate = document.getElementById('forecast-modal-date');
const forecastModalTitle = document.getElementById('forecast-modal-title');
const forecastModalIcon = document.getElementById('forecast-modal-icon');
const forecastModalTemp = document.getElementById('forecast-modal-temp');
const forecastModalDesc = document.getElementById('forecast-modal-desc');
const forecastModalFeels = document.getElementById('forecast-modal-feels');
const forecastModalRain = document.getElementById('forecast-modal-rain');
const forecastModalWind = document.getElementById('forecast-modal-wind');
const forecastModalSun = document.getElementById('forecast-modal-sun');

const historyPanel = document.getElementById('history-panel');
const historicalFactEl = document.getElementById('historical-fact');
const historyYearEl = document.getElementById('history-year');

const quotePanel = document.getElementById('quote-panel');
const quoteTextEl = document.getElementById('quote-text');
const quoteAuthorEl = document.getElementById('quote-author');

const moodPanel = document.getElementById('mood-panel');
const moodStep1 = document.getElementById('mood-step-1');
const moodStep2 = document.getElementById('mood-step-2');
const moodStep3 = document.getElementById('mood-step-3');
const moodBackBtn = document.getElementById('mood-back');
const activityBackBtn = document.getElementById('activity-back');
const activityList = document.getElementById('activity-list');
const placesList = document.getElementById('places-list');
const placesLabel = document.getElementById('places-label');

let currentHistoricalEvent = null;
let forecastDailyData = null;
let currentQuote = null;
let currentMood = null;

const WEATHER_MAP = {
  0: ['Ensoleillé', '01d'],
  1: ['Principalement dégagé', '02d'],
  2: ['Partiellement nuageux', '03d'],
  3: ['Nuageux', '04d'],
  45: ['Brouillard', '50d'],
  48: ['Brouillard givrant', '50d'],
  51: ['Bruine légère', '10d'],
  53: ['Bruine modérée', '10d'],
  55: ['Bruine dense', '10d'],
  61: ['Pluie faible', '10d'],
  63: ['Pluie modérée', '10d'],
  65: ['Pluie forte', '10d'],
  71: ['Neige faible', '13d'],
  73: ['Neige modérée', '13d'],
  75: ['Neige forte', '13d'],
  80: ['Averses faibles', '10d'],
  81: ['Averses modérées', '10d'],
  82: ['Averses fortes', '10d'],
  95: ['Orage', '11d'],
  96: ['Orage avec légère grêle', '11d'],
  99: ['Orage avec forte grêle', '11d']
};

const FALLBACK_QUOTES = [
  { q: "La vie, c'est comme une bicyclette, il faut avancer pour ne pas perdre l'équilibre.", a: 'Albert Einstein' },
  { q: "Le seul moyen de faire du bon travail est d'aimer ce que vous faites.", a: 'Steve Jobs' },
  { q: "L'imagination est plus importante que le savoir.", a: 'Albert Einstein' },
  { q: 'Soyez le changement que vous voulez voir dans le monde.', a: 'Mahatma Gandhi' },
  { q: "Il n'y a pas de vent favorable pour celui qui ne sait pas où il va.", a: 'Sénèque' },
  { q: "La connaissance s'acquiert par l'expérience, tout le reste n'est que de l'information.", a: 'Albert Einstein' },
  { q: 'Celui qui déplace des montagnes commence par enlever les petites pierres.', a: 'Confucius' },
  { q: "Le secret pour aller de l'avant, c'est de commencer.", a: 'Mark Twain' }
];

const moodToActivities = {
  joyeux: ['Sortir au bar', 'Restaurant sympa', 'Concert / soirée'],
  chill: ['Café tranquille', 'Cinéma', 'Parc / balade'],
  fatigue: ['Spa / détente', 'Café calme', 'Livres / librairie'],
  sportif: ['Salle de sport', 'Piscine', 'Parc pour courir']
};

const activityToPlaceType = {
  'Sortir au bar': 'catering.bar',
  'Restaurant sympa': 'catering.restaurant',
  'Concert / soirée': 'entertainment.cinema',
  'Café tranquille': 'catering.cafe',
  'Cinéma': 'entertainment.cinema',
  'Parc / balade': 'leisure.park',
  'Spa / détente': 'leisure.spa',
  'Café calme': 'catering.cafe',
  'Livres / librairie': 'commercial.books',
  'Salle de sport': 'sport.sports_centre',
  'Piscine': 'sport.swimming_pool',
  'Parc pour courir': 'leisure.park'
};

const getWeatherLabel = code => WEATHER_MAP[code]?.[0] ?? 'Temps variable';
const getWeatherIcon = code => WEATHER_MAP[code]?.[1] ?? '03d';

const hide = el => el?.classList.add('hidden');
const show = el => el?.classList.remove('hidden');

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

historyPanel?.addEventListener('click', async () => {
  const opened = togglePanel(historyPanel);
  if (!opened) return;

  if (!currentHistoricalEvent) {
    if (historicalFactEl) historicalFactEl.textContent = 'Chargement...';
    if (historyYearEl) historyYearEl.textContent = '';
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
      : { event: 'Aucun événement historique trouvé pour ce jour.', year: '' };
  } catch (error) {
    console.error('Erreur loadHistoricalFact :', error);
    currentHistoricalEvent = { event: "Impossible de charger l'histoire du jour.", year: '' };
  }

  if (historicalFactEl) historicalFactEl.textContent = currentHistoricalEvent.event;
  if (historyYearEl) historyYearEl.textContent = currentHistoricalEvent.year ? `(${currentHistoricalEvent.year})` : '';
}

quotePanel?.addEventListener('click', async () => {
  const opened = togglePanel(quotePanel);
  if (!opened) return;

  if (!currentQuote) {
    if (quoteTextEl) quoteTextEl.textContent = 'Chargement...';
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
  if (quoteTextEl) quoteTextEl.textContent = `"${currentQuote.q}"`;
  if (quoteAuthorEl) quoteAuthorEl.textContent = `— ${currentQuote.a}`;
}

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
  if (placesList) placesList.innerHTML = '';
  if (placesLabel) placesLabel.textContent = 'Meilleures adresses';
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

      const activity = btn.dataset.activity;
      const placeType = activityToPlaceType[activity] || 'point_of_interest';

      if (placesLabel) placesLabel.textContent = `Lieux pour : ${activity}`;
      if (placesList) placesList.innerHTML = '<p class="places-loading">Recherche des adresses...</p>';

      hide(moodStep2);
      show(moodStep3);

      if (!navigator.geolocation) {
        if (placesList) placesList.innerHTML = '<p class="places-loading">Géolocalisation non supportée.</p>';
        return;
      }

      navigator.geolocation.getCurrentPosition(
        ({ coords }) => getPlacesByActivity(coords.latitude, coords.longitude, placeType, activity),
        () => {
          if (placesList) placesList.innerHTML = '<p class="places-loading">Impossible de récupérer votre position.</p>';
        }
      );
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
    console.error('Erreur getPlacesByActivity :', error);
    if (placesLabel) placesLabel.textContent = `Lieux pour : ${label}`;
    if (placesList) placesList.innerHTML = '<p class="places-loading">Impossible de charger les lieux.</p>';
  }
}

function renderPlaces(places, userLat, userLon, label) {
  if (placesLabel) placesLabel.textContent = `Lieux pour : ${label}`;

  if (!Array.isArray(places) || !places.length) {
    if (placesList) placesList.innerHTML = '<p class="places-loading">Aucun lieu trouvé.</p>';
    return;
  }

  placesList.innerHTML = places.map((place, i) => {
    const name = place.name || 'Lieu';
    const address = place.address || place.vicinity || '';
    const rating = place.rating ? `${place.rating} ★` : '';
    const lat = place.lat || place.geometry?.location?.lat;
    const lng = place.lng || place.geometry?.location?.lng;

    return `
      <div class="place-card">
        <div class="place-main">
          <strong>${i + 1}. ${name}</strong>
          ${rating ? `<span class="place-rating">${rating}</span>` : ''}
        </div>
        ${address ? `<div class="place-address">${address}</div>` : ''}
        ${lat && lng ? `<button type="button" class="place-directions-btn" data-lat="${lat}" data-lng="${lng}">Itinéraire →</button>` : ''}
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

function openForecastModal(index) {
  if (!forecastDailyData || !forecastModal) return;

  const d = forecastDailyData;
  const code = d.weather_code[index];

  forecastModalDate.textContent = new Date(d.time[index]).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  forecastModalTitle.textContent = getWeatherLabel(code);
  forecastModalIcon.src = `https://openweathermap.org/img/wn/${getWeatherIcon(code)}@2x.png`;
  forecastModalIcon.alt = getWeatherLabel(code);
  forecastModalTemp.textContent = `${Math.round(d.temperature_2m_max[index])}° / ${Math.round(d.temperature_2m_min[index])}°`;
  forecastModalDesc.textContent = getWeatherLabel(code);

  const aMax = d.apparent_temperature_max?.[index];
  const aMin = d.apparent_temperature_min?.[index];
  forecastModalFeels.textContent = aMax != null && aMin != null ? `${Math.round(aMax)}° / ${Math.round(aMin)}°` : '--';

  const rain = d.precipitation_probability_max?.[index];
  forecastModalRain.textContent = rain != null ? `${Math.round(rain)}%` : '--';

  const w = d.wind_speed_10m_max?.[index];
  forecastModalWind.textContent = w != null ? `${Math.round(w)} km/h` : '--';

  const sr = d.sunrise?.[index];
  const ss = d.sunset?.[index];
  const fmt = t => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  forecastModalSun.textContent = sr && ss ? `${fmt(sr)} / ${fmt(ss)}` : '--';

  forecastModal.classList.remove('hidden');
  requestAnimationFrame(() => forecastModal.classList.add('visible'));
}

function closeForecastModal() {
  if (!forecastModal) return;

  forecastModal.classList.remove('visible');
  forecastModal.addEventListener('transitionend', () => forecastModal.classList.add('hidden'), { once: true });
}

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
    console.error('Erreur getWeatherByCity :', error);
    showError('Ville non trouvée. Veuillez réessayer.');
  }
}

async function getWeatherByCoords(lat, lon) {
  try {
    const params = new URLSearchParams({
      lat: String(lat),
      lon: String(lon)
    });

    const res = await fetch(
      `http://localhost:4000/api/weather/coords?${params.toString()}`
    );

    console.log('status', res.status);

    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      console.error('Réponse backend /api/weather/coords :', res.status, errData);
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();

    displayWeather(data);
    await get7DayForecast(lat, lon);

  } catch (error) {
    console.error('Erreur getWeatherByCoords :', error);
    showError('Impossible de récupérer la météo pour votre position.');
  }
}

async function get7DayForecast(lat, lon) {
  if (!forecastContainer) return;

  forecastContainer.innerHTML = '<p style="color:var(--muted);font-size:0.88rem;padding:8px 0;">Chargement des prévisions...</p>';

  try {
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset',
      timezone: 'auto',
      forecast_days: '7'
    });

    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    forecastDailyData = data.daily;
    display7DayForecast(forecastDailyData);
  } catch (error) {
    console.error('Erreur get7DayForecast :', error);
    forecastContainer.innerHTML = '<p style="color:var(--muted);font-size:0.88rem;">Impossible de charger les prévisions.</p>';
  }
}

function display7DayForecast(daily) {
  if (!forecastContainer || !daily?.time) return;

  forecastContainer.innerHTML = daily.time.map((date, i) => `
    <button type="button" class="forecast-card" data-index="${i}">
      <p class="forecast-day">${new Date(date).toLocaleDateString('fr-FR', { weekday: 'short' })}</p>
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
    showError('Données météo invalides.');
    return;
  }

  errorMessage.classList.add('hidden');
  weatherContainer.classList.remove('hidden');

  cityName.textContent = `${data.name}, ${data.sys.country}`;
  dateElement.textContent = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  weatherIcon.alt = data.weather[0].description;
  temp.textContent = Math.round(data.main.temp);
  description.textContent = data.weather[0].description;
  feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
  humidity.textContent = `${data.main.humidity}%`;
  wind.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
  pressure.textContent = `${data.main.pressure} hPa`;
}

function showError(message) {
  weatherContainer?.classList.add('hidden');

  if (!errorMessage) return;
  errorMessage.textContent = message;
  errorMessage.classList.remove('hidden');
}

function getLocation() {
  if (!navigator.geolocation) {
    showError("La géolocalisation n'est pas supportée par votre navigateur.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    ({ coords }) => getWeatherByCoords(coords.latitude, coords.longitude),
    error => {
      const messages = {
        1: "Vous avez refusé l'accès à votre position.",
        2: 'Position indisponible.',
        3: 'La demande a expiré.'
      };

      showError(messages[error.code] || "Impossible d'obtenir votre position.");
    }
  );
}

forecastModalClose?.addEventListener('click', closeForecastModal);
forecastModalOverlay?.addEventListener('click', closeForecastModal);

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeForecastModal();
});

window.addEventListener('DOMContentLoaded', () => {
  [historyPanel, quotePanel, moodPanel].forEach(stopPropagationOnBody);
  setupForecastCarousel();
  closeAllPanels();
  resetMoodSteps();
  getLocation();
});