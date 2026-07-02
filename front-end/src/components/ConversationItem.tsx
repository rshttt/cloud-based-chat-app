import { Check, CheckCheck, Trash2, Archive } from 'lucide-react';
import type { Conversation } from '../types';
import { usePreferences, translateSystemMessage } from '../contexts/PreferencesContext';

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  currentUserId: string;
  onClick: () => void;
  onDelete: () => void;
  onArchive: () => void;
  isArchived: boolean;
}

export default function ConversationItem({
  conversation,
  isActive,
  currentUserId,
  onClick,
  onDelete,
  onArchive,
  isArchived,
}: ConversationItemProps) {
  const { language, t } = usePreferences();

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
    const locale = language === 'en' ? 'en-US' : 'id-ID';

    if (diff < dayMs && date.getDate() === now.getDate()) {
      return date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
    }
    if (diff < 2 * dayMs) return language === 'en' ? 'Yesterday' : 'Kemarin';
    if (diff < 7 * dayMs) {
      return date.toLocaleDateString(locale, { weekday: 'short' });
    }
    return date.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: '2-digit' });
  };

  const lastMsgTime = conversation.latestMessage?.created_at || conversation.latestMessage_date;
  const lastMsgContent = conversation.latestMessage?.content;
  const unread = conversation.unreadCount || 0;
  const isMe = conversation.latestMessage?.sender_id === currentUserId;

  let previewText = conversation.type === 'group' ? t('group_created') : t('no_messages_yet');
  if (conversation.latestMessage) {
    if (!lastMsgContent && conversation.latestMessage.type !== 'system') {
      previewText = `🚫 ${t('message_deleted')}`;
    } else {
      let msgPreview = '';
      if (conversation.latestMessage.type === 'image') msgPreview = `📷 ${t('media_photo')}`;
      else if (conversation.latestMessage.type === 'video') msgPreview = `🎥 ${t('media_video')}`;
      else if (conversation.latestMessage.type === 'file') msgPreview = `📎 ${t('media_file')}`;
      else if (conversation.latestMessage.type === 'audio') msgPreview = `🎵 ${t('media_audio')}`;
      else if (conversation.latestMessage.type === 'system') {
        msgPreview = translateSystemMessage(lastMsgContent || '', language);
      }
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
              className="archive-conv-btn"
              onClick={(e) => {
                e.stopPropagation();
                onArchive();
              }}
              title={isArchived ? "Buka Arsip Percakapan" : "Arsipkan Percakapan"}
              style={{
                background: isArchived ? 'var(--success, #4CAF50)' : 'var(--orange, #ff6d1f)',
                border: 'none',
                color: '#ffffff',
                cursor: 'pointer',
                padding: '6px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background 0.2s, transform 0.1s',
                boxShadow: isArchived ? '0 2px 4px rgba(76, 175, 80, 0.3)' : '0 2px 4px rgba(255, 109, 31, 0.3)',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = isArchived ? '#45a049' : '#e45a15')}
              onMouseLeave={(e) => (e.currentTarget.style.background = isArchived ? 'var(--success, #4CAF50)' : 'var(--orange, #ff6d1f)')}
            >
              <Archive size={12} />
            </button>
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
