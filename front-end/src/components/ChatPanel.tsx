import { useRef, useEffect, useState } from 'react';
import { ArrowLeft, Users, X, Mail } from 'lucide-react';
import type { Conversation, Message } from '../types';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';

interface ChatPanelProps {
  conversation: Conversation;
  messages: Message[];
  currentUserId: string;
  isLoading: boolean;
  hasMore: boolean;
  onSendMessage: (content: string, type?: string) => void;
  onEditMessage: (messageId: string, newContent: string) => void;
  onDeleteMessage: (messageId: string) => void;
  onLoadMore: () => void;
  onBack: () => void;
}

export default function ChatPanel({
  conversation,
  messages,
  currentUserId,
  isLoading,
  hasMore,
  onSendMessage,
  onEditMessage,
  onDeleteMessage,
  onLoadMore,
  onBack,
}: ChatPanelProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [showRightSidebar, setShowRightSidebar] = useState(false);

  const scrollToBottom = (smooth = true) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({
        behavior: smooth ? 'smooth' : 'instant',
      });
    }
  };

  useEffect(() => {
    if (isAtBottom) {
      scrollToBottom(false);
    }
  }, [messages, isAtBottom]);

  useEffect(() => {
    scrollToBottom(false);
    setShowRightSidebar(false); // Reset sidebar when switching conversations
  }, [conversation.conversation_id]);

  const handleScroll = () => {
    const container = messagesContainerRef.current;
    if (!container) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    setIsAtBottom(scrollHeight - scrollTop - clientHeight < 50);

    // Load more when scrolled to top
    if (scrollTop < 50 && hasMore && !isLoading) {
      onLoadMore();
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const displayName = conversation.displayName || conversation.name || 'Percakapan';

  const otherUser = conversation.type === 'direct'
    ? conversation.users?.find((u) => u.user_id !== currentUserId)
    : null;

  // Group messages by date
  const groupedMessages: { date: string; messages: Message[] }[] = [];
  messages.forEach((msg) => {
    const dateStr = new Date(msg.created_at).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const lastGroup = groupedMessages[groupedMessages.length - 1];
    if (lastGroup && lastGroup.date === dateStr) {
      lastGroup.messages.push(msg);
    } else {
      groupedMessages.push({ date: dateStr, messages: [msg] });
    }
  });

  return (
    <div className="chat-panel-layout" style={{ display: 'flex', flex: 1, width: '100%', height: '100%', overflow: 'hidden', position: 'relative' }}>
      <div className="chat-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Header */}
        <div className="chat-header">
          <div
            className="chat-header-info"
            onClick={() => setShowRightSidebar(!showRightSidebar)}
            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}
            title="Klik untuk melihat detail info"
          >
            <button
              className="chat-action-btn mobile-back-btn"
              onClick={(e) => {
                e.stopPropagation();
                onBack();
              }}
              title="Kembali"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="chat-header-avatar">
              {conversation.displayAvatar ? (
                <img src={conversation.displayAvatar} alt={displayName} />
              ) : (
                getInitials(displayName)
              )}
            </div>
            <div>
              <div className="chat-header-name">{displayName}</div>
              <div className="chat-header-status">
                {conversation.type === 'group' ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Users size={12} />
                    {conversation.users?.length || 0} anggota
                  </span>
                ) : otherUser?.status === 'online' ? (
                  <span style={{ color: 'var(--success)', fontWeight: 500 }}>Online</span>
                ) : (
                  'Offline'
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div
          className="messages-container"
          ref={messagesContainerRef}
          onScroll={handleScroll}
        >
          {isLoading && messages.length === 0 ? (
            <div className="loading-center">
              <div className="loading-spinner" />
            </div>
          ) : (
            <>
              {hasMore && (
                <div style={{ textAlign: 'center', padding: '8px' }}>
                  <button
                    className="modal-btn secondary"
                    onClick={onLoadMore}
                    style={{ fontSize: '0.8rem', padding: '6px 16px' }}
                  >
                    Muat pesan sebelumnya
                  </button>
                </div>
              )}
              {groupedMessages.map((group) => (
                <div key={group.date} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className="date-divider">
                    <span>{group.date}</span>
                  </div>
                  {group.messages.map((msg) => (
                    <MessageBubble
                      key={msg.message_id}
                      message={msg}
                      isSent={msg.sender_id === currentUserId}
                      showSenderName={conversation.type === 'group'}
                      onEditMessage={onEditMessage}
                      onDeleteMessage={onDeleteMessage}
                    />
                  ))}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input */}
        <ChatInput onSend={onSendMessage} />
      </div>

      {/* Right Sidebar Details */}
      {showRightSidebar && (
        <aside className="right-sidebar">
          <div className="right-sidebar-header">
            <h3>{conversation.type === 'group' ? 'Detail Grup' : 'Detail Kontak'}</h3>
            <button
              className="chat-action-btn close-sidebar-btn"
              onClick={() => setShowRightSidebar(false)}
              title="Tutup"
            >
              <X size={20} />
            </button>
          </div>

          <div className="right-sidebar-body">
            <div className="right-sidebar-avatar-section">
              <div className="right-sidebar-avatar">
                {conversation.displayAvatar ? (
                  <img src={conversation.displayAvatar} alt={displayName} />
                ) : (
                  getInitials(displayName)
                )}
              </div>
              <h4 className="right-sidebar-name">{displayName}</h4>
              <span className={`status-badge ${otherUser?.status === 'online' ? 'online' : 'offline'}`}>
                {conversation.type === 'group' ? 'Grup Percakapan' : (otherUser?.status === 'online' ? 'Online' : 'Offline')}
              </span>
            </div>

            <div className="right-sidebar-info-section">
              {conversation.type === 'direct' && otherUser ? (
                <div className="info-item">
                  <span className="info-label">Email</span>
                  <div className="info-value-wrapper">
                    <Mail size={16} style={{ color: 'var(--orange)' }} />
                    <span className="info-value">{otherUser.email}</span>
                  </div>
                </div>
              ) : conversation.type === 'group' ? (
                <div className="members-section">
                  <span className="info-label">Anggota ({conversation.users?.length || 0})</span>
                  <div className="members-list">
                    {conversation.users?.map((u) => (
                      <div key={u.user_id} className="member-item">
                        <div className="member-avatar">
                          {u.profile_picture_url ? (
                            <img src={u.profile_picture_url} alt={u.username} />
                          ) : (
                            getInitials(u.username)
                          )}
                        </div>
                        <div className="member-info">
                          <span className="member-name">{u.username}</span>
                          <span className="member-email">{u.email}</span>
                        </div>
                        <span className={`member-status ${u.status === 'online' ? 'online' : ''}`} />
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
