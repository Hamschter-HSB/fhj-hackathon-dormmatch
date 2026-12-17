const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const { ChatMessage, User, Listing } = require('../models');
const { verifyToken } = require('../middlewares/authMiddleware');

function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return verifyToken(req, res, next);
  }
  next();
}

let tableEnsured = false;
async function ensureChatTable() {
  if (tableEnsured) return;
  try {
    await ChatMessage.sync();
    tableEnsured = true;
  } catch (err) {
    console.error('[ChatRoutes] ChatMessage sync error:', err.message);
  }
}

/**
 * Helper to build consistent conversation ID between two users for a listing
 */
function buildConversationId(user1Id, user2Id, listingId = 'general') {
  const sorted = [user1Id, user2Id].sort();
  return `conv_${sorted[0]}_${sorted[1]}_${listingId}`;
}

/**
 * GET /api/chat/conversations
 * Returns active conversations for the authenticated user/landlord
 */
router.get('/conversations', optionalAuth, async (req, res) => {
  await ensureChatTable();
  try {
    const user = req.user;
    const userId = user ? user.id : req.query.userId;

    if (!userId) {
      return res.json({ success: true, conversations: [] });
    }

    // Find all messages involving this user
    const messages = await ChatMessage.findAll({
      where: {
        [Op.or]: [
          { senderId: userId },
          { receiverId: userId }
        ]
      },
      order: [['createdAt', 'DESC']]
    });

    // Group by conversationId
    const conversationsMap = new Map();

    for (const msg of messages) {
      if (!conversationsMap.has(msg.conversationId)) {
        const isSender = msg.senderId === userId;
        const otherUserId = isSender ? msg.receiverId : msg.senderId;
        const otherUserName = isSender ? msg.receiverName : msg.senderName;
        const otherUserRole = isSender ? msg.receiverRole : msg.senderRole;
        const otherUserAvatar = isSender ? null : msg.senderAvatar;

        conversationsMap.set(msg.conversationId, {
          conversationId: msg.conversationId,
          listingId: msg.listingId,
          listingTitle: msg.listingTitle,
          otherUser: {
            id: otherUserId,
            name: otherUserName,
            role: otherUserRole,
            avatar: otherUserAvatar
          },
          lastMessage: {
            id: msg.id,
            text: msg.message,
            senderId: msg.senderId,
            senderName: msg.senderName,
            createdAt: msg.createdAt,
            read: msg.read
          },
          unreadCount: 0
        });
      }

      // Increment unread count if message is addressed to this user and not yet read
      if (msg.receiverId === userId && !msg.read) {
        const conv = conversationsMap.get(msg.conversationId);
        conv.unreadCount += 1;
      }
    }

    // Enrich otherUser avatars if missing from database
    const conversations = Array.from(conversationsMap.values());
    for (const conv of conversations) {
      if (!conv.otherUser.avatar) {
        const otherUserRecord = await User.findByPk(conv.otherUser.id, {
          attributes: ['avatar', 'name', 'role', 'company']
        }).catch(() => null);
        if (otherUserRecord) {
          conv.otherUser.avatar = otherUserRecord.avatar;
          if (otherUserRecord.name) conv.otherUser.name = otherUserRecord.name;
          if (otherUserRecord.role) conv.otherUser.role = otherUserRecord.role;
        }
      }
    }

    return res.json({
      success: true,
      count: conversations.length,
      conversations
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * GET /api/chat/messages/:conversationId
 * Returns full message thread for a conversation and marks messages as read
 */
router.get('/messages/:conversationId', optionalAuth, async (req, res) => {
  await ensureChatTable();
  try {
    const { conversationId } = req.params;
    const user = req.user;
    const userId = user ? user.id : req.query.userId;

    const messages = await ChatMessage.findAll({
      where: { conversationId },
      order: [['createdAt', 'ASC']]
    });

    // Mark messages addressed to current user as read
    if (userId) {
      await ChatMessage.update(
        { read: true },
        {
          where: {
            conversationId,
            receiverId: userId,
            read: false
          }
        }
      );
    }

    return res.json({
      success: true,
      count: messages.length,
      messages
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/chat/messages
 * Sends a message and persists it to SQLite
 */
router.post('/messages', optionalAuth, async (req, res) => {
  await ensureChatTable();
  try {
    const user = req.user;
    const {
      conversationId: reqConversationId,
      senderId: reqSenderId,
      senderName: reqSenderName,
      senderRole: reqSenderRole,
      senderAvatar: reqSenderAvatar,
      receiverId,
      receiverName: reqReceiverName,
      receiverRole: reqReceiverRole,
      listingId,
      listingTitle: reqListingTitle,
      message
    } = req.body;

    const senderId = user ? user.id : reqSenderId;
    const senderName = user ? user.name : reqSenderName;
    const senderRole = user ? user.role : (reqSenderRole || 'student');
    const senderAvatar = user ? user.avatar : reqSenderAvatar;

    if (!senderId || !receiverId || !message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'senderId, receiverId, and message are required.'
      });
    }

    // Determine receiver details if not provided
    let receiverName = reqReceiverName;
    let receiverRole = reqReceiverRole;
    if (!receiverName) {
      const recUser = await User.findByPk(receiverId);
      if (recUser) {
        receiverName = recUser.name;
        receiverRole = recUser.role;
      } else {
        receiverName = 'Landlord / Student';
        receiverRole = 'landlord';
      }
    }

    // Determine listing title if not provided
    let listingTitle = reqListingTitle;
    if (listingId && !listingTitle) {
      const lst = await Listing.findByPk(listingId);
      if (lst) listingTitle = lst.title;
    }

    const conversationId = reqConversationId || buildConversationId(senderId, receiverId, listingId);
    const msgId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

    const newChatMessage = await ChatMessage.create({
      id: msgId,
      conversationId,
      senderId,
      senderName,
      senderRole,
      senderAvatar,
      receiverId,
      receiverName,
      receiverRole: receiverRole || 'landlord',
      listingId: listingId || null,
      listingTitle: listingTitle || null,
      message: message.trim(),
      read: false
    });

    return res.status(201).json({
      success: true,
      message: newChatMessage
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * PUT /api/chat/messages/:conversationId/read
 * Marks all incoming messages in a conversation as read
 */
router.put('/messages/:conversationId/read', optionalAuth, async (req, res) => {
  await ensureChatTable();
  try {
    const { conversationId } = req.params;
    const user = req.user;
    const userId = user ? user.id : req.body.userId;

    if (!userId) {
      return res.status(400).json({ success: false, message: 'User ID is required.' });
    }

    const [updatedCount] = await ChatMessage.update(
      { read: true },
      {
        where: {
          conversationId,
          receiverId: userId,
          read: false
        }
      }
    );

    return res.json({
      success: true,
      updatedCount
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * GET /api/chat/unread-count
 * Returns total unread messages count for badge display in dashboard and navbar
 */
router.get('/unread-count', optionalAuth, async (req, res) => {
  await ensureChatTable();
  try {
    const user = req.user;
    const userId = user ? user.id : req.query.userId;

    if (!userId) {
      return res.json({ success: true, unreadCount: 0 });
    }

    const unreadCount = await ChatMessage.count({
      where: {
        receiverId: userId,
        read: false
      }
    });

    return res.json({
      success: true,
      unreadCount
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/chat/translate
 * Translates incoming chat message texts to target language (default: EN-US) via DeepL API
 */
router.post('/translate', optionalAuth, async (req, res) => {
  try {
    const { texts, text, targetLang = 'EN-US' } = req.body;
    const rawList = Array.isArray(texts)
      ? texts
      : typeof text === 'string'
        ? [text]
        : [];

    const textList = rawList.filter((item) => typeof item === 'string' && item.trim().length > 0);

    if (textList.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one non-empty message text is required for translation.'
      });
    }

    const apiKey = process.env.DEEPL_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: 'DeepL API key is not configured on the server.'
      });
    }

    const normalizedTarget = targetLang.toUpperCase() === 'EN' ? 'EN-US' : targetLang.toUpperCase();
    const deeplEndpoint = apiKey.endsWith(':fx')
      ? 'https://api-free.deepl.com/v2/translate'
      : 'https://api.deepl.com/v2/translate';

    const response = await fetch(deeplEndpoint, {
      method: 'POST',
      headers: {
        Authorization: `DeepL-Auth-Key ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text: textList,
        target_lang: normalizedTarget
      })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        message: data.message || `DeepL API returned status ${response.status}`
      });
    }

    const translations = (data.translations || []).map((item) => ({
      text: item.text,
      detectedSourceLang: item.detected_source_language
    }));

    return res.json({
      success: true,
      targetLang: normalizedTarget,
      translations
    });
  } catch (err) {
    console.error('[ChatRoutes] Translation error:', err.message);
    return res.status(500).json({
      success: false,
      message: `Translation failed: ${err.message}`
    });
  }
});

module.exports = router;
