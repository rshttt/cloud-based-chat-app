import { useState, useRef, useEffect } from 'react';
import { Send, Image, X } from 'lucide-react';

interface ChatInputProps {
  onSend: (content: string, type?: string) => void;
}

export default function ChatInput({ onSend }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [showImageModal, setShowImageModal] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    }
  };

  useEffect(() => {
    adjustHeight();
  }, [message]);

  const handleSend = () => {
    const trimmed = message.trim();
    if (!trimmed) return;
    onSend(trimmed, 'text');
    setMessage('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSendImage = () => {
    if (imageUrl.trim()) {
      onSend(imageUrl.trim(), 'image');
      setImageUrl('');
      setShowImageModal(false);
    }
  };

  return (
    <div className="chat-input-container">
      <div className="chat-input-wrapper">
        <button
          className="chat-input-attach"
          onClick={() => setShowImageModal(true)}
          title="Kirim Gambar"
          type="button"
        >
          <Image size={20} />
        </button>
        <textarea
          ref={textareaRef}
          className="chat-textarea"
          placeholder="Ketik pesan..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          id="message-input"
        />
      </div>
      <button
        className="send-btn"
        onClick={handleSend}
        disabled={!message.trim()}
        title="Kirim"
        id="btn-send"
      >
        <Send size={20} />
      </button>

      {showImageModal && (
        <div className="modal-overlay" onClick={() => setShowImageModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h2>Kirim Gambar</h2>
              <button className="modal-close" onClick={() => setShowImageModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ padding: '20px' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--gray-600)', marginBottom: '12px' }}>
                Masukkan URL gambar internet untuk dikirim:
              </p>
              <input
                type="text"
                placeholder="https://example.com/gambar.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-md)',
                  outline: 'none',
                  fontSize: '0.9rem',
                  color: 'var(--text-primary)',
                  background: 'var(--bg-secondary)',
                  marginBottom: '16px'
                }}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendImage();
                }}
              />
              {imageUrl.trim() && (
                <div style={{ textAlign: 'center', marginBottom: '12px' }}>
                  <p style={{ fontSize: '0.8rem', color: 'var(--gray-500)', marginBottom: '4px' }}>Preview:</p>
                  <img
                    src={imageUrl.trim()}
                    alt="Preview Kirim"
                    style={{
                      maxWidth: '100%',
                      maxHeight: '150px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-light)',
                      objectFit: 'contain'
                    }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>
            <div className="modal-footer" style={{ padding: '12px 20px', background: 'var(--bg-secondary)', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                className="modal-btn secondary"
                onClick={() => { setShowImageModal(false); setImageUrl(''); }}
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              >
                Batal
              </button>
              <button
                className="modal-btn primary"
                disabled={!imageUrl.trim()}
                onClick={handleSendImage}
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              >
                Kirim
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
