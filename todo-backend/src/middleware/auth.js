/**
 * Middleware de autenticação JWT.
 * 
 * Verifica o token Bearer no header Authorization e
 * anexa os dados do usuário em req.user para uso nas rotas protegidas.
 */

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'default-dev-secret-change-me';

/**
 * Middleware que verifica a autenticidade do token JWT.
 * 
 * Espera o header: Authorization: Bearer <token>
 * Em caso de sucesso, popula req.user com { id, email, name }.
 */
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Token de autenticação não fornecido.' });
  }

  // Formato esperado: "Bearer <token>"
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ error: 'Formato de token inválido. Use: Bearer <token>' });
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Anexa dados do usuário à requisição
    req.user = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name,
    };

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expirado. Faça login novamente.' });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Token inválido.' });
    }
    return res.status(401).json({ error: 'Falha na autenticação.' });
  }
}

module.exports = { verifyToken, JWT_SECRET };
