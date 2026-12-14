// Middleware: exige um token JWT válido no cabeçalho "Authorization: Bearer <token>".
const jwt = require('jsonwebtoken');

module.exports = function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Missing token.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, email: payload.email, username: payload.username };
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
};
