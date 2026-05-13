const API_KEY = '817ffd2e4666a0e8108ee4b310b3bef8';
const HISTORY_API_KEY = '9Nqu1/IFv2BLxyZSiZF2HA==yDfcRF9mF9e1G61x';

// DOM
const cityInput        = document.getElementById('city-input');
const searchBtn        = document.getElementById('search-btn');
const weatherContainer = document.getElementById('weather-container');
const errorMessage     = document.getElementById('error-message');
const cityName         = document.getElementById('city-name');
const dateElement      = document.getElementById('date');
const weatherIcon      = document.getElementById('weather-icon');
const temp             = document.getElementById('temp');
const description      = document.getElementById('description');
const feelsLike        = document.getElementById('feels-like');
const humidity         = document.getElementById('humidity');
const wind             = document.getElementById('wind');
const pressure         = document.getElementById('pressure');
const forecastContainer = document.getElementById('forecast-7days');
const forecastPrevBtn  = document.getElementById('forecast-prev');
const forecastNextBtn  = document.getElementById('forecast-next');

// Modal prévisions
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

// Histoire
const historyBtn      = document.getElementById('history-btn');
const historyBox      = document.getElementById('history-section');
const historicalFactEl = document.getElementById('historical-fact');
const historyYearEl   = document.getElementById('history-year');

// Humeur
const moodBtn          = document.getElementById('mood-btn');
const moodContainer    = document.getElementById('mood-container');
const activityContainer = document.getElementById('activity-container');
const placesContainer  = document.getElementById('places-container');

let currentHistoricalEvent = null;
let forecastDailyData = null;


// ─── MÉTÉO MAP (label + icône fusionnés) ────────────────────────────────────

const WEATHER_MAP = {
  0:  ['Ensoleillé',               '01d'],
  1:  ['Principalement dégagé',    '02d'],
  2:  ['Partiellement nuageux',    '03d'],
  3:  ['Nuageux',                  '04d'],
  45: ['Brouillard',               '50d'],
  48: ['Brouillard givrant',       '50d'],
  51: ['Bruine légère',            '10d'],
  53: ['Bruine modérée',           '10d'],
  55: ['Bruine dense',             '10d'],
  61: ['Pluie faible',             '10d'],
  63: ['Pluie modérée',            '10d'],
  65: ['Pluie forte',              '10d'],
  71: ['Neige faible',             '13d'],
  73: ['Neige modérée',            '13d'],
  75: ['Neige forte',              '13d'],
  80: ['Averses faibles',          '10d'],
  81: ['Averses modérées',         '10d'],
  82: ['Averses fortes',           '10d'],
  95: ['Orage',                    '11d'],
  96: ['Orage avec légère grêle',  '11d'],
  99: ['Orage avec forte grêle',   '11d'],
};

const getWeatherLabel = code => WEATHER_MAP[code]?.[0] ?? 'Temps variable';
const getWeatherIcon  = code => WEATHER_MAP[code]?.[1] ?? '03d';


// ─── HUMEUR → ACTIVITÉS → LIEUX ─────────────────────────────────────────────

const moodToActivities = {
  joyeux:  ['Sortir au bar', 'Restaurant sympa', 'Concert / soirée'],
  chill:   ['Café tranquille', 'Cinéma', 'Parc / balade'],
  fatigue: ['Spa / détente', 'Café calme', 'Livres / librairie'],
  sportif: ['Salle de sport', 'Piscine', 'Parc pour courir'],
};

const activityToPlaceType = {
  'Sortir au bar':      'catering.bar',
  'Restaurant sympa':   'catering.restaurant',
  'Concert / soirée':   'entertainment.cinema',
  'Café tranquille':    'catering.cafe',
  'Cinéma':             'entertainment.cinema',
  'Parc / balade':      'leisure.park',
  'Spa / détente':      'leisure.spa',
  'Café calme':         'catering.cafe',
  'Livres / librairie': 'commercial.books',
  'Salle de sport':     'sport.sports_centre',
  'Piscine':            'sport.swimming_pool',
  'Parc pour courir':   'leisure.park',
};

