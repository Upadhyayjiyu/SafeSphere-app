const mongoose = require('mongoose');

const sosAlertSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  message: { type: String, default: '🚨 Emergency! I need help!' },
  status: { type: String, enum: ['SENT', 'CANCELLED'], default: 'SENT' },
  notified: [{ type: String }],
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('SOSAlert', sosAlertSchema);
