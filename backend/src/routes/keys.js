import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { query } from '../config/database.js';
import { encrypt, decrypt, hash } from '../utils/encryption.js';
import logger from '../utils/logger.js';

const router = Router();

/**
 * GET /api/keys
 * List all API keys for current user (or all if admin)
 */
router.get('/', authenticate, async (req, res) => {
  try {
    let result;
    
    if (req.user.role === 'admin') {
      result = await query(
        `SELECT id, user_id, provider, name, created_at, last_used, is_active 
         FROM api_keys ORDER BY created_at DESC`
      );
    } else {
      result = await query(
        `SELECT id, user_id, provider, name, created_at, last_used, is_active 
         FROM api_keys WHERE user_id = $1 ORDER BY created_at DESC`,
        [req.user.id]
      );
    }

    res.json({ keys: result.rows });
  } catch (error) {
    logger.error('Error fetching keys:', error.message);
    res.status(500).json({ error: 'Failed to fetch API keys' });
  }
});

/**
 * POST /api/keys
 * Add a new encrypted API key
 */
router.post('/', authenticate, async (req, res) => {
  try {
    const { provider, name, keyValue } = req.body;

    if (!provider || !keyValue) {
      return res.status(400).json({ error: 'Provider and key value are required' });
    }

    // Encrypt the API key (ZERO-KNOWLEDGE: never stored in plaintext)
    const encryptedKey = encrypt(keyValue);
    const keyHash = hash(keyValue); // For duplicate detection without storing plaintext

    const result = await query(
      `INSERT INTO api_keys (user_id, provider, name, encrypted_key, key_hash)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, provider, name, created_at, is_active`,
      [req.user.id, provider, name || `${provider} Key`, encryptedKey, keyHash]
    );

    logger.info(`API key added for user ${req.user.id}: ${provider}`);

    res.status(201).json({
      message: 'API key added successfully',
      key: result.rows[0],
    });
  } catch (error) {
    logger.error('Error adding API key:', error.message);
    res.status(500).json({ error: 'Failed to add API key' });
  }
});

/**
 * DELETE /api/keys/:id
 * Delete an API key
 */
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    // Check ownership or admin
    const keyCheck = await query(
      'SELECT user_id FROM api_keys WHERE id = $1',
      [id]
    );

    if (keyCheck.rows.length === 0) {
      return res.status(404).json({ error: 'API key not found' });
    }

    const isOwner = keyCheck.rows[0].user_id === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Not authorized to delete this key' });
    }

    await query('DELETE FROM api_keys WHERE id = $1', [id]);
    logger.info(`API key ${id} deleted by user ${req.user.id}`);

    res.json({ message: 'API key deleted successfully' });
  } catch (error) {
    logger.error('Error deleting API key:', error.message);
    res.status(500).json({ error: 'Failed to delete API key' });
  }
});

/**
 * POST /api/keys/:id/rotate
 * Rotate an API key (old key becomes inactive, new one created)
 */
router.post('/:id/rotate', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { newKeyValue } = req.body;

    if (!newKeyValue) {
      return res.status(400).json({ error: 'New key value is required' });
    }

    // Verify ownership
    const keyCheck = await query(
      'SELECT user_id, provider FROM api_keys WHERE id = $1',
      [id]
    );

    if (keyCheck.rows.length === 0) {
      return res.status(404).json({ error: 'API key not found' });
    }

    const isOwner = keyCheck.rows[0].user_id === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Deactivate old key
    await query('UPDATE api_keys SET is_active = false WHERE id = $1', [id]);

    // Create new key
    const encryptedKey = encrypt(newKeyValue);
    const keyHash = hash(newKeyValue);

    const result = await query(
      `INSERT INTO api_keys (user_id, provider, name, encrypted_key, key_hash)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, provider, name, created_at, is_active`,
      [req.user.id, keyCheck.rows[0].provider, `${keyCheck.rows[0].provider} Key (Rotated)`, encryptedKey, keyHash]
    );

    logger.info(`API key ${id} rotated by user ${req.user.id}`);

    res.json({
      message: 'API key rotated successfully',
      key: result.rows[0],
    });
  } catch (error) {
    logger.error('Error rotating API key:', error.message);
    res.status(500).json({ error: 'Failed to rotate API key' });
  }
});

export default router;
