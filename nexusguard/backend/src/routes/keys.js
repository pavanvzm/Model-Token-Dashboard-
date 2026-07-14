import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { query } from '../config/database.js';
import { authenticate, authorize, ROLES } from '../middleware/auth.js';
import { encrypt, hash, generateSecureId } from '../utils/encryption.js';
import { logger } from '../utils/logger.js';

const router = Router();

const PROVIDERS = ['openai', 'anthropic', 'google', 'azure', 'aws'];

/**
 * GET /api/keys
 * List API keys (filtered by user role)
 */
router.get('/', authenticate, async (req, res) => {
  try {
    let result;
    
    if (req.user.role === ROLES.ADMIN) {
      result = await query(
        'SELECT id, user_id, provider, key_prefix, created_at, last_used, is_active FROM api_keys ORDER BY created_at DESC'
      );
    } else {
      result = await query(
        'SELECT id, user_id, provider, key_prefix, created_at, last_used, is_active FROM api_keys WHERE user_id = $1 ORDER BY created_at DESC',
        [req.user.id]
      );
    }
    
    res.json({ keys: result.rows });
  } catch (error) {
    logger.error('List keys error:', error);
    throw error;
  }
});

/**
 * POST /api/keys
 * Add a new API key (encrypted at rest)
 */
router.post('/', authenticate, [
  body('provider').isIn(PROVIDERS),
  body('key').notEmpty().isLength({ min: 10 }),
  body('name').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { provider, key, name } = req.body;
    
    // Encrypt the key immediately - ZERO KNOWLEDGE
    const encryptedKey = encrypt(key);
    const keyPrefix = key.substring(0, 8) + '...';
    const keyId = generateSecureId(16);
    
    const result = await query(
      `INSERT INTO api_keys (id, user_id, provider, encrypted_key, key_prefix, name) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING id, provider, key_prefix, name, created_at`,
      [keyId, req.user.id, provider, encryptedKey, keyPrefix, name || `${provider}_key`]
    );

    // Audit log
    await query(
      'INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'KEY_ADDED', `New ${provider} key added`, hash(req.ip || '')]
    );

    logger.info(`API key added for user ${req.user.id}, provider: ${provider}`);
    res.status(201).json({ 
      message: 'API key stored securely',
      key: result.rows[0]
    });
  } catch (error) {
    logger.error('Add key error:', error);
    throw error;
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
    const keyCheck = await query('SELECT user_id FROM api_keys WHERE id = $1', [id]);
    if (keyCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Key not found' });
    }
    
    if (req.user.role !== ROLES.ADMIN && keyCheck.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    await query('DELETE FROM api_keys WHERE id = $1', [id]);
    
    // Audit
    await query(
      'INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'KEY_DELETED', `Key ${id} deleted`, hash(req.ip || '')]
    );

    res.json({ message: 'Key deleted successfully' });
  } catch (error) {
    logger.error('Delete key error:', error);
    throw error;
  }
});

/**
 * POST /api/keys/:id/rotate
 * Rotate an API key (seamless rotation)
 */
router.post('/:id/rotate', authenticate, [
  body('newKey').notEmpty().isLength({ min: 10 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { newKey } = req.body;
    
    // Check ownership
    const keyCheck = await query('SELECT user_id, provider FROM api_keys WHERE id = $1', [id]);
    if (keyCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Key not found' });
    }
    
    if (req.user.role !== ROLES.ADMIN && keyCheck.rows[0].user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Encrypt new key
    const encryptedKey = encrypt(newKey);
    const keyPrefix = newKey.substring(0, 8) + '...';
    
    await query(
      'UPDATE api_keys SET encrypted_key = $1, key_prefix = $2, rotated_at = NOW() WHERE id = $3',
      [encryptedKey, keyPrefix, id]
    );

    // Audit
    await query(
      'INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'KEY_ROTATED', `Key ${id} rotated`, hash(req.ip || '')]
    );

    res.json({ message: 'Key rotated successfully', keyPrefix });
  } catch (error) {
    logger.error('Rotate key error:', error);
    throw error;
  }
});

export default router;
