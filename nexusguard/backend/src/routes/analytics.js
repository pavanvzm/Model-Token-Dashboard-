import { Router } from 'express';
import { query } from '../config/database.js';
import { authenticate } from '../middleware/auth.js';
import { ROLES } from '../middleware/auth.js';
import { logger } from '../utils/logger.js';

const router = Router();

/**
 * GET /api/analytics/overview
 * Get token usage overview
 */
router.get('/overview', authenticate, async (req, res) => {
  try {
    let userIdCondition = '';
    let params = [];
    
    if (req.user.role !== ROLES.ADMIN) {
      userIdCondition = 'WHERE user_id = $1';
      params = [req.user.id];
    }
    
    const result = await query(`
      SELECT 
        COUNT(*) as total_keys,
        SUM(CASE WHEN is_active THEN 1 ELSE 0 END) as active_keys,
        COUNT(DISTINCT provider) as providers_count
      FROM api_keys ${userIdCondition}
    `, params);
    
    res.json({ overview: result.rows[0] });
  } catch (error) {
    logger.error('Analytics overview error:', error);
    throw error;
  }
});

/**
 * GET /api/analytics/usage
 * Get token usage by time period
 */
router.get('/usage', authenticate, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    
    let userIdCondition = '';
    let params = [days];
    
    if (req.user.role !== ROLES.ADMIN) {
      userIdCondition = 'AND user_id = $2';
      params = [days, req.user.id];
    }
    
    const result = await query(`
      SELECT 
        DATE(timestamp) as date,
        SUM(prompt_tokens) as total_prompt,
        SUM(completion_tokens) as total_completion,
        SUM(total_tokens) as total_tokens
      FROM token_usage 
      WHERE timestamp >= NOW() - INTERVAL '${days} days' ${userIdCondition}
      GROUP BY DATE(timestamp)
      ORDER BY date DESC
    `, params);
    
    res.json({ usage: result.rows });
  } catch (error) {
    logger.error('Usage analytics error:', error);
    throw error;
  }
});

/**
 * GET /api/analytics/audit-logs
 * Get audit logs (Admin only)
 */
router.get('/audit-logs', authenticate, async (req, res) => {
  try {
    if (req.user.role !== ROLES.ADMIN) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    const { limit = 100, offset = 0 } = req.query;
    
    const result = await query(`
      SELECT al.*, u.email as user_email
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      ORDER BY al.timestamp DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);
    
    res.json({ logs: result.rows, total: result.rowCount });
  } catch (error) {
    logger.error('Audit logs error:', error);
    throw error;
  }
});

/**
 * GET /api/analytics/providers
 * Get usage breakdown by provider
 */
router.get('/providers', authenticate, async (req, res) => {
  try {
    let joinCondition = '';
    
    if (req.user.role !== ROLES.ADMIN) {
      joinCondition = `JOIN api_keys ak ON tu.key_id = ak.id AND ak.user_id = ${req.user.id}`;
    }
    
    const result = await query(`
      SELECT 
        ak.provider,
        COUNT(*) as request_count,
        SUM(tu.total_tokens) as total_tokens,
        AVG(tu.total_tokens) as avg_tokens
      FROM token_usage tu
      JOIN api_keys ak ON tu.key_id = ak.id ${joinCondition}
      GROUP BY ak.provider
      ORDER BY total_tokens DESC
    `);
    
    res.json({ providers: result.rows });
  } catch (error) {
    logger.error('Provider analytics error:', error);
    throw error;
  }
});

export default router;
