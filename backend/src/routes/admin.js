const router = require('express').Router();
const { db } = require('../db');
const { authMiddleware, adminOnly } = require('../middleware');

router.use(authMiddleware, adminOnly);

// Get all complaints with user info
router.get('/complaints', (req, res) => {
  const { status, priority, search } = req.query;
  let query = `
    SELECT c.*, u.name as user_name, u.email as user_email
    FROM complaints c JOIN users u ON c.user_id = u.id
    WHERE 1=1
  `;
  const params = [];
  if (status && status !== 'All') { query += ' AND c.status = ?'; params.push(status); }
  if (priority && priority !== 'All') { query += ' AND c.priority = ?'; params.push(priority); }
  if (search) { query += ' AND (c.title LIKE ? OR c.description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  query += ' ORDER BY c.created_at DESC';
  res.json(db.prepare(query).all(...params));
});

// Update complaint status/note
router.patch('/complaints/:id', (req, res) => {
  const { status, priority, admin_note } = req.body;
  const complaint = db.prepare('SELECT id FROM complaints WHERE id = ?').get(req.params.id);
  if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

  db.prepare(`
    UPDATE complaints SET
      status = COALESCE(?, status),
      priority = COALESCE(?, priority),
      admin_note = COALESCE(?, admin_note),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(status || null, priority || null, admin_note ?? null, req.params.id);

  res.json(db.prepare(`
    SELECT c.*, u.name as user_name, u.email as user_email
    FROM complaints c JOIN users u ON c.user_id = u.id WHERE c.id = ?
  `).get(req.params.id));
});

// Dashboard stats
router.get('/stats', (req, res) => {
  const total = db.prepare('SELECT COUNT(*) as count FROM complaints').get().count;
  const open = db.prepare("SELECT COUNT(*) as count FROM complaints WHERE status='Open'").get().count;
  const inProgress = db.prepare("SELECT COUNT(*) as count FROM complaints WHERE status='In Progress'").get().count;
  const resolved = db.prepare("SELECT COUNT(*) as count FROM complaints WHERE status='Resolved'").get().count;
  const totalUsers = db.prepare("SELECT COUNT(*) as count FROM users WHERE role='user'").get().count;
  res.json({ total, open, inProgress, resolved, totalUsers });
});

// Get all users
router.get('/users', (req, res) => {
  const users = db.prepare("SELECT id, name, email, role, created_at FROM users WHERE role='user' ORDER BY created_at DESC").all();
  res.json(users);
});

module.exports = router;
