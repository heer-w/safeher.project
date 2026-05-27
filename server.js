// server.js — SafeHer Backend
// Tech Stack: Node.js + Express + SQLite (better-sqlite3)

const express = require('express');
const cors    = require('cors');
const path    = require('path');
const db      = require('./database');

const app  = express();
const PORT = process.env.PORT || 3000;

// ─── MIDDLEWARE ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ══════════════════════════════════════════════════════════════════════════════
//  VOICES OF COURAGE
// ══════════════════════════════════════════════════════════════════════════════

app.get('/api/voices', (req, res) => {
  try {
    const voices = db.prepare('SELECT id, category, story, created_at FROM voices ORDER BY created_at DESC').all();
    res.json({ success: true, data: voices });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not fetch stories.' });
  }
});

app.post('/api/voices', (req, res) => {
  const { category, story } = req.body;
  if (!category || !story || story.trim().length < 10) {
    return res.status(400).json({ success: false, message: 'Please provide a category and story (min 10 chars).' });
  }
  try {
    const result = db.prepare('INSERT INTO voices (category, story) VALUES (?, ?)').run(category.trim(), story.trim());
    const newVoice = db.prepare('SELECT * FROM voices WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ success: true, data: newVoice });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not save story.' });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
//  TRUSTED CONTACTS
// ══════════════════════════════════════════════════════════════════════════════

app.post('/api/contacts', (req, res) => {
  const { name, contact_info } = req.body;
  if (!name || !contact_info) {
    return res.status(400).json({ success: false, message: 'Name and contact info required.' });
  }
  try {
    const result = db.prepare('INSERT INTO trusted_contacts (name, contact_info) VALUES (?, ?)').run(name.trim(), contact_info.trim());
    res.status(201).json({ success: true, message: `Contact "${name}" saved.`, id: result.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not save contact.' });
  }
});

app.get('/api/contacts', (req, res) => {
  try {
    const contacts = db.prepare('SELECT * FROM trusted_contacts ORDER BY created_at DESC').all();
    res.json({ success: true, data: contacts });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not fetch contacts.' });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
//  LOCATION SHARING
// ══════════════════════════════════════════════════════════════════════════════

app.post('/api/location', (req, res) => {
  const { contact_name, contact_info, message, latitude, longitude } = req.body;
  if (!contact_name || !contact_info) {
    return res.status(400).json({ success: false, message: 'Contact name and info required.' });
  }
  try {
    db.prepare('INSERT INTO location_shares (contact_name, contact_info, message, latitude, longitude) VALUES (?, ?, ?, ?, ?)').run(contact_name.trim(), contact_info.trim(), (message||'').trim(), latitude||null, longitude||null);
    const existing = db.prepare('SELECT id FROM trusted_contacts WHERE contact_info = ?').get(contact_info.trim());
    if (!existing) {
      db.prepare('INSERT INTO trusted_contacts (name, contact_info) VALUES (?, ?)').run(contact_name.trim(), contact_info.trim());
    }
    res.json({ success: true, message: 'Location shared and logged.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not log location.' });
  }
});

// ══════════════════════════════════════════════════════════════════════════════
//  SOS LOGS
// ══════════════════════════════════════════════════════════════════════════════

app.post('/api/sos', (req, res) => {
  const { latitude, longitude } = req.body;
  try {
    db.prepare('INSERT INTO sos_logs (latitude, longitude) VALUES (?, ?)').run(latitude||null, longitude||null);
    res.json({ success: true, message: 'SOS logged.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not log SOS.' });
  }
});

app.get('/api/sos', (req, res) => {
  try {
    const logs = db.prepare('SELECT * FROM sos_logs ORDER BY triggered_at DESC').all();
    res.json({ success: true, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Could not fetch SOS logs.' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🌸  SafeHer running at  http://localhost:${PORT}\n`);
});
