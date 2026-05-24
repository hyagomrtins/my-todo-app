/**
 * Middleware de validação com Zod.
 * 
 * Factory function que recebe um schema Zod e retorna um middleware
 * que valida req.body antes de prosseguir para o handler.
 */

/**
 * Cria um middleware de validação para o schema fornecido.
 * 
 * @param {import('zod').ZodSchema} schema - Schema Zod para validação
 * @returns {Function} Middleware Express
 * 
 * @example
 * const { z } = require('zod');
 * const schema = z.object({ email: z.string().email() });
 * router.post('/register', validate(schema), handler);
 */
function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      // Formata os erros do Zod para resposta amigável
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
        code: issue.code,
      }));

      return res.status(400).json({
        error: 'Dados de entrada inválidos.',
        details: errors,
      });
    }

    // Substitui req.body pelos dados validados e sanitizados
    req.body = result.data;
    next();
  };
}

module.exports = { validate };
