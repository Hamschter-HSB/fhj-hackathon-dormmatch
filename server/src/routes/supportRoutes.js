const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { SupportTicket, User } = require('../models');
const { verifyToken } = require('../middlewares/authMiddleware');

function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return verifyToken(req, res, next);
  }
  next();
}

let tableEnsured = false;
async function ensureTicketTable() {
  if (tableEnsured) return;
  try {
    await SupportTicket.sync();
    tableEnsured = true;
  } catch (err) {
    console.error('[SupportRoutes] Table sync error:', err.message);
  }
}

/**
 * GET /api/support
 * List tickets. Admins see all tickets; students/landlords see only their own tickets.
 */
router.get('/', optionalAuth, async (req, res) => {
  await ensureTicketTable();
  try {
    const { status, category, search, userId } = req.query;
    const user = req.user;

    // Determine authorization scope
    const scopeConditions = [];
    if (!user) {
      if (userId) {
        scopeConditions.push({ userId });
      } else {
        return res.json({
          success: true,
          count: 0,
          tickets: [],
          stats: { total: 0, open: 0, in_progress: 0, resolved: 0 }
        });
      }
    } else if (user.role !== 'admin') {
      scopeConditions.push({
        [Op.or]: [
          { userId: user.id },
          { userEmail: user.email }
        ]
      });
    } else if (userId) {
      scopeConditions.push({ userId });
    }

    const scopeWhere = scopeConditions.length > 0 ? { [Op.and]: scopeConditions } : {};

    // Compute stats across all tickets in scope (unfiltered by status/search)
    const allScopeTickets = await SupportTicket.findAll({
      where: scopeWhere,
      attributes: ['id', 'status']
    });

    const stats = {
      total: allScopeTickets.length,
      open: allScopeTickets.filter(t => t.status === 'open').length,
      in_progress: allScopeTickets.filter(t => t.status === 'in_progress').length,
      resolved: allScopeTickets.filter(t => t.status === 'resolved').length
    };

    // Build filter conditions for the requested subset
    const filterConditions = [...scopeConditions];

    if (status && status !== 'all') {
      filterConditions.push({ status });
    }

    if (category && category !== 'all') {
      filterConditions.push({ category });
    }

    if (search) {
      const term = `%${search.toLowerCase()}%`;
      filterConditions.push({
        [Op.or]: [
          { subject: { [Op.like]: term } },
          { message: { [Op.like]: term } },
          { ticketNumber: { [Op.like]: term } },
          { userName: { [Op.like]: term } },
          { userEmail: { [Op.like]: term } }
        ]
      });
    }

    const where = filterConditions.length > 0 ? { [Op.and]: filterConditions } : {};

    const tickets = await SupportTicket.findAll({
      where,
      order: [['createdAt', 'DESC']]
    });

    return res.json({
      success: true,
      count: tickets.length,
      tickets,
      stats
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

/**
 * POST /api/support
 * Submit a new support ticket.
 */
router.post('/', optionalAuth, async (req, res) => {
  await ensureTicketTable();
  try {
    const { subject, category, message, priority, userId, userName, userEmail, userRole } = req.body;
    const user = req.user || {};

    if (!subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Subject and message are required to submit a support ticket.'
      });
    }

    const ticketNumber = `DM-SUP-${Math.floor(10000 + Math.random() * 90000)}`;

    const ticket = await SupportTicket.create({
      ticketNumber,
      userId: user.id || userId || null,
      userName: user.name || userName || 'Guest User',
      userEmail: user.email || userEmail || 'support-guest@dormmatch.at',
      userRole: user.role || userRole || 'student',
      category: category || 'General Support',
      priority: priority || 'Normal',
      subject: subject.trim(),
      message: message.trim(),
      status: 'open'
    });

    console.log(`[Support] New Ticket ${ticketNumber} created by ${ticket.userName} (${ticket.userEmail}): [${ticket.category}] ${ticket.subject}`);

    return res.status(201).json({
      success: true,
      ticketId: ticketNumber,
      ticket,
      message: `Support ticket #${ticketNumber} created successfully! Our Vienna support team will reply within 24 hours.`
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
});

/**
 * PUT /api/support/:id/reply
 * Admin responds to support ticket and updates status.
 */
router.put('/:id/reply', optionalAuth, async (req, res) => {
  await ensureTicketTable();
  try {
    const { adminReply, status, repliedBy } = req.body;
    const ticket = await SupportTicket.findByPk(req.params.id) || await SupportTicket.findOne({ where: { ticketNumber: req.params.id } });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Support ticket not found.'
      });
    }

    if (!adminReply || !adminReply.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an admin reply message.'
      });
    }

    const responderName = req.user?.name || repliedBy || 'DormMatch Support Team (Admin)';

    await ticket.update({
      adminReply: adminReply.trim(),
      repliedAt: new Date().toISOString(),
      repliedBy: responderName,
      status: status || 'resolved'
    });

    console.log(`[Support] Ticket ${ticket.ticketNumber} replied by ${responderName}. Status: ${ticket.status}`);

    return res.json({
      success: true,
      message: `Reply sent and ticket #${ticket.ticketNumber} marked as ${ticket.status.toUpperCase()}!`,
      ticket
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
});

/**
 * PUT /api/support/:id/status
 * Update ticket status (e.g. open -> in_progress -> resolved -> closed).
 */
router.put('/:id/status', optionalAuth, async (req, res) => {
  await ensureTicketTable();
  try {
    const { status } = req.body;
    const ticket = await SupportTicket.findByPk(req.params.id) || await SupportTicket.findOne({ where: { ticketNumber: req.params.id } });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Support ticket not found.'
      });
    }

    await ticket.update({ status: status || 'in_progress' });

    return res.json({
      success: true,
      message: `Ticket #${ticket.ticketNumber} status changed to ${status}.`,
      ticket
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
});

module.exports = router;
