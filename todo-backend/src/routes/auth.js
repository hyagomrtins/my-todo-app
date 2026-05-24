const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { z } = require('zod');
const db = require('../db');
const { validate } = require('../middleware/validate');
const { verifyToken, JWT_SECRET } = require('../middleware/auth');
const { auditLog } = require('../middleware/audit');

const router = express.Router();

const registerSchema = z.object({
  name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres.'),
  email: z.string().email('E-mail inválido.'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres.')
});

const loginSchema = z.object({
  email: z.string().email('E-mail inválido.'),
  password: z.string().min(1, 'Senha é obrigatória.')
});

const updateProfileSchema = z.object({
  name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres.')
});

const insertUser = db.prepare(`
  INSERT INTO users (id, name, email, password, createdAt)
  VALUES (?, ?, ?, ?, ?)
`);

const getUserByEmail = db.prepare(`SELECT * FROM users WHERE email = ?`);
const getUserById = db.prepare(`SELECT id, name, email, createdAt FROM users WHERE id = ?`);
const updateUser = db.prepare(`UPDATE users SET name = ? WHERE id = ?`);

// Register
router.post('/register', validate(registerSchema), (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = getUserByEmail.get(email);
  if (existingUser) {
    return res.status(400).json({ error: 'E-mail já está em uso.' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const id = uuidv4();
  const createdAt = new Date().toISOString();

  try {
    insertUser.run(id, name, email, hashedPassword, createdAt);
    
    const token = jwt.sign({ id, email, name }, JWT_SECRET, { expiresIn: '7d' });
    
    res.status(201).json({
      message: 'Usuário registrado com sucesso.',
      user: { id, name, email },
      token
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao registrar usuário.' });
  }
});

// Login
router.post('/login', validate(loginSchema), (req, res) => {
  const { email, password } = req.body;

  const user = getUserByEmail.get(email);
  if (!user) {
    return res.status(401).json({ error: 'Credenciais inválidas.' });
  }

  const isValid = bcrypt.compareSync(password, user.password);
  if (!isValid) {
    return res.status(401).json({ error: 'Credenciais inválidas.' });
  }

  const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });

  res.json({
    message: 'Login bem-sucedido.',
    user: { id: user.id, name: user.name, email: user.email },
    token
  });
});

// Get Profile
router.get('/me', verifyToken, (req, res) => {
  const user = getUserById.get(req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'Usuário não encontrado.' });
  }
  res.json(user);
});

// Update Profile
router.put('/me', verifyToken, validate(updateProfileSchema), auditLog('UPDATE', 'user'), (req, res) => {
  const { name } = req.body;
  
  try {
    updateUser.run(name, req.user.id);
    res.json({ message: 'Perfil atualizado com sucesso.', user: { id: req.user.id, name, email: req.user.email } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar perfil.' });
  }
});

module.exports = router;
