import { useState } from 'react';
import { Check, CheckCheck, Pencil, X } from 'lucide-react';
import type { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
  isSent: boolean;
  showSenderName?: boolean;
  onEditMessage?: (messageId: string, newContent: string) => void;
}

export default function MessageBubble({
  message,
  isSent,
  showSenderName = false,
  onEditMessage,
}: MessageBubbleProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);

  const formatTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getInitials = (name?: string) => {
    return (name || 'U')
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Check if this message can be edited (within 10 minutes)
  const canEdit = () => {
    if (!isSent) return false;
    if (message.type !== 'text') return false;
    if (!message.content) return false;
    const createdAt = new Date(message.created_at).getTime();
    const now = Date.now();
    const diffMinutes = (now - createdAt) / 60000;
    return diffMinutes <= 10;
  };

  const handleEdit = () => {
    if (!editContent.trim() || editContent === message.content) {
      setIsEditing(false);
      setEditContent(message.content);
      return;
    }
    onEditMessage?.(message.message_id, editContent.trim());
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEdit();
    }
    if (e.key === 'Escape') {
      setIsEditing(false);
      setEditContent(message.content);
    }
  };

  // System message
  if (message.type === 'system' || !message.content) {
    return (
      <div className="system-message">
        <span>{message.content || 'Pesan telah dihapus'}</span>
      </div>
    );
  }

  const renderContent = () => {
    if (isEditing) {
      return (
        <div className="msg-edit-container">
          <textarea
            className="msg-edit-input"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            rows={1}
          />
          <div className="msg-edit-actions">
            <button
              className="msg-edit-btn save"
              onClick={handleEdit}
              title="Simpan"
            >
              <Check size={14} />
            </button>
            <button
              className="msg-edit-btn cancel"
              onClick={() => {
                setIsEditing(false);
                setEditContent(message.content);
              }}
              title="Batal"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      );
    }

    if (message.type === 'image') {
      return (
        <div className="msg-content">
          <img
            src={message.content}
            alt="Gambar"
            loading="lazy"
            onClick={() => window.open(message.content, '_blank')}
          />
        </div>
      );
    }
    return <div className="msg-content">{message.content}</div>;
  };

  // Determine delivery status for sent messages
  const getStatusIndicator = () => {
    if (!isSent) return null;

    if (message.is_read) {
      // Read — blue double check
      return (
        <span className="msg-status read" title={`Dibaca${message.read_at ? ' • ' + new Date(message.read_at).toLocaleString('id-ID') : ''}`}>
          <CheckCheck size={14} />
        </span>
      );
    }

    // Sent but not read — single gray check
    return (
      <span className="msg-status sent" title="Terkirim">
        <Check size={14} />
      </span>
    );
  };

  const isEditable = canEdit();

  return (
    <div className={`message-row ${isSent ? 'sent' : 'received'}`}>
      {!isSent && (
        <div className="msg-avatar">
          {message.user?.profile_picture_url ? (
            <img src={message.user.profile_picture_url} alt="" />
          ) : (
            getInitials(message.user?.username)
          )}
        </div>
      )}

      {/* Edit button on the left of the bubble (only for sender's own messages within 10 min) */}
      {isEditable && !isEditing && (
        <button
          className="msg-edit-pencil"
          onClick={() => {
            setEditContent(message.content);
            setIsEditing(true);
          }}
          title="Edit pesan"
        >
          <Pencil size={14} />
        </button>
      )}

      <div className="message-bubble">
        {showSenderName && !isSent && message.user?.username && (
          <div className="msg-sender-name">{message.user.username}</div>
        )}
        {renderContent()}
        <div className="msg-meta">
          {message.is_edited && (
            <span className="msg-edited-label">diedit</span>
          )}
          <span className="msg-time">{formatTime(message.created_at)}</span>
          {getStatusIndicator()}
        </div>
      </div>
    </div>
  );
}
