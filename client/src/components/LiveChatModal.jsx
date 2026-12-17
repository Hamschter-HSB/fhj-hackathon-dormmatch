import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Send,
  X,
  Search,
  Building2,
  GraduationCap,
  Check,
  CheckCheck,
  Clock,
  Sparkles,
  User,
  ShieldCheck,
  ArrowLeft,
  Languages,
  Loader2
} from 'lucide-react';
import { api } from '../services/api';
import {
  socket,
  joinChatConversation,
  leaveChatConversation,
  emitChatMessage,
  emitMarkRead,
  emitTyping
} from '../services/socketService';

export function LiveChatModal({
  isOpen,
  onClose,
  currentUser,
  initialRecipient = null,
  onShowToast,
  onUnreadCountChange
}) {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [conversationsLoading, setConversationsLoading] = useState(false);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [isMobileListVisible, setIsMobileListVisible] = useState(true);
  const [autoTranslateEnabled, setAutoTranslateEnabled] = useState(false);
  const [translations, setTranslations] = useState({});
  const [isTranslating, setIsTranslating] = useState(false);

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const autoTranslateRef = useRef(false);
  const translationsRef = useRef({});

  const updateAutoTranslate = (enabled) => {
    autoTranslateRef.current = enabled;
    setAutoTranslateEnabled(enabled);
  };

  const mergeTranslations = (newEntries) => {
    const updated = { ...translationsRef.current, ...newEntries };
    translationsRef.current = updated;
    setTranslations(updated);
  };

  const translateIncomingMessages = async (msgList) => {
    const pending = (msgList || []).filter(
      (m) =>
        m.senderId !== currentUser?.id &&
        typeof m.message === 'string' &&
        m.message.trim().length > 0 &&
        !translationsRef.current[m.id]
    );

    if (pending.length === 0) return;

    setIsTranslating(true);
    try {
      const res = await api.chat.translate(
        pending.map((m) => m.message),
        'EN-US'
      );
      if (res?.success && Array.isArray(res.translations)) {
        const mapped = {};
        pending.forEach((m, index) => {
          const item = res.translations[index];
          if (item) {
            mapped[m.id] = {
              text: item.text,
              detectedSourceLang: item.detectedSourceLang
            };
          }
        });
        mergeTranslations(mapped);
      }
    } catch (err) {
      if (onShowToast) {
        onShowToast(`Translation error: ${err.message}`, 'error');
      }
    } finally {
      setIsTranslating(false);
    }
  };

  const handleToggleTranslate = async () => {
    if (autoTranslateEnabled) {
      updateAutoTranslate(false);
      return;
    }
    updateAutoTranslate(true);
    await translateIncomingMessages(messages);
  };

  // Dynamic Chat Input Height Resizing (Default 48px, compact & draggable)
  const [inputHeight, setInputHeight] = useState(48);
  const [isDraggingHeight, setIsDraggingHeight] = useState(false);
  const dragStartYRef = useRef(0);
  const dragStartHeightRef = useRef(48);

  const handleStartResize = (e) => {
    e.preventDefault();
    setIsDraggingHeight(true);
    dragStartYRef.current = e.clientY;
    dragStartHeightRef.current = inputHeight;
  };

  useEffect(() => {
    if (!isDraggingHeight) return;

    const handleMouseMove = (e) => {
      const deltaY = dragStartYRef.current - e.clientY;
      const newHeight = Math.min(Math.max(dragStartHeightRef.current + deltaY, 40), 220);
      setInputHeight(newHeight);
    };

    const handleMouseUp = () => {
      setIsDraggingHeight(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingHeight]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Helper to construct deterministic conversation ID
  const getConversationId = (user1Id, user2Id, listingId = 'general') => {
    const sorted = [user1Id, user2Id].sort();
    return `conv_${sorted[0]}_${sorted[1]}_${listingId || 'general'}`;
  };

  // Fetch all conversations for current user
  const fetchConversations = async (autoSelectId = null) => {
    if (!currentUser) return;
    setConversationsLoading(true);
    try {
      const res = await api.chat.getConversations({ userId: currentUser.id });
      const convList = res.conversations || [];
      setConversations(convList);

      // Refresh global unread count
      if (onUnreadCountChange) {
        const totalUnread = convList.reduce((acc, c) => acc + (c.unreadCount || 0), 0);
        onUnreadCountChange(totalUnread);
      }

      if (autoSelectId) {
        const found = convList.find((c) => c.conversationId === autoSelectId);
        if (found) {
          selectConversation(found);
        }
      }
    } catch (err) {
      console.error('Error fetching conversations:', err);
    } finally {
      setConversationsLoading(false);
    }
  };

  // Select a conversation and load messages
  const selectConversation = async (conv) => {
    if (activeConversation && activeConversation.conversationId !== conv.conversationId) {
      leaveChatConversation(activeConversation.conversationId);
    }

    setActiveConversation(conv);
    setIsMobileListVisible(false);
    joinChatConversation(conv.conversationId);
    setMessagesLoading(true);

    try {
      const res = await api.chat.getMessages(conv.conversationId, { userId: currentUser.id });
      const loadedMessages = res.messages || [];
      setMessages(loadedMessages);
      emitMarkRead(conv.conversationId, currentUser.id);
      if (autoTranslateRef.current) {
        translateIncomingMessages(loadedMessages);
      }

      // Decrement conversation's unread count locally
      setConversations((prev) =>
        prev.map((c) => (c.conversationId === conv.conversationId ? { ...c, unreadCount: 0 } : c))
      );

      // Refresh global unread count
      if (onUnreadCountChange) {
        const countRes = await api.chat.getUnreadCount({ userId: currentUser.id });
        onUnreadCountChange(countRes.unreadCount || 0);
      }
    } catch (err) {
      console.error('Error loading messages:', err);
    } finally {
      setMessagesLoading(false);
    }
  };

  // When modal opens or initialRecipient changes:
  useEffect(() => {
    if (!isOpen || !currentUser) return;

    if (initialRecipient) {
      const targetUserId = initialRecipient.landlordId || initialRecipient.studentId;
      const targetName = initialRecipient.landlordName || initialRecipient.studentName;
      const targetAvatar = initialRecipient.landlordAvatar || initialRecipient.studentAvatar;
      const targetRole = initialRecipient.landlordId ? 'landlord' : 'student';
      const listingId = initialRecipient.listingId || 'general';
      const listingTitle = initialRecipient.listingTitle || 'Student Accommodation';

      const convId = getConversationId(currentUser.id, targetUserId, listingId);

      const virtualConv = {
        conversationId: convId,
        listingId,
        listingTitle,
        otherUser: {
          id: targetUserId,
          name: targetName,
          role: targetRole,
          avatar: targetAvatar
        },
        unreadCount: 0
      };

      fetchConversations().then(() => {
        selectConversation(virtualConv);
      });
    } else {
      fetchConversations();
    }
  }, [isOpen, initialRecipient?.listingId, initialRecipient?.landlordId, currentUser?.id]);

  // Scroll to bottom when messages update
  useEffect(() => {
    scrollToBottom();
  }, [messages, partnerTyping]);

  // Socket.io real-time event listeners
  useEffect(() => {
    const handleNewMessage = (newMsg) => {
      // If the incoming message belongs to currently open conversation:
      if (activeConversation && newMsg.conversationId === activeConversation.conversationId) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === newMsg.id)) return prev;
          return [...prev, newMsg];
        });
        if (newMsg.receiverId === currentUser?.id) {
          emitMarkRead(newMsg.conversationId, currentUser.id);
        }
        if (newMsg.senderId !== currentUser?.id && autoTranslateRef.current) {
          translateIncomingMessages([newMsg]);
        }
      }

      // Update conversations list with latest message & increment unread if not active
      setConversations((prev) => {
        const exists = prev.some((c) => c.conversationId === newMsg.conversationId);
        if (exists) {
          return prev.map((c) => {
            if (c.conversationId === newMsg.conversationId) {
              const isActive = activeConversation?.conversationId === newMsg.conversationId;
              const isForMe = newMsg.receiverId === currentUser?.id;
              return {
                ...c,
                lastMessage: {
                  id: newMsg.id,
                  text: newMsg.message,
                  senderId: newMsg.senderId,
                  senderName: newMsg.senderName,
                  createdAt: newMsg.createdAt,
                  read: newMsg.read
                },
                unreadCount: isActive || !isForMe ? 0 : (c.unreadCount || 0) + 1
              };
            }
            return c;
          });
        } else {
          // If conversation isn't in list yet, reload conversations
          fetchConversations();
          return prev;
        }
      });
    };

    const handleUserTyping = (data) => {
      if (activeConversation && data.conversationId === activeConversation.conversationId && data.userId !== currentUser?.id) {
        setPartnerTyping(data.isTyping);
      }
    };

    const handleConversationRead = (data) => {
      if (activeConversation && data.conversationId === activeConversation.conversationId) {
        setMessages((prev) =>
          prev.map((m) => (m.senderId === currentUser?.id ? { ...m, read: true } : m))
        );
      }
    };

    socket.on('new_message', handleNewMessage);
    socket.on('user_typing', handleUserTyping);
    socket.on('conversation_read', handleConversationRead);

    return () => {
      socket.off('new_message', handleNewMessage);
      socket.off('user_typing', handleUserTyping);
      socket.off('conversation_read', handleConversationRead);
    };
  }, [activeConversation?.conversationId, currentUser?.id]);

  // Handle Input Typing
  const handleInputChange = (e) => {
    setInputText(e.target.value);
    if (!activeConversation || !currentUser) return;

    emitTyping(activeConversation.conversationId, currentUser.id, currentUser.name, true);

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      emitTyping(activeConversation.conversationId, currentUser.id, currentUser.name, false);
    }, 1500);
  };

  // Send message
  const handleSendMessage = (e) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !activeConversation || !currentUser) return;

    const messageText = inputText.trim();
    setInputText('');

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    emitTyping(activeConversation.conversationId, currentUser.id, currentUser.name, false);

    const payload = {
      conversationId: activeConversation.conversationId,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      senderAvatar: currentUser.avatar,
      receiverId: activeConversation.otherUser.id,
      receiverName: activeConversation.otherUser.name,
      receiverRole: activeConversation.otherUser.role,
      listingId: activeConversation.listingId,
      listingTitle: activeConversation.listingTitle,
      message: messageText
    };

    // Emit live via Socket.io
    emitChatMessage(payload, (res) => {
      if (res && res.success && res.message) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === res.message.id)) return prev;
          return [...prev, res.message];
        });
      }
    });
  };

  if (!isOpen) return null;

  // Filter conversations based on search
  const filteredConversations = conversations.filter((c) => {
    const q = searchTerm.toLowerCase();
    const otherName = (c.otherUser?.name || '').toLowerCase();
    const title = (c.listingTitle || '').toLowerCase();
    const lastMsg = (c.lastMessage?.text || '').toLowerCase();
    return otherName.includes(q) || title.includes(q) || lastMsg.includes(q);
  });

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1100 }}>
      <div
        className="modal-dialog"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '95%',
          maxWidth: '920px',
          height: '620px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          padding: 0,
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
          background: '#ffffff'
        }}
      >
        {/* Top Header */}
        <div
          style={{
            padding: '1rem 1.5rem',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                background: 'var(--primary-100, #dbeafe)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--primary-700, #1d4ed8)'
              }}
            >
              <MessageSquare size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: 'var(--secondary-900)' }}>
                  DormMatch Live Chat
                </h3>
                <span
                  style={{
                    background: '#dcfce7',
                    color: '#166534',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '0.15rem 0.5rem',
                    borderRadius: '9999px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}
                >
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e' }} />
                  Online
                </span>
              </div>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Real-time messaging between students and landlords
              </p>
            </div>
          </div>

          <button
            id="btn-close-live-chat"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close Live Chat"
            style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Messenger Body (2-Column Layout) */}
        <div style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'hidden' }}>
          {/* Left Column: Conversations List */}
          <div
            className={`chat-sidebar ${!isMobileListVisible && activeConversation ? 'mobile-hidden' : ''}`}
            style={{
              width: '320px',
              borderRight: '1px solid var(--border-color)',
              display: 'flex',
              flexDirection: 'column',
              background: '#f8fafc',
              flexShrink: 0
            }}
          >
            {/* Search filter */}
            <div style={{ padding: '0.85rem 1rem', borderBottom: '1px solid var(--border-color)' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: 'white',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.4rem 0.75rem',
                  border: '1px solid var(--border-color)'
                }}
              >
                <Search size={15} color="var(--text-muted)" />
                <input
                  type="text"
                  placeholder="Search chats or listings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    border: 'none',
                    outline: 'none',
                    width: '100%',
                    fontSize: '0.86rem',
                    background: 'transparent'
                  }}
                />
              </div>
            </div>

            {/* Conversation Items */}
            <div style={{ flex: 1, overflowY: 'auto' }}>
              {conversationsLoading && conversations.length === 0 ? (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  Loading conversation threads...
                </div>
              ) : filteredConversations.length === 0 ? (
                <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <MessageSquare size={32} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
                  <p style={{ fontWeight: 600, fontSize: '0.9rem', margin: '0 0 0.25rem' }}>No conversations yet</p>
                  <p style={{ fontSize: '0.78rem', margin: 0 }}>
                    Click "Chat with Landlord" on any dorm listing to start a real-time thread!
                  </p>
                </div>
              ) : (
                filteredConversations.map((conv) => {
                  const isSelected = activeConversation?.conversationId === conv.conversationId;
                  const otherRole = conv.otherUser?.role;

                  return (
                    <div
                      key={conv.conversationId}
                      onClick={() => selectConversation(conv)}
                      style={{
                        padding: '0.85rem 1rem',
                        borderBottom: '1px solid #f1f5f9',
                        cursor: 'pointer',
                        background: isSelected ? '#ffffff' : 'transparent',
                        borderLeft: isSelected ? '4px solid var(--primary-600)' : '4px solid transparent',
                        transition: 'background 0.15s ease'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                        <div style={{ position: 'relative', flexShrink: 0 }}>
                          <img
                            src={conv.otherUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                            alt={conv.otherUser?.name || 'User'}
                            style={{
                              width: '42px',
                              height: '42px',
                              borderRadius: '50%',
                              objectFit: 'cover',
                              border: '1px solid #e2e8f0'
                            }}
                          />
                          <span
                            style={{
                              position: 'absolute',
                              bottom: 0,
                              right: 0,
                              width: '11px',
                              height: '11px',
                              borderRadius: '50%',
                              background: '#22c55e',
                              border: '2px solid white'
                            }}
                          />
                        </div>

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.25rem', marginBottom: '0.2rem' }}>
                            <strong
                              style={{
                                fontSize: '0.9rem',
                                color: 'var(--secondary-900)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}
                            >
                              {conv.otherUser?.name || 'User'}
                            </strong>

                            {conv.lastMessage && (
                              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                                {new Date(conv.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            )}
                          </div>

                          {/* Role tag */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.3rem' }}>
                            <span
                              style={{
                                fontSize: '0.68rem',
                                padding: '0.1rem 0.4rem',
                                borderRadius: '4px',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                background: otherRole === 'landlord' ? '#e0e7ff' : '#dcfce7',
                                color: otherRole === 'landlord' ? '#3730a3' : '#166534',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.2rem'
                              }}
                            >
                              {otherRole === 'landlord' ? <Building2 size={10} /> : <GraduationCap size={10} />}
                              {otherRole === 'landlord' ? 'Landlord' : 'Student'}
                            </span>

                            {conv.listingTitle && (
                              <span
                                style={{
                                  fontSize: '0.72rem',
                                  color: 'var(--primary-700)',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  maxWidth: '120px'
                                }}
                                title={conv.listingTitle}
                              >
                                {conv.listingTitle}
                              </span>
                            )}
                          </div>

                          {/* Last message snippet & unread badge */}
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <p
                              style={{
                                margin: 0,
                                fontSize: '0.78rem',
                                color: conv.unreadCount > 0 ? 'var(--secondary-900)' : 'var(--text-muted)',
                                fontWeight: conv.unreadCount > 0 ? 700 : 400,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                maxWidth: '170px'
                              }}
                            >
                              {conv.lastMessage?.text || 'Started conversation'}
                            </p>

                            {conv.unreadCount > 0 && (
                              <span
                                style={{
                                  background: '#ef4444',
                                  color: 'white',
                                  fontSize: '0.7rem',
                                  fontWeight: 800,
                                  borderRadius: '9999px',
                                  padding: '0.1rem 0.45rem',
                                  minWidth: '18px',
                                  textAlign: 'center'
                                }}
                              >
                                {conv.unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Chat Window */}
          <div
            className={`chat-main ${isMobileListVisible && !activeConversation ? 'mobile-hidden' : ''}`}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              background: '#ffffff',
              minWidth: 0
            }}
          >
            {activeConversation ? (
              <>
                {/* Active Chat Header */}
                <div
                  style={{
                    padding: '0.85rem 1.25rem',
                    borderBottom: '1px solid var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: '#ffffff',
                    gap: '0.75rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0 }}>
                    {/* Mobile back button */}
                    <button
                      className="btn btn-secondary btn-sm mobile-only"
                      onClick={() => setIsMobileListVisible(true)}
                      style={{ padding: '0.3rem 0.5rem' }}
                    >
                      <ArrowLeft size={16} />
                    </button>

                    <img
                      src={activeConversation.otherUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                      alt={activeConversation.otherUser?.name}
                      style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover' }}
                    />

                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '0.95rem', color: 'var(--secondary-900)' }}>
                          {activeConversation.otherUser?.name}
                        </strong>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            padding: '0.1rem 0.45rem',
                            borderRadius: '4px',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            background: activeConversation.otherUser?.role === 'landlord' ? '#e0e7ff' : '#dcfce7',
                            color: activeConversation.otherUser?.role === 'landlord' ? '#3730a3' : '#166534'
                          }}
                        >
                          {activeConversation.otherUser?.role === 'landlord' ? 'Landlord' : 'Student'}
                        </span>
                      </div>

                      {activeConversation.listingTitle && (
                        <div
                          style={{
                            fontSize: '0.76rem',
                            color: 'var(--primary-700)',
                            fontWeight: 600,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          Regarding: {activeConversation.listingTitle}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                    <button
                      id="btn-toggle-translate-chat"
                      type="button"
                      onClick={handleToggleTranslate}
                      disabled={isTranslating}
                      aria-label={
                        autoTranslateEnabled
                          ? 'Show original incoming messages'
                          : 'Translate incoming messages to English'
                      }
                      title={
                        autoTranslateEnabled
                          ? 'Show original incoming messages'
                          : 'Translate all incoming messages to English via DeepL'
                      }
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '32px',
                        height: '32px',
                        padding: 0,
                        borderRadius: '50%',
                        cursor: isTranslating ? 'wait' : 'pointer',
                        border: autoTranslateEnabled ? '1px solid #2563eb' : '1px solid var(--border-color)',
                        background: autoTranslateEnabled ? '#eff6ff' : '#ffffff',
                        color: autoTranslateEnabled ? '#1d4ed8' : 'var(--secondary-700)',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {isTranslating ? <Loader2 size={16} className="spin" /> : <Languages size={16} />}
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#16a34a', fontSize: '0.78rem', fontWeight: 700 }}>
                      <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#22c55e' }} />
                      <span>Active Now</span>
                    </div>
                  </div>
                </div>

                {/* Messages Scroll Area */}
                <div
                  style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.85rem',
                    background: '#f8fafc'
                  }}
                >
                  {messagesLoading ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                      Loading messages...
                    </div>
                  ) : messages.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
                      <MessageSquare size={36} style={{ opacity: 0.35, marginBottom: '0.5rem' }} />
                      <p style={{ fontWeight: 700, margin: '0 0 0.25rem' }}>Start the conversation!</p>
                      <p style={{ fontSize: '0.85rem', margin: 0 }}>
                        Send your first inquiry regarding lease terms, move-in dates, or viewings.
                      </p>
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isMe = msg.senderId === currentUser?.id;
                      const translated = !isMe && autoTranslateEnabled ? translations[msg.id] : null;
                      const displayText = translated ? translated.text : msg.message;
                      const showOriginalNote =
                        Boolean(translated) &&
                        Boolean(translated.detectedSourceLang) &&
                        !translated.detectedSourceLang.startsWith('EN');

                      return (
                        <div
                          key={msg.id}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: isMe ? 'flex-end' : 'flex-start'
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'flex-end',
                              gap: '0.4rem',
                              flexDirection: isMe ? 'row-reverse' : 'row',
                              maxWidth: '75%'
                            }}
                          >
                            {!isMe && (
                              <img
                                src={msg.senderAvatar || activeConversation.otherUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                                alt={msg.senderName}
                                style={{ width: '26px', height: '26px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                              />
                            )}

                            <div
                              style={{
                                background: isMe ? 'var(--primary-600, #2563eb)' : '#ffffff',
                                color: isMe ? '#ffffff' : 'var(--secondary-900)',
                                padding: '0.65rem 0.95rem',
                                borderRadius: isMe ? '16px 16px 3px 16px' : '16px 16px 16px 3px',
                                border: isMe ? 'none' : '1px solid var(--border-color)',
                                boxShadow: isMe ? '0 2px 4px rgba(37, 99, 235, 0.2)' : '0 1px 2px rgba(0,0,0,0.05)',
                                fontSize: '0.88rem',
                                lineHeight: 1.45,
                                whiteSpace: 'pre-wrap',
                                wordBreak: 'break-word'
                              }}
                            >
                              <div>{displayText}</div>
                              {showOriginalNote && (
                                <div
                                  style={{
                                    marginTop: '0.4rem',
                                    paddingTop: '0.35rem',
                                    borderTop: '1px dashed #e2e8f0',
                                    fontSize: '0.72rem',
                                    color: 'var(--text-muted)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '0.1rem'
                                  }}
                                >
                                  <span style={{ fontWeight: 700, color: '#2563eb' }}>
                                    Translated from {translated.detectedSourceLang} → EN (DeepL)
                                  </span>
                                  <span style={{ fontStyle: 'italic' }}>
                                    Original: {msg.message}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Message Footer (Time & Read receipt) */}
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.3rem',
                              fontSize: '0.7rem',
                              color: 'var(--text-muted)',
                              marginTop: '0.2rem',
                              marginRight: isMe ? '0.25rem' : 0,
                              marginLeft: !isMe ? '2.1rem' : 0
                            }}
                          >
                            <span>
                              {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            {isMe && (
                              <span>
                                {msg.read ? <CheckCheck size={13} color="#2563eb" /> : <Check size={13} />}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}

                  {/* Partner Typing Bubble */}
                  {partnerTyping && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>
                      <span className="dot-typing" />
                      <span>{activeConversation.otherUser?.name} is typing...</span>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input Box with Dynamic Height Resizer */}
                <form
                  onSubmit={handleSendMessage}
                  className="chat-input-form"
                  style={{
                    position: 'relative',
                    background: '#ffffff',
                    borderTop: '1px solid var(--border-color)',
                    padding: '0.25rem 1rem 0.85rem 1rem'
                  }}
                >
                  {/* Drag Handle Bar to Dynamically Resize */}
                  <div
                    className={`chat-input-resizer ${isDraggingHeight ? 'is-dragging' : ''}`}
                    onMouseDown={handleStartResize}
                    onDoubleClick={() => setInputHeight(48)}
                    title="Drag up or down to resize message box • Double-click to reset"
                  >
                    <div className="chat-input-resizer-handle" />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.65rem', width: '100%' }}>
                    <textarea
                      id="input-chat-message"
                      className="chat-textarea"
                      value={inputText}
                      onChange={handleInputChange}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage(e);
                        }
                      }}
                      placeholder={`Type your message to ${activeConversation.otherUser?.name || 'partner'}... (Enter to send, Shift+Enter for new line)`}
                      style={{
                        height: `${inputHeight}px`,
                        flex: 1,
                        margin: 0
                      }}
                      autoComplete="off"
                    />

                    <button
                      id="btn-send-chat-message"
                      type="submit"
                      className="btn btn-primary"
                      disabled={!inputText.trim()}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.4rem',
                        height: '42px',
                        padding: '0 1.25rem',
                        fontWeight: 700,
                        flexShrink: 0
                      }}
                      title="Send message (Enter)"
                    >
                      <Send size={16} />
                      <span>Send</span>
                    </button>
                  </div>
                </form>
              </>
            ) : (
              /* No Conversation Selected Placeholder */
              <div
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '2rem',
                  textAlign: 'center',
                  color: 'var(--text-muted)'
                }}
              >
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: 'var(--primary-50, #eff6ff)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '1rem',
                    color: 'var(--primary-600, #2563eb)'
                  }}
                >
                  <MessageSquare size={32} />
                </div>
                <h4 style={{ margin: '0 0 0.4rem', color: 'var(--secondary-900)', fontSize: '1.15rem' }}>
                  Select a Conversation to Start Chatting
                </h4>
                <p style={{ margin: '0 0 1.25rem', maxWidth: '380px', fontSize: '0.88rem' }}>
                  Chat directly with landlords or prospective tenants with instant real-time synchronization.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
