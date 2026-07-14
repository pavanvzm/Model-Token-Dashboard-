import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { query } from '../config/database.js';
import logger from '../utils/logger.js';

const router = Router();

/**
 * GET /api/analytics/usage
 * Get token usage statistics
 */
router.get('/usage', authenticate, async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const is_admin = req.user.role === 'admin';

    let userCondition = is_admin ? '' : `AND ak.user_id = $2`;
    const params = is_admin ? [days] : [days, req.user.id];

    const result = await query(
      `SELECT 
         ak.provider,
         COUNT(*) as total_requests,
         SUM(tu.input_tokens + tu.output_tokens) as total_tokens,
         SUM(tu.input_tokens) as input_tokens,
         SUM(tu.output_tokens) as output_tokens,
         DATE(MAX(tu.timestamp)) as last_used
       FROM token_usage tu
       JOIN api_keys ak ON tu.api_key_id = ak.id
       WHERE tu.timestamp >= NOW() - INTERVAL '${days} days'
       ${userCondition}
       GROUP BY ak.provider
       ORDER BY total_tokens DESC`,
      params
    );

    res.json({ analytics: result.rows });
  } catch (error) {
    logger.error('Error fetching usage analytics:', error.message);
    res.status(500).json({ error: 'Failed to fetch usage analytics' });
  }
});

/**
 * GET /api/analytics/daily
 * Get daily token usage for charts
 */
router.get('/daily', authenticate, async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const is_admin = req.user.role === 'admin';

    let userCondition = is_admin ? '' : `AND ak.user_id = $2`;
    const params = is_admin ? [days] : [days, req.user.id];

    const result = await query(
      `SELECT 
         DATE(tu.timestamp) as date,
         SUM(tu.input_tokens + tu.output_tokens) as total_tokens,
         COUNT(*) as requests
       FROM token_usage tu
       JOIN api_keys ak ON tu.api_key_id = ak.id
       WHERE tu.timestamp >= NOW() - INTERVAL '${days} days'
       ${userCondition}
       GROUP BY DATE(tu.timestamp)
       ORDER BY date ASC`,
      params
    );

    res.json({ dailyUsage: result.rows });
  } catch (error) {
    logger.error('Error fetching daily analytics:', error.message);
    res.status(500).json({ error: 'Failed to fetch daily analytics' });
  }
});

/**
 * GET /api/analytics/audit
 * Get audit logs (Admin only)
 */
router.get('/audit', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { limit = 100 } = req.query;

    const result = await query(
      `SELECT id, user_id, action, resource_type, resource_id, details, ip_address, timestamp
       FROM audit_logs
       ORDER BY timestamp DESC
       LIMIT $1`,
      [parseInt(limit)]
    );

    res.json({ auditLogs: result.rows });
  } catch (error) {
    logger.error('Error fetching audit logs:', error.message);
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

/**
 * GET /api/analytics/system
 * Get system health metrics (Admin only)
 */
router.get('/system', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    // Get counts
    const usersCount = await query('SELECT COUNT(*) as count FROM users');
    const keysCount = await query('SELECT COUNT(*) as count FROM api_keys WHERE is_active = true');
    const auditCount = await query("SELECT COUNT(*) as count FROM audit_logs WHERE timestamp >= NOW() - INTERVAL '24 hours'");

    res.json({
      system: {
        totalUsers: parseInt(usersCount.rows[0].count),
        activeKeys: parseInt(keysCount.rows[0].count),
        auditLogsLast24h: parseInt(auditCount.rows[0].count),
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Error fetching system metrics:', error.message);
    res.status(500).json({ error: 'Failed to fetch system metrics' });
  }
});

export default router;
