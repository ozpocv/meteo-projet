const API_KEY = '817ffd2e4666a0e8108ee4b310b3bef8';
const HISTORY_API_KEY = '9Nqu1/IFv2BLxyZSiZF2HA==yDfcRF9mF9e1G61x';

// ============================
// ÉLÉMENTS DOM
// ============================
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


// éléments l'histoire
const historyBtn = document.getElementById('history-btn');
const historyBox = document.getElementById('history-section');
const historicalFactEl = document.getElementById('historical-fact');
const historyYearEl = document.getElementById('history-year');

let currentHistoricalEvent = null;


// ============================
// HUMEUR → ACTIVITÉS → LIEUX
// ============================

// Récup des éléments
const moodBtn = document.getElementById('mood-btn');
const moodContainer = document.getElementById('mood-container');
const activityContainer = document.getElementById('activity-container');
const placesContainer = document.getElementById('places-container');

// Mapping humeur → liste d'activités (catégories "logiques")
const moodToActivities = {
  joyeux: ['Sortir au bar', 'Restaurant sympa', 'Concert / soirée'],
  chill: ['Café tranquille', 'Cinéma', 'Parc / balade'],
  fatigue: ['Spa / détente', 'Café calme', 'Livres / librairie'],
  sportif: ['Salle de sport', 'Piscine', 'Parc pour courir']
};

// Mapping activité → type pour l’API Places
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


// Affichage des émoticones
function renderMoods() {
  if (!moodContainer) return;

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

  const moodItems = moodContainer.querySelectorAll('.mood-item');
  moodItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mood = btn.getAttribute('data-mood');
      renderActivities(mood);
    });
  });
}

// Affichage des activités selon l'humeur choisie
function renderActivities(mood) {
  if (!activityContainer) return;

  placesContainer.innerHTML = '';

  const activities = moodToActivities[mood] || [];
  if (activities.length === 0) {
    activityContainer.innerHTML = '<p>Aucune activité pour cette humeur.</p>';
    return;
  }

  activityContainer.innerHTML = `
    <h3>Que veux-tu faire ?</h3>
    <div class="activity-list">
      ${activities
        .map(
          (act) => `
        <button class="activity-item" data-activity="${act}">
          ${act}
        </button>`
        )
        .join('')}
    </div>
  `;

  const activityItems = activityContainer.querySelectorAll('.activity-item');
  activityItems.forEach((btn) => {
    btn.addEventListener('click', () => {
      const activityLabel = btn.getAttribute('data-activity');
      const placeType = activityToPlaceType[activityLabel] || 'point_of_interest';

      // Géoloc + appel backend
      if (!navigator.geolocation) {
        showError("La géolocalisation n'est pas supportée par votre navigateur.");
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          console.log('GEO OK', lat, lon);
          getPlacesByActivity(lat, lon, placeType);
        },
        () => {
          showError("Impossible de récupérer votre position pour proposer des lieux.");
        }
      );
    });
  });
}

// Appel au backend pour récupérer les lieux
async function getPlacesByActivity(lat, lon, placeType) {
  try {
    placesContainer.innerHTML = '<p>Recherche des meilleures adresses...</p>';

    const params = new URLSearchParams({
      lat: lat.toString(),
      lng: lon.toString(),
      type: placeType
    });

    const response = await fetch(`http://localhost:4000/api/places?${params.toString()}`);
    if (!response.ok) {
      throw new Error('Erreur lors de la récupération des lieux');
    }

    const data = await response.json();
    // On suppose que data est un tableau de lieux
    renderPlaces(data, lat, lon);
  } catch (error) {
    placesContainer.innerHTML =
      "<p>Impossible de charger les lieux pour cette activité.</p>";
  }
}

// Affichage des lieux + boutons itinéraire
function renderPlaces(places, userLat, userLon) {
  if (!placesContainer) return;

  if (!Array.isArray(places) || places.length === 0) {
    placesContainer.innerHTML = '<p>Aucun lieu trouvé pour cette activité.</p>';
    return;
  }

  placesContainer.innerHTML = `
    <h3>Meilleures adresses près de chez toi</h3>
    <div class="places-list">
      ${places
        .map((place, index) => {
          const name = place.name || 'Lieu';
          const address = place.address || place.vicinity || '';
          const rating = place.rating ? `${place.rating} ★` : 'Pas de note';
          const lat = place.lat || (place.geometry && place.geometry.location && place.geometry.location.lat);
          const lng = place.lng || (place.geometry && place.geometry.location && place.geometry.location.lng);

          return `
            <div class="place-card">
              <div class="place-main">
                <strong>${index + 1}. ${name}</strong>
                <span class="place-rating">${rating}</span>
              </div>
              <div class="place-address">${address}</div>
              ${
                lat && lng
                  ? `<button class="place-directions-btn"
                      data-lat="${lat}"
                      data-lng="${lng}"
                    >
                      Itinéraire
                    </button>`
                  : ''
              }
            </div>
          `;
        })
        .join('')}
    </div>
  `;

  const directionButtons = placesContainer.querySelectorAll('.place-directions-btn');
  directionButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const destLat = btn.getAttribute('data-lat');
      const destLng = btn.getAttribute('data-lng');

      // URL Google Maps Directions (origine = position actuelle)
      const url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
        `${userLat},${userLon}`
      )}&destination=${encodeURIComponent(
        `${destLat},${destLng}`
      )}&travelmode=walking`;

      window.open(url, '_blank');
    });
  });
}

// Clic sur le bouton "Humeur du jour"
moodBtn?.addEventListener('click', () => {
  renderMoods();
});


// ============================
// ÉVÉNEMENTS DE RECHERCHE
// ============================
searchBtn?.addEventListener('click', () => {
  const city = cityInput.value.trim();
  if (city) getWeatherByCity(city);
});

cityInput?.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    const city = cityInput.value.trim();
    if (city) getWeatherByCity(city);
  }
});

// ============================
// FONCTIONS MÉTÉO
// ============================
async function getWeatherByCity(city) {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        city
      )}&units=metric&lang=fr&appid=${API_KEY}`
    );
    if (!response.ok) throw new Error('Ville non trouvée');
    const data = await response.json();
    displayWeather(data);
  } catch (error) {
    showError('Ville non trouvée. Veuillez réessayer.');
  }
}

