// src/middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Employee = require('../models/Employee');

/**
 * verifyToken - verifies JWT and attaches user info to req.user
 */
const verifyToken = async (req, res, next) => {
  try {
    const header = req.headers.authorization || req.headers.Authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authorization token missing' });
    }

    const token = header.split(' ')[1];
    const secret = process.env.JWT_SECRET || 'dev_jwt_secret';

    const decoded = jwt.verify(token, secret);

    // Attach basic user info (id, role, email) to req.user
    req.user = { id: decoded.id, role: decoded.role, email: decoded.email };
    return next();
  } catch (err) {
    console.error('verifyToken error', err);
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

/**
 * requireAdmin - ensures the caller's role is admin
 */
const requireAdmin = (req, res, next) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Not authenticated' });
  if (req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Forbidden: Admins only' });
  }
  return next();
};

function requireAdminOrSelf(req, res, next) {
  // allow admin OR the user who owns the resource (id matches)
  const user = req.user;
  const id = req.params.id;
  if (!user) return res.status(401).json({ success:false, message: "Not authenticated" });

  const isAdmin = user.role === "admin";
  const isSelf = String(user.id) === String(id) || String(user._id) === String(id);

  if (!isAdmin && !isSelf) {
    return res.status(403).json({ success:false, message: "Forbidden — you don't have access." });
  }
  next();
}
module.exports = { verifyToken, requireAdmin, requireAdminOrSelf };