function renderMoods() {
  if (!moodContainer || !activityContainer || !placesContainer) return;
  placesContainer.innerHTML = '';
  activityContainer.innerHTML = '';

  moodContainer.innerHTML = `
    <h3>De quelle humeur es-tu aujourd'hui ?</h3>
    <div class="mood-list">
      <button class="mood-item" data-mood="joyeux">😄 Joyeuse</button>
      <button class="mood-item" data-mood="chill">😌 Chill</button>
      <button class="mood-item" data-mood="fatigue">🥱 Fatiguée</button>
      <button class="mood-item" data-mood="sportif">💪 Sportive</button>
    </div>
  `;

  moodContainer.querySelectorAll('.mood-item').forEach(btn =>
    btn.addEventListener('click', () => renderActivities(btn.dataset.mood))
  );
}

function renderActivities(mood) {
  if (!activityContainer || !placesContainer) return;
  placesContainer.innerHTML = '';

  const activities = moodToActivities[mood] || [];
  if (!activities.length) {
    activityContainer.innerHTML = '<p>Aucune activité pour cette humeur.</p>';
    return;
  }

  activityContainer.innerHTML = `
    <h3>Que veux-tu faire ?</h3>
    <div class="activity-list">
      ${activities.map(a => `<button class="activity-item" data-activity="${a}">${a}</button>`).join('')}
    </div>
  `;

  activityContainer.querySelectorAll('.activity-item').forEach(btn =>
    btn.addEventListener('click', () => {
      const placeType = activityToPlaceType[btn.dataset.activity] || 'point_of_interest';
      if (!navigator.geolocation) {
        showError("La géolocalisation n'est pas supportée par votre navigateur.");
        return;
      }
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => getPlacesByActivity(coords.latitude, coords.longitude, placeType),
        ()          => showError("Impossible de récupérer votre position pour proposer des lieux.")
      );
    })
  );
}

async function getPlacesByActivity(lat, lon, placeType) {
  if (!placesContainer) return;
  placesContainer.innerHTML = '<p>Recherche des meilleures adresses...</p>';

  try {
    const params = new URLSearchParams({ lat, lng: lon, type: placeType });
    const res = await fetch(`http://localhost:4000/api/places?${params}`);
    if (!res.ok) throw new Error();
    renderPlaces(await res.json(), lat, lon);
  } catch {
    placesContainer.innerHTML = '<p>Impossible de charger les lieux pour cette activité.</p>';
  }
}

