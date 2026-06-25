import { useState } from 'react';
import { Check, CheckCheck, Pencil, Trash2, X } from 'lucide-react';
import type { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
  isSent: boolean;
  showSenderName?: boolean;
  onEditMessage?: (messageId: string, newContent: string) => void;
  onDeleteMessage?: (messageId: string) => void;
}

export default function MessageBubble({
  message,
  isSent,
  showSenderName = false,
  onEditMessage,
  onDeleteMessage,
}: MessageBubbleProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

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
    localStorage.setItem(`edited_${message.message_id}`, 'true');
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

  const isMessageEdited = () => {
    if (message.is_edited) return true;
    if (!message.created_at || !message.updated_at) return false;
    const created = new Date(message.created_at).getTime();
    const updated = new Date(message.updated_at).getTime();
    
    // If no time difference between created and updated, it wasn't edited
    if (Math.abs(updated - created) <= 2000) return false;
    
    // If the message is read, check if the update was just the read receipt
    if (message.read_at) {
      const readAt = new Date(message.read_at).getTime();
      // If updated_at is virtually identical to read_at, it's a read receipt update
      if (Math.abs(updated - readAt) <= 2000) {
        // Return true only if we have local record that we edited it
        return localStorage.getItem(`edited_${message.message_id}`) === 'true';
      }
    }
    
    return true;
  };

  // Deleted message
  if (!message.content && message.type !== 'system') {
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
        <div className="message-bubble msg-deleted">
          {showSenderName && !isSent && message.user?.username && (
            <div className="msg-sender-name">{message.user.username}</div>
          )}
          <div className="msg-content msg-deleted-text">
            🚫 pesan dihapus
          </div>
          <div className="msg-meta">
            <span className="msg-time">{formatTime(message.created_at)}</span>
          </div>
        </div>
      </div>
    );
  }

  // System message
  if (message.type === 'system') {
    return (
      <div className="system-message">
        <span>{message.content}</span>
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

      {/* Action buttons on the left of the bubble (only for sender's own messages) */}
      {isSent && !isEditing && !showDeleteConfirm && (
        <div className="msg-action-buttons">
          {isEditable && (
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
          <button
            className="msg-delete-btn"
            onClick={() => setShowDeleteConfirm(true)}
            title="Hapus pesan"
          >
            <Trash2 size={14} />
          </button>
        </div>
      )}

      {/* Delete confirmation popup */}
      {showDeleteConfirm && (
        <div className="msg-delete-confirm">
          <p>Hapus pesan ini?</p>
          <div className="msg-delete-confirm-actions">
            <button
              className="msg-delete-confirm-btn yes"
              onClick={() => {
                onDeleteMessage?.(message.message_id);
                setShowDeleteConfirm(false);
              }}
            >
              Hapus
            </button>
            <button
              className="msg-delete-confirm-btn no"
              onClick={() => setShowDeleteConfirm(false)}
            >
              Batal
            </button>
          </div>
        </div>
      )}

      <div className="msg-bubble-container" style={{ display: 'flex', flexDirection: 'column', alignItems: isSent ? 'flex-end' : 'flex-start', maxWidth: '100%' }}>
        <div className="message-bubble">
          {showSenderName && !isSent && message.user?.username && (
            <div className="msg-sender-name">{message.user.username}</div>
          )}
          {renderContent()}
          <div className="msg-meta">
            <span className="msg-time">{formatTime(message.created_at)}</span>
            {getStatusIndicator()}
          </div>
        </div>
        {isMessageEdited() && (
          <span
            className="msg-edited-below"
            style={{
              fontSize: '0.65rem',
              fontStyle: 'italic',
              opacity: 0.6,
              color: isSent ? 'rgba(255, 255, 255, 0.7)' : 'var(--gray-500, #888)',
              marginTop: '2px',
              padding: '0 4px',
              alignSelf: isSent ? 'flex-end' : 'flex-start'
            }}
          >
            edited
          </span>
        )}
      </div>
    </div>
  );
}
