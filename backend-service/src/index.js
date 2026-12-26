const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// Validate Environment Variables
if (!process.env.JWT_SECRET) {
  console.error('❌  FATAL ERROR: JWT_SECRET is not defined in .env file');
  process.exit(1);
}
if (!process.env.MONGO_URI) {
  console.error('❌  FATAL ERROR: MONGO_URI is not defined in .env file');
  process.exit(1);
}

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅  Connected to MongoDB'))
  .catch(err => console.error('❌  MongoDB Connection Error:', err));

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/sos', require('./routes/sos'));
app.use('/api/location', require('./routes/location'));
app.use('/api/risk', require('./routes/risk'));
app.use('/api/contacts', require('./routes/contacts'));

app.get('/', (req, res) => {
  res.json({ message: 'SafeSphere Backend API running 🚀', version: '1.0.0' });
});

// Start
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`\n✅  SafeSphere Backend running on http://localhost:${PORT}`);
  console.log(`📡  AI Service expected at ${process.env.AI_SERVICE_URL}`);
});
