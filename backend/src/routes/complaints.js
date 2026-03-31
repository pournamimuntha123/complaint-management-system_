const router = require('express').Router();
const { db } = require('../db');
const { authMiddleware } = require('../middleware');

// Get my complaints
router.get('/', authMiddleware, (req, res) => {
  const complaints = db.prepare(
    'SELECT * FROM complaints WHERE user_id = ? ORDER BY created_at DESC'
  ).all(req.user.id);
  res.json(complaints);
});

// Submit a complaint
router.post('/', authMiddleware, (req, res) => {
  const { title, description, category, priority } = req.body;
  if (!title || !description)
    return res.status(400).json({ message: 'Title and description required' });

  const result = db.prepare(
    'INSERT INTO complaints (user_id, title, description, category, priority) VALUES (?, ?, ?, ?, ?)'
  ).run(req.user.id, title, description, category || 'General', priority || 'Medium');

  const complaint = db.prepare('SELECT * FROM complaints WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(complaint);
});

// Get single complaint
router.get('/:id', authMiddleware, (req, res) => {
  const complaint = db.prepare(
    'SELECT * FROM complaints WHERE id = ? AND user_id = ?'
  ).get(req.params.id, req.user.id);
  if (!complaint) return res.status(404).json({ message: 'Complaint not found' });
  res.json(complaint);
});

module.exports = router;
