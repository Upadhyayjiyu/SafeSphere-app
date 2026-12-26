const express = require('express');
const router  = express.Router();
const axios   = require('axios');
const authMiddleware = require('../middleware/auth');

const AI_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

/**
 * POST /api/risk/predict
 * Proxies the request to the Python AI service and returns risk analysis.
 */
router.post('/predict', authMiddleware, async (req, res) => {
  try {
    const { latitude, longitude, timestamp } = req.body;
    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'latitude and longitude required.' });
    }
    const response = await axios.post(`${AI_URL}/predict-risk`, {
      latitude,
      longitude,
      timestamp: timestamp || new Date().toISOString(),
    });
    res.json(response.data);
  } catch (err) {
    if (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND') {
      const hour    = new Date().getHours();
      const isNight = hour >= 20 || hour <= 5;
      const score   = isNight ? 0.72 : 0.31;
      return res.json({
        risk_score: score,
        risk_level: score >= 0.7 ? 'High' : score >= 0.4 ? 'Medium' : 'Low',
        is_night:   isNight,
        hour,
        advice: isNight
          ? '⚠️ High risk at night. Stay alert and share your location.'
          : '✅ Area appears relatively safe. Stay alert.',
        source: 'mock (AI service offline)',
      });
    }
    res.status(500).json({ error: 'AI service error: ' + err.message });
  }
});

/**
 * GET /api/risk/heatmap?lat=&lon=
 * Forwards lat/lon to the AI service so it generates a region-aware heatmap.
 */
router.get('/heatmap', async (req, res) => {
  try {
    const { lat, lon } = req.query;
    const params = {};
    if (lat) params.lat = lat;
    if (lon) params.lon = lon;

    const response = await axios.get(`${AI_URL}/heatmap`, { params });
    res.json(response.data);
  } catch {
    // Return mock heatmap if AI service is offline
    const lat  = parseFloat(req.query.lat) || 28.6359;
    const lon  = parseFloat(req.query.lon) || 77.2247;
    const mock = [];
    const hotOffsets = [
      [0.01, 0.01], [-0.008, 0.012], [0.005, -0.01],
      [-0.012, -0.008], [0.014, -0.003], [-0.006, 0.018],
    ];
    for (const [dLat, dLon] of hotOffsets) {
      for (let i = 0; i < 5; i++) {
        mock.push({
          latitude:  lat + dLat + (Math.random() - 0.5) * 0.008,
          longitude: lon + dLon + (Math.random() - 0.5) * 0.008,
          weight:    0.55 + Math.random() * 0.45,
        });
      }
    }
    res.json(mock);
  }
});

/**
 * GET /api/risk/nearby-safe-zones
 */
router.get('/nearby-safe-zones', authMiddleware, async (req, res) => {
  try {
    const { latitude, longitude } = req.query;
    const response = await axios.get(`${AI_URL}/nearby-safe-zones`, {
      params: { latitude, longitude },
    });
    res.json(response.data);
  } catch {
    const lat = parseFloat(req.query.latitude) || 28.6359;
    const lon = parseFloat(req.query.longitude) || 77.2247;
    res.json({
      police_stations: [
        { name: 'Nearest Police Station', lat: lat + 0.005, lon: lon + 0.003, distance_km: 0.8 },
      ],
      hospitals: [
        { name: 'Community Hospital', lat: lat - 0.004, lon: lon + 0.006, distance_km: 1.2 },
      ],
      safe_spots: [
        { name: '24hr Convenience Store', lat: lat + 0.003, lon: lon - 0.005, distance_km: 0.5 },
      ],
    });
  }
});

module.exports = router;
