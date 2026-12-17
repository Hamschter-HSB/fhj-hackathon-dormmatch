const { ChatMessage, User, Listing } = require('../models');

/**
 * Socket.IO Manager (Real-time Live Chat between Students and Landlords)
 */
const initializeSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`[Socket.io] Client connected: ${socket.id}`);

    // User joins their personal room for direct notification alerts
    socket.on('join_user', ({ userId }) => {
      if (userId) {
        socket.join(`user_${userId}`);
        console.log(`[Socket.io] Socket ${socket.id} joined personal room: user_${userId}`);
      }
    });

    // Client joins a specific conversation thread room
    socket.on('join_conversation', ({ conversationId }) => {
      if (conversationId) {
        socket.join(`conversation_${conversationId}`);
        console.log(`[Socket.io] Socket ${socket.id} joined conversation: ${conversationId}`);
      }
    });

    // Client leaves a conversation thread
    socket.on('leave_conversation', ({ conversationId }) => {
      if (conversationId) {
        socket.leave(`conversation_${conversationId}`);
      }
    });

    // User is typing indicator
    socket.on('typing', ({ conversationId, userId, userName, isTyping }) => {
      if (conversationId) {
        socket.to(`conversation_${conversationId}`).emit('user_typing', {
          conversationId,
          userId,
          userName,
          isTyping
        });
      }
    });

    // Send Live Chat Message
    socket.on('send_message', async (data, callback) => {
      try {
        const {
          conversationId,
          senderId,
          senderName,
          senderRole,
          senderAvatar,
          receiverId,
          receiverName,
          receiverRole,
          listingId,
          listingTitle,
          message
        } = data;

        if (!senderId || !receiverId || !message || !message.trim()) {
          if (callback) callback({ success: false, error: 'Invalid message payload' });
          return;
        }

        const msgId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
        const sorted = [senderId, receiverId].sort();
        const effectiveConvId = conversationId || `conv_${sorted[0]}_${sorted[1]}_${listingId || 'general'}`;

        // Persist message in SQLite database
        const savedMessage = await ChatMessage.create({
          id: msgId,
          conversationId: effectiveConvId,
          senderId,
          senderName: senderName || 'User',
          senderRole: senderRole || 'student',
          senderAvatar: senderAvatar || null,
          receiverId,
          receiverName: receiverName || 'Landlord',
          receiverRole: receiverRole || 'landlord',
          listingId: listingId || null,
          listingTitle: listingTitle || null,
          message: message.trim(),
          read: false
        });

        const messagePayload = savedMessage.toJSON();

        // 1. Broadcast to the active conversation room (so active chat participants receive it live)
        io.to(`conversation_${effectiveConvId}`).emit('new_message', messagePayload);

        // 2. Broadcast direct notification to the receiver's personal room (for dashboard alert toast & badge count)
        io.to(`user_${receiverId}`).emit('message_notification', {
          id: msgId,
          conversationId: effectiveConvId,
          senderId,
          senderName,
          senderRole,
          senderAvatar,
          listingId,
          listingTitle,
          message: message.trim(),
          createdAt: messagePayload.createdAt
        });

        if (callback) {
          callback({ success: true, message: messagePayload });
        }
      } catch (err) {
        console.error('[Socket.io] Error in send_message handler:', err.message);
        if (callback) {
          callback({ success: false, error: err.message });
        }
      }
    });

    // Mark messages as read event
    socket.on('mark_read', async ({ conversationId, userId }) => {
      try {
        if (conversationId && userId) {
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
          io.to(`conversation_${conversationId}`).emit('conversation_read', {
            conversationId,
            readBy: userId
          });
        }
      } catch (err) {
        console.error('[Socket.io] Error marking messages read:', err.message);
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);
    });
  });
};

module.exports = { initializeSocket };
