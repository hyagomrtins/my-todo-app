const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { z } = require('zod');
const db = require('../db');
const { validate } = require('../middleware/validate');
const { verifyToken } = require('../middleware/auth');
const { auditLog } = require('../middleware/audit');

const router = express.Router();
router.use(verifyToken);

const categorySchema = z.object({
  name: z.string().min(1, 'O nome da categoria é obrigatório.'),
  color: z.string().optional()
});

const getCategories = db.prepare(`SELECT * FROM categories WHERE userId = ? ORDER BY name`);
const getCategoryById = db.prepare(`SELECT * FROM categories WHERE id = ? AND userId = ?`);
const insertCategory = db.prepare(`INSERT INTO categories (id, name, color, userId) VALUES (?, ?, ?, ?)`);
const updateCategoryQuery = db.prepare(`UPDATE categories SET name = ?, color = ? WHERE id = ? AND userId = ?`);
const deleteCategoryQuery = db.prepare(`DELETE FROM categories WHERE id = ? AND userId = ?`);

// List categories
router.get('/', (req, res) => {
  const categories = getCategories.all(req.user.id);
  res.json(categories);
});

// Create category
router.post('/', validate(categorySchema), auditLog('CREATE', 'category'), (req, res) => {
  const { name, color } = req.body;
  const id = uuidv4();
  const hexColor = color || '#6B7280';
  
  try {
    insertCategory.run(id, name, hexColor, req.user.id);
    const category = getCategoryById.get(id, req.user.id);
    res.status(201).json(category);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao criar categoria.' });
  }
});

// Update category
router.put('/:id', validate(categorySchema), auditLog('UPDATE', 'category'), (req, res) => {
  const { name, color } = req.body;
  const { id } = req.params;
  
  try {
    const info = updateCategoryQuery.run(name, color || '#6B7280', id, req.user.id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Categoria não encontrada.' });
    }
    const category = getCategoryById.get(id, req.user.id);
    res.json(category);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar categoria.' });
  }
});

// Delete category
router.delete('/:id', auditLog('DELETE', 'category'), (req, res) => {
  const { id } = req.params;
  
  try {
    const info = deleteCategoryQuery.run(id, req.user.id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Categoria não encontrada.' });
    }
    res.json({ message: 'Categoria excluída com sucesso.', id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao excluir categoria.' });
  }
});

module.exports = router;
