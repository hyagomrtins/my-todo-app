/**
 * Servidor principal do Todo Premium.
 * 
 * Configura Express com todos os middlewares de segurança,
 * monta as rotas da API e inicia o servidor HTTP.
 */

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

// Importa rotas
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const categoryRoutes = require('./routes/categories');
const tagRoutes = require('./routes/tags');
const notificationRoutes = require('./routes/notifications');
const { startNotificationChecker } = require('./services/notification-checker');

const app = express();
const PORT = process.env.PORT || 5000;

// ──────────────────────────────────────────────
// Middlewares globais
// ──────────────────────────────────────────────

// Segurança: headers HTTP (Content-Security-Policy, X-Frame-Options, etc.)
app.use(helmet());

// CORS: permite requisições de qualquer origem em desenvolvimento
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? process.env.ALLOWED_ORIGINS?.split(',')
    : '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Parse do body JSON com limite de 10MB
app.use(express.json({ limit: '10mb' }));

// Logging de requisições HTTP
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

// Rate limiting: 100 requisições por minuto por IP
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 100,
  standardHeaders: true,  // Retorna info de rate limit nos headers `RateLimit-*`
  legacyHeaders: false,   // Desabilita headers `X-RateLimit-*`
  message: {
    error: 'Muitas requisições. Tente novamente em alguns instantes.',
    retryAfter: 60,
  },
});
app.use(limiter);

// ──────────────────────────────────────────────
// Rotas da API
// ──────────────────────────────────────────────

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/tags', tagRoutes);
app.use('/api/notifications', notificationRoutes);

// Inicia serviços em background
if (process.env.NODE_ENV !== 'test') {
  startNotificationChecker();
}

// Rota de health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Rota 404 para endpoints não encontrados
app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint não encontrado.' });
});

// ──────────────────────────────────────────────
// Tratamento global de erros
// ──────────────────────────────────────────────

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error('[ERRO]', err.stack || err.message || err);

  // Erros de validação do Zod já tratados no middleware validate
  if (err.name === 'ZodError') {
    return res.status(400).json({
      error: 'Dados inválidos.',
      details: err.errors,
    });
  }

  // Erro genérico do servidor
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: err.message || 'Erro interno do servidor.',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// ──────────────────────────────────────────────
// Inicialização do servidor
// ──────────────────────────────────────────────

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`🚀 Todo Premium API rodando na porta ${PORT}`);
    console.log(`📝 Ambiente: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 http://localhost:${PORT}/api/health`);
  });
}

// Exporta para uso em testes
module.exports = app;
