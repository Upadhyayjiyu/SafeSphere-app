const express = require('express');
const router  = express.Router();
const authMiddleware = require('../middleware/auth');
const User = require('../models/User');

/** GET /api/contacts */
router.get('/', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ contacts: user.contacts || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/** POST /api/contacts */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, phone, relationship } = req.body;
    if (!name || !phone) return res.status(400).json({ error: 'name and phone required.' });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const contact = {
      name,
      phone,
      relationship: relationship || 'Emergency Contact',
    };

    user.contacts.push(contact);
    await user.save();

    // Get the newly created contact (it will have an _id)
    const newContact = user.contacts[user.contacts.length - 1];
    res.status(201).json({ contact: newContact });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/** DELETE /api/contacts/:id */
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const initialLength = user.contacts.length;
    user.contacts = user.contacts.filter(c => c._id.toString() !== req.params.id);

    if (user.contacts.length === initialLength) {
      return res.status(404).json({ error: 'Contact not found.' });
    }

    await user.save();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
