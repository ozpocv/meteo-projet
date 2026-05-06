require('dotenv').config();
const express = require('express');
const path = require('path');
const app = express();

const PORT = process.env.PORT || 4000;
const GEOAPIFY_KEY = process.env.GEOAPIFY_KEY;

// Middleware CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  next();
});

// Sert les fichiers statiques du dossier parent (frontend)
app.use(express.static(path.join(__dirname, '..')));

// Route API pour récupérer les places via Geoapify
app.get('/api/places', async (req, res) => {
  const { lat, lng, type } = req.query;

  if (!lat || !lng || !type) {
    console.log('Requête invalide /api/places', req.query);
    return res.status(400).json({ error: 'lat, lng et type sont requis' });
  }

  const radius = 8000; // 8 km
  const url = `https://api.geoapify.com/v2/places?categories=${encodeURIComponent(
    type
  )}&filter=circle:${lng},${lat},${radius}&limit=20&apiKey=${GEOAPIFY_KEY}`;

  console.log('Appel Geoapify Places :', url);

  try {
    const response = await fetch(url);
    const data = await response.json();
    console.log('Réponse brute Geoapify :', JSON.stringify(data));

    if (!response.ok) {
      console.error('Erreur Geoapify :', data);
      return res.status(500).json({ error: 'Erreur API Geoapify' });
    }

    const places = (data.features || []).slice(0, 10).map((f) => ({
      name: f.properties.name || 'Lieu',
      address: f.properties.formatted || '',
      rating: f.properties.rank || null,
      lat: f.geometry.coordinates[1],
      lng: f.geometry.coordinates[0]
    }));

    res.json(places);
  } catch (err) {
    console.error('Erreur serveur /api/places :', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Route racine : sert directement meteo.html
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'meteo.html'));
});

app.listen(PORT, () => {
  console.log(`Backend Places démarré sur http://localhost:${PORT}`);
});