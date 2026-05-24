const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { z } = require('zod');
const db = require('../db');
const { validate } = require('../middleware/validate');
const { verifyToken } = require('../middleware/auth');
const { auditLog } = require('../middleware/audit');

const router = express.Router();
router.use(verifyToken);

const taskSchema = z.object({
  title: z.string().min(1, 'O título é obrigatório.'),
  description: z.string().optional(),
  status: z.enum(['pending', 'in_progress', 'completed']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  dueDate: z.string().optional(),
  categoryId: z.string().optional(),
  tagIds: z.array(z.string()).optional()
});

const getTaskById = db.prepare(`SELECT * FROM tasks WHERE id = ? AND userId = ?`);

function getTaskWithTags(id, userId) {
  const task = getTaskById.get(id, userId);
  if (!task) return null;

  const tags = db.prepare(`
    SELECT t.* FROM tags t
    JOIN task_tags tt ON t.id = tt.tagId
    WHERE tt.taskId = ?
  `).all(id);

  task.tags = tags;
  return task;
}

// List tasks with filters
router.get('/', (req, res) => {
  const { status, priority, categoryId, search, sortBy = 'createdAt', order = 'DESC' } = req.query;
  
  let query = `SELECT * FROM tasks WHERE userId = ?`;
  const params = [req.user.id];

  if (status) {
    query += ` AND status = ?`;
    params.push(status);
  }
  if (priority) {
    query += ` AND priority = ?`;
    params.push(priority);
  }
  if (categoryId) {
    query += ` AND categoryId = ?`;
    params.push(categoryId);
  }
  if (search) {
    query += ` AND (title LIKE ? OR description LIKE ?)`;
    params.push(`%${search}%`, `%${search}%`);
  }

  const validSortColumns = ['createdAt', 'dueDate', 'title', 'priority', 'status'];
  const sortCol = validSortColumns.includes(sortBy) ? sortBy : 'createdAt';
  const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  query += ` ORDER BY ${sortCol} ${sortOrder}`;

  try {
    const tasks = db.prepare(query).all(...params);
    
    // Fetch tags for each task (N+1 query is fine here for local sqlite, but could be optimized)
    const tasksWithTags = tasks.map(task => {
      task.tags = db.prepare(`
        SELECT t.* FROM tags t
        JOIN task_tags tt ON t.id = tt.tagId
        WHERE tt.taskId = ?
      `).all(task.id);
      return task;
    });

    res.json(tasksWithTags);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar tarefas.' });
  }
});

// Stats
router.get('/stats', (req, res) => {
  const userId = req.user.id;
  const today = new Date().toISOString().split('T')[0];

  try {
    const total = db.prepare(`SELECT COUNT(*) as count FROM tasks WHERE userId = ?`).get(userId).count;
    
    const completedToday = db.prepare(`
      SELECT COUNT(*) as count FROM tasks 
      WHERE userId = ? AND status = 'completed' AND updatedAt LIKE ?
    `).get(userId, `${today}%`).count;

    const overdue = db.prepare(`
      SELECT COUNT(*) as count FROM tasks 
      WHERE userId = ? AND status != 'completed' AND dueDate < ? AND dueDate IS NOT NULL
    `).get(userId, today).count;

    const inProgress = db.prepare(`
      SELECT COUNT(*) as count FROM tasks 
      WHERE userId = ? AND status = 'in_progress'
    `).get(userId).count;

    res.json({ total, completedToday, overdue, inProgress });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar estatísticas.' });
  }
});

// Get single task
router.get('/:id', (req, res) => {
  const task = getTaskWithTags(req.params.id, req.user.id);
  if (!task) return res.status(404).json({ error: 'Tarefa não encontrada.' });
  res.json(task);
});

// Create task
router.post('/', validate(taskSchema), auditLog('CREATE', 'task'), (req, res) => {
  const { title, description, priority = 'medium', dueDate, categoryId, tagIds = [] } = req.body;
  const id = uuidv4();
  const now = new Date().toISOString();

  const insertTask = db.prepare(`
    INSERT INTO tasks (id, title, description, status, priority, dueDate, categoryId, userId, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertTaskTag = db.prepare(`INSERT INTO task_tags (taskId, tagId) VALUES (?, ?)`);

  try {
    db.transaction(() => {
      insertTask.run(id, title, description || null, 'pending', priority, dueDate || null, categoryId || null, req.user.id, now, now);
      for (const tagId of tagIds) {
        insertTaskTag.run(id, tagId);
      }
    })();

    res.status(201).json(getTaskWithTags(id, req.user.id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao criar tarefa.' });
  }
});

// Update task
router.put('/:id', validate(taskSchema), auditLog('UPDATE', 'task'), (req, res) => {
  const { title, description, priority, dueDate, categoryId, tagIds = [] } = req.body;
  const { id } = req.params;
  const now = new Date().toISOString();

  const updateTask = db.prepare(`
    UPDATE tasks SET title = ?, description = ?, priority = ?, dueDate = ?, categoryId = ?, updatedAt = ?
    WHERE id = ? AND userId = ?
  `);

  const deleteTags = db.prepare(`DELETE FROM task_tags WHERE taskId = ?`);
  const insertTaskTag = db.prepare(`INSERT INTO task_tags (taskId, tagId) VALUES (?, ?)`);

  try {
    const task = getTaskById.get(id, req.user.id);
    if (!task) return res.status(404).json({ error: 'Tarefa não encontrada.' });

    db.transaction(() => {
      updateTask.run(
        title || task.title, 
        description !== undefined ? description : task.description, 
        priority || task.priority, 
        dueDate !== undefined ? dueDate : task.dueDate, 
        categoryId !== undefined ? categoryId : task.categoryId, 
        now, 
        id, 
        req.user.id
      );
      
      deleteTags.run(id);
      for (const tagId of tagIds) {
        insertTaskTag.run(id, tagId);
      }
    })();

    res.json(getTaskWithTags(id, req.user.id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar tarefa.' });
  }
});

// Complete task
router.patch('/:id/complete', auditLog('UPDATE_STATUS', 'task'), (req, res) => {
  const { id } = req.params;
  const now = new Date().toISOString();

  try {
    const task = getTaskById.get(id, req.user.id);
    if (!task) return res.status(404).json({ error: 'Tarefa não encontrada.' });

    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    
    db.prepare(`UPDATE tasks SET status = ?, updatedAt = ? WHERE id = ? AND userId = ?`)
      .run(newStatus, now, id, req.user.id);

    res.json(getTaskWithTags(id, req.user.id));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao alterar status.' });
  }
});

// Delete task
router.delete('/:id', auditLog('DELETE', 'task'), (req, res) => {
  const { id } = req.params;

  try {
    const info = db.prepare(`DELETE FROM tasks WHERE id = ? AND userId = ?`).run(id, req.user.id);
    if (info.changes === 0) return res.status(404).json({ error: 'Tarefa não encontrada.' });
    
    res.json({ message: 'Tarefa excluída com sucesso.', id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao excluir tarefa.' });
  }
});

module.exports = router;
