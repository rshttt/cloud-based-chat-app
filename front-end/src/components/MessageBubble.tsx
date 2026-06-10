import { Check, CheckCheck } from 'lucide-react';
import type { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
  isSent: boolean;
  showSenderName?: boolean;
}

export default function MessageBubble({
  message,
  isSent,
  showSenderName = false,
}: MessageBubbleProps) {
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

  // System message
  if (message.type === 'system' || !message.content) {
    return (
      <div className="system-message">
        <span>{message.content || 'Pesan telah dihapus'}</span>
      </div>
    );
  }

  const renderContent = () => {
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
    </div>
  );
}
