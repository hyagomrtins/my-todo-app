const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { z } = require('zod');
const db = require('../db');
const { validate } = require('../middleware/validate');
const { verifyToken } = require('../middleware/auth');
const { auditLog } = require('../middleware/audit');

const router = express.Router();
router.use(verifyToken);

const tagSchema = z.object({
  name: z.string().min(1, 'O nome da tag é obrigatório.'),
  color: z.string().optional()
});

const getTags = db.prepare(`SELECT * FROM tags WHERE userId = ? ORDER BY name`);
const getTagById = db.prepare(`SELECT * FROM tags WHERE id = ? AND userId = ?`);
const insertTag = db.prepare(`INSERT INTO tags (id, name, color, userId) VALUES (?, ?, ?, ?)`);
const updateTagQuery = db.prepare(`UPDATE tags SET name = ?, color = ? WHERE id = ? AND userId = ?`);
const deleteTagQuery = db.prepare(`DELETE FROM tags WHERE id = ? AND userId = ?`);

// List tags
router.get('/', (req, res) => {
  const tags = getTags.all(req.user.id);
  res.json(tags);
});

// Create tag
router.post('/', validate(tagSchema), auditLog('CREATE', 'tag'), (req, res) => {
  const { name, color } = req.body;
  const id = uuidv4();
  const hexColor = color || '#3B82F6';
  
  try {
    insertTag.run(id, name, hexColor, req.user.id);
    const tag = getTagById.get(id, req.user.id);
    res.status(201).json(tag);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao criar tag.' });
  }
});

// Update tag
router.put('/:id', validate(tagSchema), auditLog('UPDATE', 'tag'), (req, res) => {
  const { name, color } = req.body;
  const { id } = req.params;
  
  try {
    const info = updateTagQuery.run(name, color || '#3B82F6', id, req.user.id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Tag não encontrada.' });
    }
    const tag = getTagById.get(id, req.user.id);
    res.json(tag);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar tag.' });
  }
});

// Delete tag
router.delete('/:id', auditLog('DELETE', 'tag'), (req, res) => {
  const { id } = req.params;
  
  try {
    const info = deleteTagQuery.run(id, req.user.id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Tag não encontrada.' });
    }
    res.json({ message: 'Tag excluída com sucesso.', id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao excluir tag.' });
  }
});

module.exports = router;
