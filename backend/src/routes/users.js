import { Router } from 'express';
import bcrypt from 'bcrypt';
import { authenticate, authorize } from '../middleware/auth.js';
import { query } from '../config/database.js';
import logger from '../utils/logger.js';

const router = Router();

/**
 * GET /api/users
 * List all users (Admin only)
 */
router.get('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const result = await query(
      `SELECT id, email, name, role, is_active, created_at, last_login 
       FROM users ORDER BY created_at DESC`
    );

    res.json({ users: result.rows });
  } catch (error) {
    logger.error('Error fetching users:', error.message);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

/**
 * PUT /api/users/:id
 * Update user details (Admin only)
 */
router.put('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, role, is_active } = req.body;

    if (!name && !role && is_active === undefined) {
      return res.status(400).json({ error: 'At least one field to update is required' });
    }

    const updates = [];
    const values = [];
    let paramIndex = 1;

    if (name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      values.push(name);
    }
    if (role !== undefined) {
      updates.push(`role = $${paramIndex++}`);
      values.push(role);
    }
    if (is_active !== undefined) {
      updates.push(`is_active = $${paramIndex++}`);
      values.push(is_active);
    }

    values.push(id);
    
    const result = await query(
      `UPDATE users SET ${updates.join(', ')}, updated_at = NOW() 
       WHERE id = $${paramIndex}
       RETURNING id, email, name, role, is_active`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    logger.info(`User ${id} updated by admin ${req.user.id}`);

    res.json({ message: 'User updated successfully', user: result.rows[0] });
  } catch (error) {
    logger.error('Error updating user:', error.message);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

/**
 * DELETE /api/users/:id
 * Delete a user (Admin only)
 */
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent self-deletion
    if (id === req.user.id.toString()) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    const result = await query('DELETE FROM users WHERE id = $1 RETURNING id', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    logger.info(`User ${id} deleted by admin ${req.user.id}`);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    logger.error('Error deleting user:', error.message);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

/**
 * POST /api/users/:id/reset-password
 * Reset user password (Admin only)
 */
router.post('/:id/reset-password', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await query(
      'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
      [hashedPassword, id]
    );

    logger.info(`Password reset for user ${id} by admin ${req.user.id}`);

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    logger.error('Error resetting password:', error.message);
    res.status(500).json({ error: 'Failed to reset password' });
  }
});

export default router;
