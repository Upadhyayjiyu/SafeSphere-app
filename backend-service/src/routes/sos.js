const express = require('express');
const router  = express.Router();
const authMiddleware  = require('../middleware/auth');
const SOSAlert = require('../models/SOSAlert');
const User     = require('../models/User');

/**
 * POST /api/sos/trigger
 * Triggers an SOS alert. Looks up emergency contacts for the user,
 * logs the alert in MongoDB.
 */
router.post('/trigger', authMiddleware, async (req, res) => {
  try {
    const { latitude, longitude, message } = req.body;
    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'latitude and longitude required.' });
    }

    // Fetch user and their contacts
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const notifiedContacts = user.contacts.length
      ? user.contacts.map(c => c.name)
      : ['Emergency Services'];

    const alert = new SOSAlert({
      userId:    user._id,
      latitude,
      longitude,
      message:   message || '🚨 Emergency! I need help!',
      notified:  notifiedContacts,
      status:    'SENT'
    });

    await alert.save();

    console.log('\n🚨  SOS ALERT TRIGGERED');
    console.log(`   User     : ${user.email}`);
    console.log(`   Location : (${latitude}, ${longitude})`);
    console.log(`   Message  : ${alert.message}`);
    console.log(`   Notified : ${notifiedContacts.join(', ')}`);
    console.log(`   [LOGGED TO MONGODB]`);

    res.status(201).json({
      success:           true,
      alert,
      notified_contacts: notifiedContacts,
      message:           `SOS alert sent to: ${notifiedContacts.join(', ')}.`,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/sos/logs
 */
router.get('/logs', authMiddleware, async (req, res) => {
  try {
    const logs = await SOSAlert.find({ userId: req.user.id }).sort({ timestamp: -1 });
    res.json({ logs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * DELETE /api/sos/cancel/:id
 */
router.delete('/cancel/:id', authMiddleware, async (req, res) => {
  try {
    const alert = await SOSAlert.findOne({ _id: req.params.id, userId: req.user.id });
    if (!alert) return res.status(404).json({ error: 'Alert not found.' });
    
    alert.status = 'CANCELLED';
    await alert.save();
    
    res.json({ success: true, message: 'Alert cancelled.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
