import { useRef, useEffect, useState } from 'react';
import { ArrowLeft, Users, X, Mail, UserMinus, UserPlus, LogOut, Search } from 'lucide-react';
import { apiGet } from '../services/api';
import type { User, Conversation, Message } from '../types';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import { usePreferences } from '../contexts/PreferencesContext';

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
  onAddMember?: (userId: string, username: string) => void;
  onKickMember?: (userId: string, username: string) => void;
  onLeaveGroup?: () => void;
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
  onAddMember,
  onKickMember,
  onLeaveGroup,
}: ChatPanelProps) {
  const { language, t } = usePreferences();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [showRightSidebar, setShowRightSidebar] = useState(false);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!showAddMemberModal) {
      setSearchQuery('');
      setSearchResults([]);
      return;
    }

    const searchUsers = async () => {
      if (!searchQuery.trim()) {
        setSearchResults([]);
        return;
      }
      setIsSearching(true);
      try {
        const res = await apiGet<{ users: { data: User[] } }>(`/users/search?query=${encodeURIComponent(searchQuery)}`);
        if (res.success && res.data?.users?.data) {
          setSearchResults(res.data.users.data || []);
        }
      } catch (err) {
        console.error('Error searching users:', err);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    const timer = setTimeout(() => {
      searchUsers();
    }, 450);

    return () => clearTimeout(timer);
  }, [searchQuery, showAddMemberModal]);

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

  const displayMessages = [...messages];
  if (conversation.type === 'group' && !hasMore) {
    const hasGroupCreatedMessage = messages.some(
      (m) => m.type === 'system' && m.content === 'Grup baru dibuat'
    );
    if (!hasGroupCreatedMessage) {
      const createdTime = conversation.created_at || new Date().toISOString();
      displayMessages.unshift({
        message_id: `group-created-${conversation.conversation_id}`,
        conversation_id: conversation.conversation_id,
        sender_id: '',
        content: 'Grup baru dibuat',
        type: 'system',
        created_at: createdTime,
        updated_at: createdTime,
        is_read: true,
        is_edited: false,
        read_at: null,
      });
    }
  }

  // Group messages by date
  const groupedMessages: { date: string; messages: Message[] }[] = [];
  displayMessages.forEach((msg) => {
    const locale = language === 'en' ? 'en-US' : 'id-ID';
    const dateStr = new Date(msg.created_at).toLocaleDateString(locale, {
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

            <div className="right-sidebar-info-section" style={{ display: 'flex', flexDirection: 'column', flex: 1, height: '100%' }}>
              {conversation.type === 'direct' && otherUser ? (
                <div className="info-item">
                  <span className="info-label">Email</span>
                  <div className="info-value-wrapper">
                    <Mail size={16} style={{ color: 'var(--orange)' }} />
                    <span className="info-value">{otherUser.email}</span>
                  </div>
                </div>
              ) : conversation.type === 'group' ? (
                (() => {
                  const currentUserRoleInGroup = conversation.users?.find(
                    (u) => u.user_id === currentUserId
                  )?.pivot?.role;
                  const isGroupAdmin = currentUserRoleInGroup === 'admin';

                  return (
                    <div className="members-section" style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                        <span className="info-label">Anggota ({conversation.users?.length || 0})</span>
                        {isGroupAdmin && (
                          <button
                            onClick={() => setShowAddMemberModal(true)}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '0.8rem',
                              color: 'var(--orange)',
                              background: 'none',
                              border: 'none',
                              cursor: 'pointer',
                              fontWeight: '600'
                            }}
                          >
                            <UserPlus size={14} /> Tambah
                          </button>
                        )}
                      </div>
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
                              <span className="member-name" style={{ display: 'flex', alignItems: 'center' }}>
                                {u.username}
                                {u.pivot?.role === 'admin' && (
                                  <span style={{ color: 'var(--orange)', fontSize: '0.7rem', fontWeight: 'bold', marginLeft: '6px', background: 'var(--orange-light)', padding: '2px 6px', borderRadius: '4px' }}>
                                    Admin
                                  </span>
                                )}
                              </span>
                              <span className="member-email">{u.email}</span>
                            </div>
                            <span className={`member-status ${u.status === 'online' ? 'online' : ''}`} />
                            {isGroupAdmin && u.user_id !== currentUserId && (
                              <button
                                onClick={() => {
                                  onKickMember?.(u.user_id, u.username);
                                }}
                                title="Keluarkan dari grup"
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: 'var(--error, #EF5350)',
                                  cursor: 'pointer',
                                  padding: '4px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transition: 'color 0.2s',
                                  marginLeft: '8px'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.color = '#D32F2F'}
                                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--error, #EF5350)'}
                              >
                                <UserMinus size={16} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>

                      <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--border-light)' }}>
                        <button
                          onClick={() => {
                            onLeaveGroup?.();
                          }}
                          className="modal-btn danger"
                          style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            padding: '10px',
                            background: 'var(--error, #EF5350)',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: 'var(--radius-md, 8px)',
                            fontWeight: '600',
                            cursor: 'pointer',
                            boxShadow: '0 2px 8px rgba(239, 83, 80, 0.2)',
                            transition: 'background 0.2s'
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = '#E53935'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'var(--error, #EF5350)'}
                        >
                          <LogOut size={16} /> Keluar dari Grup
                        </button>
                      </div>
                    </div>
                  );
                })()
              ) : null}
            </div>
          </div>
        </aside>
      )}
      {showAddMemberModal && (
        <div className="modal-overlay" onClick={() => setShowAddMemberModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h2>Tambah Anggota</h2>
              <button className="modal-close" onClick={() => setShowAddMemberModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Search size={18} style={{ position: 'absolute', left: '12px', color: 'var(--gray-400)' }} />
                <input
                  type="text"
                  placeholder="Cari pengguna berdasarkan nama..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="modal-search"
                  style={{ paddingLeft: '40px', marginBottom: 0 }}
                />
              </div>
              
              <div className="user-list" style={{ maxHeight: '240px', overflowY: 'auto' }}>
                {isSearching ? (
                  <div style={{ textAlign: 'center', padding: '16px' }}>
                    <div className="loading-spinner" style={{ width: '24px', height: '24px', margin: '0 auto' }} />
                  </div>
                ) : searchQuery.trim() === '' ? (
                  <div style={{ textAlign: 'center', padding: '16px', color: 'var(--gray-500)', fontSize: '0.9rem' }}>
                    Ketik nama untuk mencari pengguna
                  </div>
                ) : searchResults.filter(u => !conversation.users?.some(cu => cu.user_id === u.user_id)).length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '16px', color: 'var(--gray-500)', fontSize: '0.9rem' }}>
                    Pengguna tidak ditemukan atau sudah bergabung
                  </div>
                ) : (
                  searchResults
                    .filter(u => !conversation.users?.some(cu => cu.user_id === u.user_id))
                    .map((u) => (
                      <div
                        key={u.user_id}
                        className="user-list-item"
                        onClick={() => {
                          onAddMember?.(u.user_id, u.username);
                          setShowAddMemberModal(false);
                        }}
                        style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px', borderRadius: '8px', cursor: 'pointer' }}
                      >
                        <div className="user-item-avatar" style={{ width: '36px', height: '36px', fontSize: '0.85rem' }}>
                          {u.profile_picture_url ? (
                            <img src={u.profile_picture_url} alt={u.username} />
                          ) : (
                            getInitials(u.username)
                          )}
                        </div>
                        <div className="user-item-info" style={{ flex: 1 }}>
                          <div className="user-item-name" style={{ fontSize: '0.9rem' }}>{u.username}</div>
                          <div className="user-item-status" style={{ fontSize: '0.75rem' }}>{u.email}</div>
                        </div>
                        <button
                          className="modal-btn primary"
                          style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '6px' }}
                        >
                          Tambah
                        </button>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
