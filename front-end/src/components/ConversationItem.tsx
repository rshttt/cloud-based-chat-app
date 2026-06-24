import { Check, CheckCheck, Trash2 } from 'lucide-react';
import type { Conversation } from '../types';

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  currentUserId: string;
  onClick: () => void;
  onDelete: () => void;
}

export default function ConversationItem({
  conversation,
  isActive,
  currentUserId,
  onClick,
  onDelete,
}: ConversationItemProps) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatTime = (dateStr?: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const dayMs = 86400000;

    if (diff < dayMs && date.getDate() === now.getDate()) {
      return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    }
    if (diff < 2 * dayMs) return 'Kemarin';
    if (diff < 7 * dayMs) {
      return date.toLocaleDateString('id-ID', { weekday: 'short' });
    }
    return date.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: '2-digit' });
  };

  const lastMsgTime = conversation.latestMessage?.created_at || conversation.latestMessage_date;
  const lastMsgContent = conversation.latestMessage?.content;
  const unread = conversation.unreadCount || 0;
  const isMe = conversation.latestMessage?.sender_id === currentUserId;

  let previewText = 'Belum ada pesan';
  if (conversation.latestMessage) {
    if (!lastMsgContent && conversation.latestMessage.type !== 'system') {
      previewText = '🚫 pesan dihapus';
    } else {
      let msgPreview = '';
      if (conversation.latestMessage.type === 'image') msgPreview = '📷 Foto';
      else if (conversation.latestMessage.type === 'video') msgPreview = '🎥 Video';
      else if (conversation.latestMessage.type === 'file') msgPreview = '📎 File';
      else if (conversation.latestMessage.type === 'audio') msgPreview = '🎵 Audio';
      else msgPreview = lastMsgContent || '';

      previewText = msgPreview;
    }
  }

  const displayName = conversation.displayName || conversation.name || 'Percakapan';

  // Render check indicator for own last messages
  const renderStatusIcon = () => {
    if (!isMe || !conversation.latestMessage) return null;

    if (conversation.latestMessage.is_read) {
      return (
        <span className="conv-msg-status read">
          <CheckCheck size={14} />
        </span>
      );
    }

    return (
      <span className="conv-msg-status sent">
        <Check size={14} />
      </span>
    );
  };

  return (
    <div
      className={`conversation-item ${isActive ? 'active' : ''}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
    >
      <div className="conv-avatar">
        {conversation.displayAvatar ? (
          <img src={conversation.displayAvatar} alt={displayName} />
        ) : (
          getInitials(displayName)
        )}
        {unread > 0 && (
          <span className="conv-badge-collapsed-dot" />
        )}
      </div>

      <div className="conv-info">
        <div className="conv-top-row">
          <span className="conv-name">{displayName}</span>
          <div className="conv-meta-wrapper" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className={`conv-time ${unread > 0 ? 'unread' : ''}`}>
              {formatTime(lastMsgTime ?? undefined)}
            </span>
             <button
              className="delete-conv-btn"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              title="Hapus Percakapan"
              style={{
                background: 'var(--error, #EF5350)',
                border: 'none',
                color: '#ffffff',
                cursor: 'pointer',
                padding: '6px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background 0.2s, transform 0.1s',
                boxShadow: '0 2px 4px rgba(239, 83, 80, 0.3)',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#E53935')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--error, #EF5350)')}
            >
              <Trash2 size={12} />
            </button>
          </div>
        </div>
        <div className="conv-bottom-row">
          <span className={`conv-preview ${unread > 0 ? 'unread' : ''}`}>
            {renderStatusIcon()}
            {isMe && lastMsgContent ? 'Anda: ' : ''}{previewText}
          </span>
          {unread > 0 && (
            <span className="conv-badge">{unread > 9 ? '9+' : unread}</span>
          )}
        </div>
      </div>
    </div>
  );
}
