/**
 * Middleware de log de auditoria.
 * 
 * Registra ações do usuário na tabela audit_logs após a resposta
 * ser enviada com sucesso (status 2xx).
 * Retenção permanente conforme requisito do sistema.
 */

const db = require('../db');
const { v4: uuidv4 } = require('uuid');

// Statement preparado para inserção performática
const insertAuditLog = db.prepare(`
  INSERT INTO audit_logs (id, userId, action, entity, entityId, details, createdAt)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

/**
 * Factory que cria um middleware de auditoria.
 * 
 * Registra a ação após a resposta ser finalizada.
 * Só registra se o status HTTP for 2xx (sucesso).
 * 
 * @param {string} action - Ação realizada (ex: 'CREATE', 'UPDATE', 'DELETE')
 * @param {string} entity - Entidade afetada (ex: 'task', 'category', 'tag')
 * @returns {Function} Middleware Express
 * 
 * @example
 * router.post('/', auditLog('CREATE', 'task'), handler);
 */
function auditLog(action, entity) {
  return (req, res, next) => {
    // Salva o método original de json para interceptar a resposta
    const originalJson = res.json.bind(res);

    res.json = function (body) {
      // Registra apenas se a resposta foi bem-sucedida
      if (res.statusCode >= 200 && res.statusCode < 300) {
        try {
          const entityId = req.params.id || body?.id || body?.task?.id || null;
          const userId = req.user?.id || null;

          // Detalhes da operação (resumo do body, sem dados sensíveis)
          const details = JSON.stringify({
            method: req.method,
            path: req.originalUrl,
            ip: req.ip,
            userAgent: req.get('User-Agent'),
          });

          insertAuditLog.run(
            uuidv4(),
            userId,
            action,
            entity,
            entityId,
            details,
            new Date().toISOString()
          );
        } catch (err) {
          // Não deve bloquear a resposta em caso de falha no audit log
          console.error('[AUDIT LOG ERRO]', err.message);
        }
      }

      // Chama o json original para enviar a resposta
      return originalJson(body);
    };

    next();
  };
}

module.exports = { auditLog };
