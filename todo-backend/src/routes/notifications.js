const express = require('express');
const db = require('../db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();
router.use(verifyToken);

// List notifications
router.get('/', (req, res) => {
  const { unreadOnly } = req.query;
  
  let query = `SELECT * FROM notifications WHERE userId = ?`;
  const params = [req.user.id];

  if (unreadOnly === 'true') {
    query += ` AND isRead = 0`;
  }

  query += ` ORDER BY createdAt DESC LIMIT 50`; // Limit to 50 for performance

  try {
    const notifications = db.prepare(query).all(...params);
    res.json(notifications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar notificações.' });
  }
});

// Count unread
router.get('/count', (req, res) => {
  try {
    const { count } = db.prepare(`SELECT COUNT(*) as count FROM notifications WHERE userId = ? AND isRead = 0`).get(req.user.id);
    res.json({ count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao contar notificações.' });
  }
});

// Mark as read
router.patch('/:id/read', (req, res) => {
  try {
    const info = db.prepare(`UPDATE notifications SET isRead = 1 WHERE id = ? AND userId = ?`).run(req.params.id, req.user.id);
    if (info.changes === 0) return res.status(404).json({ error: 'Notificação não encontrada.' });
    res.json({ message: 'Notificação lida.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao marcar como lida.' });
  }
});

// Mark all as read
router.patch('/read-all', (req, res) => {
  try {
    db.prepare(`UPDATE notifications SET isRead = 1 WHERE userId = ? AND isRead = 0`).run(req.user.id);
    res.json({ message: 'Todas as notificações foram marcadas como lidas.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao marcar todas como lidas.' });
  }
});

// Delete notification
router.delete('/:id', (req, res) => {
  try {
    const info = db.prepare(`DELETE FROM notifications WHERE id = ? AND userId = ?`).run(req.params.id, req.user.id);
    if (info.changes === 0) return res.status(404).json({ error: 'Notificação não encontrada.' });
    res.json({ message: 'Notificação excluída.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao excluir notificação.' });
  }
});

module.exports = router;