async function getWeatherByCoords(lat, lon) {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=fr&appid=${API_KEY}`
    );
    if (!response.ok) throw new Error('Impossible de récupérer la météo');
    const data = await response.json();
    displayWeather(data);
  } catch (error) {
    showError('Impossible de récupérer la météo pour votre position.');
  }
}

function getLocation() {
  if (!navigator.geolocation) {
    showError("La géolocalisation n'est pas supportée par votre navigateur.");
    return;
  }

  errorMessage.textContent = 'Récupération de votre position...';
  errorMessage.classList.remove('hidden');
  errorMessage.style.background = 'rgba(90, 158, 158, 0.9)';

  navigator.geolocation.getCurrentPosition(
    (position) => {
      getWeatherByCoords(position.coords.latitude, position.coords.longitude);
    },
    (error) => {
      const messages = {
        1: "Vous avez refusé l'accès à votre position.",
        2: 'Position indisponible.',
        3: 'La demande a expiré.'
      };
      showError(messages[error.code] || "Impossible d'obtenir votre position.");
    }
  );
}

function displayWeather(data) {
  errorMessage.classList.add('hidden');
  weatherContainer.classList.remove('hidden');

  cityName.textContent = `${data.name}, ${data.sys.country}`;

  const now = new Date();
  dateElement.textContent = now.toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const iconCode = data.weather[0].icon;
  console.log('iconCode =', iconCode, 'meteo =', data.weather[0].description);

  weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  weatherIcon.alt = data.weather[0].description;

  temp.textContent = Math.round(data.main.temp);
  description.textContent = data.weather[0].description;
  feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
  humidity.textContent = `${data.main.humidity}%`;
  wind.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
  pressure.textContent = `${data.main.pressure} hPa`;

  updateBackgroundByWeather(iconCode);
}

function showError(message) {
  weatherContainer.classList.add('hidden');
  errorMessage.textContent = message;
  errorMessage.style.background = 'rgba(255, 100, 100, 0.9)';
  errorMessage.classList.remove('hidden');
}

// ============================
//       FOND DYNAMIQUE
// ============================
function updateBackgroundByWeather(iconCode) {
  const body = document.body;
  body.style.transition = 'background-image 0.6s ease';

  const backgrounds = {
    '01d': './images/soleil-jour.gif',
    '01n': './images/19493.gif',

    '02d': './images/Clouds-Sky.gif',
    '02n': './images/nuage-nuit.gif',

    '03d': './images/nuage-jour.gif',
    '03n': './images/nuage-nuit.gif',

    '04d': './images/nuage-jour.gif',
    '04n': './images/nuage-nuit.gif',

    '09d': './images/pluie-jour.gif',
    '10d': './images/pluie-jour.gif',
    '09n': './images/sous-la-pluie-nuit.gif',
    '10n': './images/sous-la-pluie-nuit.gif',

    '11d': './images/orage-jour.gif',
    '11n': './images/orage-nuit.gif',

    '13d': './images/neiige-jour.gif',
    '13n': './images/neiige-nuit.gif',

    '50d': './images/brouillard.jpg',
    '50n': './images/brouillard.jpg'
  };

  const imgPath = backgrounds[iconCode] || './images/dégagé jour.jpg';

  body.style.backgroundColor = '#222'; // secours si image ne charge pas
  body.style.backgroundImage = `url("${imgPath}")`;
  body.style.backgroundSize = 'cover';
  body.style.backgroundPosition = 'center';
  body.style.backgroundRepeat = 'no-repeat';
}

// ============================
// FAIT HISTORIQUE (API NINJAS À CHANGER)
// ============================
async function getHistoricalFact() {
  const today = new Date();
  const month = today.getMonth() + 1;
  const day = today.getDate();

  try {
    const response = await fetch(
      `https://api.api-ninjas.com/v1/historicalevents?month=${month}&day=${day}`,
      {
        headers: { 'X-Api-Key': HISTORY_API_KEY }
      }
    );
    const data = await response.json();

    currentHistoricalEvent =
      data && data.length > 0
        ? data[Math.floor(Math.random() * data.length)]
        : {
            event: "Aucun événement historique trouvé pour ce jour.",
            year: today.getFullYear()
          };
  } catch (error) {
    currentHistoricalEvent = {
      event: "Impossible de charger l'histoire du jour.",
      year: new Date().getFullYear()
    };
  }

  showHistoryBox();
}

// affiche la carte cachée avec le fait
function showHistoryBox() {
  if (!historyBox || !historicalFactEl || !historyYearEl || !currentHistoricalEvent) return;

  historicalFactEl.textContent = currentHistoricalEvent.event;
  historyYearEl.textContent = currentHistoricalEvent.year
    ? `(${currentHistoricalEvent.year})`
    : '';

  historyBox.classList.remove('hidden');
}

// clic sur le bouton "Fait historique"
historyBtn?.addEventListener('click', async () => {
  if (!currentHistoricalEvent) {
    await getHistoricalFact();
  } else {
    showHistoryBox();
  }
});

// ============================
// INITIALISATION
// ============================
window.addEventListener('load', () => {
  getLocation();
});