function renderPlaces(places, userLat, userLon) {
  if (!placesContainer) return;

  if (!Array.isArray(places) || !places.length) {
    placesContainer.innerHTML = '<p>Aucun lieu trouvé pour cette activité.</p>';
    return;
  }

  placesContainer.innerHTML = `
    <h3>Meilleures adresses près de chez toi</h3>
    <div class="places-list">
      ${places.map((place, i) => {
        const name    = place.name || 'Lieu';
        const address = place.address || place.vicinity || '';
        const rating  = place.rating ? `${place.rating} ★` : 'Pas de note';
        const lat     = place.lat || place.geometry?.location?.lat;
        const lng     = place.lng || place.geometry?.location?.lng;

        return `
          <div class="place-card">
            <div class="place-main">
              <strong>${i + 1}. ${name}</strong>
              <span class="place-rating">${rating}</span>
            </div>
            <div class="place-address">${address}</div>
            ${lat && lng ? `<button class="place-directions-btn" data-lat="${lat}" data-lng="${lng}">Itinéraire</button>` : ''}
          </div>`;
      }).join('')}
    </div>
  `;

  placesContainer.querySelectorAll('.place-directions-btn').forEach(btn =>
    btn.addEventListener('click', () => {
      const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(`${userLat},${userLon}`)}&destination=${encodeURIComponent(`${btn.dataset.lat},${btn.dataset.lng}`)}&travelmode=walking`;
      window.open(url, '_blank');
    })
  );
}

moodBtn?.addEventListener('click', renderMoods);


// ─── CARROUSEL PRÉVISIONS ────────────────────────────────────────────────────

function getForecastScrollAmount() {
  if (!forecastContainer) return 0;
  const firstCard = forecastContainer.querySelector('.forecast-card');
  if (!firstCard) return forecastContainer.clientWidth * 0.8;
  const gap = parseFloat(window.getComputedStyle(forecastContainer).columnGap || '10');
  return firstCard.offsetWidth + gap;
}

function setupForecastCarousel() {
  if (!forecastContainer || !forecastPrevBtn || !forecastNextBtn) return;
  forecastPrevBtn.addEventListener('click', () =>
    forecastContainer.scrollBy({ left: -getForecastScrollAmount(), behavior: 'smooth' })
  );
  forecastNextBtn.addEventListener('click', () =>
    forecastContainer.scrollBy({ left: getForecastScrollAmount(), behavior: 'smooth' })
  );
}


// ─── MODAL PRÉVISIONS ───────────────────────────────────────────────────────

function openForecastModal(index) {
  if (!forecastDailyData || !forecastModal) return;

  const d    = forecastDailyData;
  const code = d.weather_code[index];

  forecastModalDate.textContent  = new Date(d.time[index]).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  forecastModalTitle.textContent = getWeatherLabel(code);
  forecastModalIcon.src          = `https://openweathermap.org/img/wn/${getWeatherIcon(code)}@2x.png`;
  forecastModalIcon.alt          = getWeatherLabel(code);
  forecastModalTemp.textContent  = `${Math.round(d.temperature_2m_max[index])}° / ${Math.round(d.temperature_2m_min[index])}°`;
  forecastModalDesc.textContent  = getWeatherLabel(code);

  if (forecastModalFeels) {
    const aMax = d.apparent_temperature_max?.[index];
    const aMin = d.apparent_temperature_min?.[index];
    forecastModalFeels.textContent = aMax != null && aMin != null
      ? `${Math.round(aMax)}° / ${Math.round(aMin)}°` : '--';
  }

  if (forecastModalRain) {
    const rain = d.precipitation_probability_max?.[index];
    forecastModalRain.textContent = rain != null ? `${Math.round(rain)}%` : '--';
  }

  if (forecastModalWind) {
    const w = d.wind_speed_10m_max?.[index];
    forecastModalWind.textContent = w != null ? `${Math.round(w)} km/h` : '--';
  }

  if (forecastModalSun) {
    const sr = d.sunrise?.[index];
    const ss = d.sunset?.[index];
    const fmt = t => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    forecastModalSun.textContent = sr && ss ? `${fmt(sr)} / ${fmt(ss)}` : '--';
  }

  // Transition : retire hidden, puis ajoute visible au prochain frame
  forecastModal.classList.remove('hidden');
  requestAnimationFrame(() => forecastModal.classList.add('visible'));
}

function closeForecastModal() {
  if (!forecastModal) return;
  forecastModal.classList.remove('visible');
  forecastModal.addEventListener('transitionend', () =>
    forecastModal.classList.add('hidden'), { once: true }
  );
}


// ─── FETCH MÉTÉO ─────────────────────────────────────────────────────────────

searchBtn?.addEventListener('click', () => {
  const city = cityInput?.value.trim();
  if (city) getWeatherByCity(city);
});

cityInput?.addEventListener('keypress', e => {
  if (e.key === 'Enter') {
    const city = cityInput.value.trim();
    if (city) getWeatherByCity(city);
  }
});

async function getWeatherByCity(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&lang=fr&appid=${API_KEY}`
    );
    if (!res.ok) throw new Error();
    const data = await res.json();
    displayWeather(data);
    if (data.coord?.lat && data.coord?.lon) await get7DayForecast(data.coord.lat, data.coord.lon);
  } catch {
    showError('Ville non trouvée. Veuillez réessayer.');
  }
}

async function getWeatherByCoords(lat, lon) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=fr&appid=${API_KEY}`
    );
    if (!res.ok) throw new Error();
    const data = await res.json();
    displayWeather(data);
    await get7DayForecast(lat, lon);
  } catch {
    showError('Impossible de récupérer la météo pour votre position.');
  }
}

