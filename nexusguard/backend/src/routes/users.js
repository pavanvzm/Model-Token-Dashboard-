import { Router } from 'express';
import bcrypt from 'bcrypt';
import { query } from '../config/database.js';
import { authenticate, authorize, ROLES } from '../middleware/auth.js';
import { hash } from '../utils/encryption.js';
import { logger } from '../utils/logger.js';

const router = Router();

/**
 * GET /api/users
 * List all users (Admin only)
 */
router.get('/', authenticate, authorize(ROLES.ADMIN), async (req, res) => {
  try {
    const result = await query(
      'SELECT id, email, role, created_at, last_login FROM users ORDER BY created_at DESC'
    );
    res.json({ users: result.rows });
  } catch (error) {
    logger.error('List users error:', error);
    throw error;
  }
});

/**
 * PUT /api/users/:id/role
 * Update user role (Admin only)
 */
router.put('/:id/role', authenticate, authorize(ROLES.ADMIN), async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    
    if (!['admin', 'user', 'viewer'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }
    
    const result = await query(
      'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, email, role',
      [role, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Audit
    await query(
      'INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'ROLE_CHANGED', `User ${id} role changed to ${role}`, hash(req.ip || '')]
    );

    res.json({ message: 'Role updated', user: result.rows[0] });
  } catch (error) {
    logger.error('Update role error:', error);
    throw error;
  }
});

/**
 * DELETE /api/users/:id
 * Delete user (Admin only)
 */
router.delete('/:id', authenticate, authorize(ROLES.ADMIN), async (req, res) => {
  try {
    const { id } = req.params;
    
    // Prevent self-deletion
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }
    
    await query('DELETE FROM users WHERE id = $1', [id]);
    
    // Audit
    await query(
      'INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'USER_DELETED', `User ${id} deleted`, hash(req.ip || '')]
    );

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    logger.error('Delete user error:', error);
    throw error;
  }
});

export default router;
