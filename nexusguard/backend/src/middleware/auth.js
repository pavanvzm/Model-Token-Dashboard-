import jwt from 'jsonwebtoken';
import { query } from '../config/database.js';

export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  VIEWER: 'viewer'
};

/**
 * Authenticates JWT token from Authorization header
 */
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Fetch user from database to ensure they still exist
    const result = await query(
      'SELECT id, email, role, created_at FROM users WHERE id = $1',
      [decoded.userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'User not found.' });
    }
    
    req.user = result.rows[0];
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token.' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired.' });
    }
    next(error);
  }
};

/**
 * Authorizes based on required roles
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'Insufficient permissions for this action.' 
      });
    }
    next();
  };
};

/**
 * Middleware to ensure user can only access their own resources
 */
export const isOwnerOrAdmin = async (req, res, next) => {
  const { userId } = req.params;
  
  if (req.user.role === ROLES.ADMIN || req.user.id === parseInt(userId)) {
    next();
  } else {
    res.status(403).json({ error: 'Access denied to this resource.' });
  }
};