async function get7DayForecast(lat, lon) {
  if (!forecastContainer) return;
  forecastContainer.innerHTML = '<p>Chargement des prévisions...</p>';

  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,precipitation_probability_max,wind_speed_10m_max,sunrise,sunset&timezone=auto&forecast_days=7`
    );
    if (!res.ok) throw new Error();
    const data = await res.json();
    forecastDailyData = data.daily;
    display7DayForecast(forecastDailyData);
  } catch {
    forecastContainer.innerHTML = '<p>Impossible de charger les prévisions sur 7 jours.</p>';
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
    card.addEventListener('click', () => openForecastModal(+card.dataset.index))
  );
}

function displayWeather(data) {
  if (!data?.weather?.[0] || !data?.main || !data?.wind || !data?.sys) {
    showError('Données météo invalides.');
    return;
  }

  errorMessage.classList.add('hidden');
  weatherContainer.classList.remove('hidden');

  cityName.textContent    = `${data.name}, ${data.sys.country}`;
  dateElement.textContent = new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  weatherIcon.src         = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  weatherIcon.alt         = data.weather[0].description;
  temp.textContent        = Math.round(data.main.temp);
  description.textContent = data.weather[0].description;
  feelsLike.textContent   = `${Math.round(data.main.feels_like)}°C`;
  humidity.textContent    = `${data.main.humidity}%`;
  wind.textContent        = `${Math.round(data.wind.speed * 3.6)} km/h`;
  pressure.textContent    = `${data.main.pressure} hPa`;
}

function showError(message) {
  weatherContainer?.classList.add('hidden');
  if (!errorMessage) return;
  errorMessage.textContent       = message;
  errorMessage.style.background  = 'rgba(255, 100, 100, 0.9)';
  errorMessage.classList.remove('hidden');
}

function getLocation() {
  if (!navigator.geolocation) {
    showError("La géolocalisation n'est pas supportée par votre navigateur.");
    return;
  }
  errorMessage.textContent = 'Récupération de votre position...';
  errorMessage.classList.remove('hidden');

  navigator.geolocation.getCurrentPosition(
    ({ coords }) => getWeatherByCoords(coords.latitude, coords.longitude),
    error => {
      const messages = {
        1: "Vous avez refusé l'accès à votre position.",
        2: 'Position indisponible.',
        3: 'La demande a expiré.',
      };
      showError(messages[error.code] || "Impossible d'obtenir votre position.");
    }
  );
}


// ─── FAIT HISTORIQUE ─────────────────────────────────────────────────────────

async function getHistoricalFact() {
  const today = new Date();
  try {
    const res  = await fetch(
      `https://api.api-ninjas.com/v1/historicalevents?month=${today.getMonth() + 1}&day=${today.getDate()}`,
      { headers: { 'X-Api-Key': HISTORY_API_KEY } }
    );
    const data = await res.json();
    currentHistoricalEvent = Array.isArray(data) && data.length
      ? data[Math.floor(Math.random() * data.length)]
      : { event: 'Aucun événement historique trouvé pour ce jour.', year: today.getFullYear() };
  } catch {
    currentHistoricalEvent = { event: "Impossible de charger l'histoire du jour.", year: new Date().getFullYear() };
  }
  showHistoryBox();
}

function showHistoryBox() {
  if (!historyBox || !historicalFactEl || !historyYearEl || !currentHistoricalEvent) return;
  historicalFactEl.textContent = currentHistoricalEvent.event;
  historyYearEl.textContent    = currentHistoricalEvent.year ? `(${currentHistoricalEvent.year})` : '';
  historyBox.classList.remove('hidden');
}

historyBtn?.addEventListener('click', async () => {
  if (!currentHistoricalEvent) await getHistoricalFact();
  else showHistoryBox();
});


// ─── EVENTS MODAL ────────────────────────────────────────────────────────────

forecastModalClose?.addEventListener('click', closeForecastModal);
forecastModalOverlay?.addEventListener('click', closeForecastModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeForecastModal(); });


// ─── INIT ────────────────────────────────────────────────────────────────────

window.addEventListener('DOMContentLoaded', () => {
  setupForecastCarousel();
  getLocation();
});