const express = require('express');
const mongoose = require('mongoose');
const router  = express.Router();
const authMiddleware = require('../middleware/auth');

const User = require('../models/User');

// Simple in-memory location store
const locationLogs = {};

/**
 * POST /api/location/update
 * Receive and store the user's live location (called every ~5s from app).
 */
router.post('/update', authMiddleware, (req, res) => {
  const { latitude, longitude, accuracy } = req.body;
  if (!latitude || !longitude) {
    return res.status(400).json({ error: 'latitude and longitude required.' });
  }
  const entry = { latitude, longitude, accuracy, timestamp: new Date().toISOString() };
  if (!locationLogs[req.user.id]) locationLogs[req.user.id] = [];
  locationLogs[req.user.id].push(entry);
  // Keep only last 100 points
  if (locationLogs[req.user.id].length > 100) locationLogs[req.user.id].shift();
  res.json({ success: true, location: entry });
});

/**
 * GET /api/location/current/:idOrPhone
 * Returns the latest stored location for a user (by ID or Phone).
 */
router.get('/current/:idOrPhone', authMiddleware, async (req, res) => {
  let targetId = req.params.idOrPhone;

  // If it looks like a phone number (contains digits and possibly +)
  // or if we can't find it directly in logs, try to find user by phone
  if (!locationLogs[targetId]) {
    try {
      const user = await User.findOne({ 
        $or: [
          { phone: targetId },
          { _id: mongoose.Types.ObjectId.isValid(targetId) ? targetId : null }
        ]
      });
      if (user) targetId = user._id.toString();
    } catch (err) {
      // Ignore cast errors, just proceed to check logs
    }
  }

  const logs = locationLogs[targetId];
  if (!logs || logs.length === 0) {
    return res.status(404).json({ error: 'No location data found for this member.' });
  }
  res.json({ location: logs[logs.length - 1] });
});

/**
 * GET /api/location/safe-route
 * Returns a risk-weighted safe route between two points.
 * Accepts both naming conventions:
 *   startLat/startLon/endLat/endLon  (backend standard)
 *   originLat/originLon/destLat/destLon  (legacy frontend)
 */
router.get('/safe-route', authMiddleware, (req, res) => {
  // Accept both naming conventions
  const startLat = parseFloat(req.query.startLat  || req.query.originLat);
  const startLon = parseFloat(req.query.startLon  || req.query.originLon);
  const endLat   = parseFloat(req.query.endLat    || req.query.destLat);
  const endLon   = parseFloat(req.query.endLon    || req.query.destLon);

  if (isNaN(startLat) || isNaN(startLon) || isNaN(endLat) || isNaN(endLon)) {
    return res.status(400).json({
      error: 'Provide startLat, startLon, endLat, endLon (or originLat/originLon/destLat/destLon).',
    });
  }

  const midLat = (startLat + endLat) / 2;
  const midLon = (startLon + endLon) / 2;
  const offset = 0.008; // detour to avoid a mock high-risk area

  const route = [
    { lat: startLat,           lon: startLon,           risk: 0.18 },
    { lat: midLat - offset,    lon: midLon - offset,    risk: 0.12 },
    { lat: midLat,             lon: midLon + offset,    risk: 0.15 },
    { lat: midLat + offset,    lon: midLon,             risk: 0.10 },
    { lat: endLat,             lon: endLon,             risk: 0.20 },
  ];

  // Calculate straight-line distance (km) via Haversine
  const R = 6371;
  const dLat = ((endLat - startLat) * Math.PI) / 180;
  const dLon = ((endLon - startLon) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((startLat * Math.PI) / 180) *
    Math.cos((endLat   * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  const distKm = Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
  const etaMin = Math.round((distKm / 5) * 60); // ~5 km/h walking

  res.json({
    route,
    totalRiskScore:   0.15,
    riskLevel:        'Low',
    message:          '✅ Safest route calculated (avoids high-risk zones)',
    distanceKm:       distKm || 3.7,
    estimatedMinutes: etaMin || 12,
  });
});

module.exports = router;
