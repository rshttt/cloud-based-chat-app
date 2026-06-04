import { useState } from 'react';
import { Save } from 'lucide-react';
import { apiPut } from '../services/api';

export default function PasswordSection() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSave = async () => {
    setError('');
    setSuccess('');

    if (!currentPassword) { setError('Password saat ini wajib diisi'); return; }
    if (!newPassword) { setError('Password baru wajib diisi'); return; }
    if (newPassword.length < 8) { setError('Password baru minimal 8 karakter'); return; }
    if (!/[a-zA-Z]/.test(newPassword)) { setError('Password baru wajib mengandung huruf'); return; }
    if (!/[0-9]/.test(newPassword)) { setError('Password baru wajib mengandung angka'); return; }
    if (newPassword !== confirmPassword) { setError('Konfirmasi password tidak cocok'); return; }

    setIsSubmitting(true);
    try {
      const res = await apiPut('/user/update-password', {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      if (res.success) {
        setSuccess('Password berhasil diperbarui!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setError(res.message || 'Gagal memperbarui password');
      }
    } catch {
      setError('Terjadi kesalahan. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="settings-section">
      <h2>Ubah Password</h2>
      <p>Pastikan password baru minimal 8 karakter, mengandung huruf dan angka</p>

      {success && <div className="settings-success">{success}</div>}
      {error && <div className="settings-error">{error}</div>}

      <div className="settings-form">
        <div className="settings-form-group">
          <label htmlFor="current-password">Password Saat Ini</label>
          <input
            id="current-password"
            type="password"
            className="settings-input"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Masukkan password saat ini"
          />
        </div>

        <div className="settings-form-group">
          <label htmlFor="new-password">Password Baru</label>
          <input
            id="new-password"
            type="password"
            className="settings-input"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimal 8 karakter"
          />
        </div>

        <div className="settings-form-group">
          <label htmlFor="confirm-new-password">Konfirmasi Password Baru</label>
          <input
            id="confirm-new-password"
            type="password"
            className="settings-input"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Ulangi password baru"
          />
        </div>

        <button
          className="settings-btn primary"
          onClick={handleSave}
          disabled={isSubmitting}
        >
          {isSubmitting ? <span className="spinner" /> : <><Save size={16} /> Simpan Password</>}
        </button>
      </div>
    </div>
  );
}
