import { useState } from 'react';
import { Save } from 'lucide-react';
import { apiPut } from '../services/api';
import type { User } from '../types';

interface EmailSectionProps {
  user: User;
  onUpdate: (user: User) => void;
}

export default function EmailSection({ user, onUpdate }: EmailSectionProps) {
  const [currentEmail, setCurrentEmail] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSave = async () => {
    setError('');
    setSuccess('');

    if (!currentEmail.trim()) { setError('Email saat ini wajib diisi'); return; }
    if (!newEmail.trim()) { setError('Email baru wajib diisi'); return; }
    if (!password) { setError('Password wajib diisi'); return; }

    setIsSubmitting(true);
    try {
      const res = await apiPut<{ user: User }>('/user/update-email', {
        current_email: currentEmail,
        email: newEmail,
        password,
      });
      if (res.success && res.data?.user) {
        onUpdate(res.data.user);
        setSuccess('Email berhasil diperbarui!');
        setCurrentEmail('');
        setNewEmail('');
        setPassword('');
      } else {
        setError(res.message || 'Gagal memperbarui email');
      }
    } catch {
      setError('Terjadi kesalahan. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="settings-section">
      <h2>Ubah Email</h2>
      <p>Email saat ini: <strong>{user.email}</strong></p>

      {success && <div className="settings-success">{success}</div>}
      {error && <div className="settings-error">{error}</div>}

      <div className="settings-form">
        <div className="settings-form-group">
          <label htmlFor="current-email">Email Saat Ini</label>
          <input
            id="current-email"
            type="email"
            className="settings-input"
            value={currentEmail}
            onChange={(e) => setCurrentEmail(e.target.value)}
            placeholder="Masukkan email saat ini"
          />
        </div>

        <div className="settings-form-group">
          <label htmlFor="new-email">Email Baru</label>
          <input
            id="new-email"
            type="email"
            className="settings-input"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="Masukkan email baru"
          />
        </div>

        <div className="settings-form-group">
          <label htmlFor="email-password">Password</label>
          <input
            id="email-password"
            type="password"
            className="settings-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password untuk konfirmasi"
          />
        </div>

        <button
          className="settings-btn primary"
          onClick={handleSave}
          disabled={isSubmitting}
        >
          {isSubmitting ? <span className="spinner" /> : <><Save size={16} /> Simpan Email</>}
        </button>
      </div>
    </div>
  );
}
