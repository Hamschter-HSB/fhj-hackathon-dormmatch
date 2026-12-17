import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';

export const socket = io(SOCKET_URL, {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 10,
  reconnectionDelay: 1000
});

export const getSocket = () => socket;

socket.on('connect', () => {
  console.log('[Socket.io Client] Connected with ID:', socket.id);
});

socket.on('disconnect', () => {
  console.log('[Socket.io Client] Disconnected from server');
});

/**
 * Joins personal user room so the user receives incoming message notifications
 */
export const initSocketUser = (userId) => {
  if (!userId) return;
  if (!socket.connected) {
    socket.connect();
  }
  socket.emit('join_user', { userId });
};

/**
 * Joins a specific conversation thread room
 */
export const joinChatConversation = (conversationId) => {
  if (!conversationId) return;
  socket.emit('join_conversation', { conversationId });
};

/**
 * Leaves a specific conversation thread room
 */
export const leaveChatConversation = (conversationId) => {
  if (!conversationId) return;
  socket.emit('leave_conversation', { conversationId });
};

/**
 * Emits real-time chat message through Socket.io
 */
export const emitChatMessage = (messageData, callback) => {
  socket.emit('send_message', messageData, callback);
};

/**
 * Notifies server that messages in conversation are read
 */
export const emitMarkRead = (conversationId, userId) => {
  if (!conversationId || !userId) return;
  socket.emit('mark_read', { conversationId, userId });
};

/**
 * Emits typing status to conversation partner
 */
export const emitTyping = (conversationId, userId, userName, isTyping) => {
  if (!conversationId) return;
  socket.emit('typing', { conversationId, userId, userName, isTyping });
};
