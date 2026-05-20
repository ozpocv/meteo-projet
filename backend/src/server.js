require('dotenv').config();

const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
console.log("🔥 SERVER FILE LOADED");

const PORT = process.env.PORT || 4000;

const GEOAPIFY_KEY = process.env.GEOAPIFY_KEY;
const API_KEY = process.env.API_KEY;
const HISTORY_API_KEY = process.env.HISTORY_API_KEY;

if (!API_KEY || !GEOAPIFY_KEY || !HISTORY_API_KEY) {
  process.exit(1);
}

app.use(cors());
app.use(express.json());


app.get('/api/weather', async (req, res) => {
  try {
    const { city } = req.query;

    if (!city) {
      return res.status(400).json({ error: 'city requis' });
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
      city
    )}&units=metric&lang=en&appid=${API_KEY}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || 'Erreur météo'
      });
    }

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur météo city' });
  }
});


app.get('/api/weather/coords', async (req, res) => {
  console.log("🔥 PLACES ROUTE HIT");
  try {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({ error: 'lat/lon requis' });
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=en&appid=${API_KEY}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.message || 'Erreur météo coords'
      });
    }

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur météo coords' });
  }
});


app.get('/api/history', async (req, res) => {
  try {
    const today = new Date();
    const url = `https://api.api-ninjas.com/v1/historicalevents?month=${
      today.getMonth() + 1
    }&day=${today.getDate()}`;

    const response = await fetch(url, {
      headers: {
        'X-Api-Key': HISTORY_API_KEY
      }
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Erreur history' });
    }

    const event =
      Array.isArray(data) && data.length
        ? data[Math.floor(Math.random() * data.length)]
        : { event: 'Aucun événement', year: '' };

    res.json(event);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur history' });
  }
});


app.get('/api/places', async (req, res) => {
  try {
    const { lat, lng, type } = req.query;

    if (!lat || !lng || !type) {
      return res.status(400).json({ error: 'params manquants' });
    }

    const radius = 8000;

    const url = `https://api.geoapify.com/v2/places?categories=${encodeURIComponent(
      type
    )}&filter=circle:${lng},${lat},${radius}&limit=10&apiKey=${GEOAPIFY_KEY}`;

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Erreur places' });
    }

    const places = (data.features || []).map((f) => ({
      name: f.properties?.name || 'Lieu',
      address: f.properties?.formatted || '',
      lat: f.geometry?.coordinates?.[1],
      lng: f.geometry?.coordinates?.[0]
    }));

    res.json(places);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur places' });
  }
});


app.use(express.static(path.join(__dirname, '../../frontend')));
console.log('Static folder:', path.join(__dirname, '../../frontend'));


app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend', 'index.html'));
});


app.use((req, res) => {
  res.status(404).json({ error: 'Route introuvable' });
});


app.listen(PORT, () => {
  console.log(`✅ Serveur démarré sur http://localhost:${PORT}`);
});