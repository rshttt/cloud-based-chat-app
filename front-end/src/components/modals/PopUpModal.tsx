import React from 'react';

interface PopUpModalProps {
  isOpen: boolean;
  title: string;
  description: React.ReactNode;
  confirmText: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDanger?: boolean;
}

export default function PopUpModal({
  isOpen,
  title,
  description,
  confirmText,
  cancelText = 'Batal',
  onConfirm,
  onCancel,
  isDanger = true,
}: PopUpModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="custom-modal-backdrop"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        background: 'rgba(34, 34, 34, 0.6)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        animation: 'fadeIn 0.2s ease-out',
      }}
    >
      <div
        className="custom-confirm-card"
        style={{
          background: '#18181b',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 'var(--radius-lg, 16px)',
          padding: '24px',
          width: '90%',
          maxWidth: '400px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.5)',
          textAlign: 'center',
          animation: 'scaleUp 0.2s ease-out',
        }}
      >
        <h3
          style={{
            margin: '0 0 12px 0',
            color: '#ffffff',
            fontSize: '1.25rem',
            fontFamily: 'inherit',
            fontWeight: '700',
          }}
        >
          {title}
        </h3>
        <p
          style={{
            margin: '0 0 24px 0',
            color: '#e4e4e7',
            fontSize: '0.95rem',
            lineHeight: '1.5',
            fontFamily: 'inherit',
          }}
        >
          {description}
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button
            onClick={onCancel}
            className="modal-btn secondary"
            style={{
              padding: '10px 20px',
              borderRadius: 'var(--radius-sm, 6px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#ffffff',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: '600',
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.16)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)')}
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`modal-btn ${isDanger ? 'danger' : 'primary'}`}
            style={{
              padding: '10px 20px',
              borderRadius: 'var(--radius-sm, 6px)',
              border: 'none',
              background: isDanger ? 'var(--error, #EF5350)' : 'var(--orange, #ff6d1f)',
              color: '#ffffff',
              cursor: 'pointer',
              fontSize: '0.9rem',
              fontWeight: '600',
              boxShadow: isDanger
                ? '0 4px 12px rgba(239, 83, 80, 0.3)'
                : '0 4px 12px rgba(255, 109, 31, 0.3)',
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = isDanger ? '#E53935' : '#e45a15')
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = isDanger
                ? 'var(--error, #EF5350)'
                : 'var(--orange, #ff6d1f)')
            }
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
