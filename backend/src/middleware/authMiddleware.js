import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'rising_roots_secret_key_2026';

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err || !user) {
      return res.status(403).json({ success: false, message: 'Invalid or expired session token. Please log in again.' });
    }
    req.user = user;
    next();
  });
}

export function requireAdmin(req, res, next) {
  const dedicatedAdminEmail = (process.env.ADMIN_EMAIL || 'admin@risingroots.com').toLowerCase().trim();
  const userEmail = (req.user?.email || '').toLowerCase().trim();

  if (!req.user || req.user.role !== 'admin' || userEmail !== dedicatedAdminEmail) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden. Administrator privileges required.',
    });
  }

  next();
}
