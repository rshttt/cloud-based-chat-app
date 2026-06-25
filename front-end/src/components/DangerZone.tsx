import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Trash2, Eye, EyeOff } from 'lucide-react';
import { apiDelete } from '../services/api';

interface DangerZoneProps {
  onLogout: () => Promise<void>;
}

export default function DangerZone({ onLogout }: DangerZoneProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();

  const handleDelete = async () => {
    if (!password) {
      setError('Password wajib diisi untuk menghapus akun');
      return;
    }

    if (!confirmPassword) {
      setError('Konfirmasi password wajib diisi');
      return;
    }

    if (password !== confirmPassword) {
      setError('Konfirmasi password tidak cocok');
      return;
    }

    setIsDeleting(true);
    setError('');
    try {
      const res = await apiDelete('/user/delete', {
        password,
        password_confirmation: confirmPassword,
      });
      if (res.success) {
        await onLogout();
        navigate('/');
      } else {
        setError(res.message || 'Gagal menghapus akun');
      }
    } catch {
      setError('Terjadi kesalahan. Coba lagi.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="settings-section">
      <h2>Hapus Akun</h2>
      <p>Tindakan ini tidak bisa dibatalkan</p>

      <div className="danger-zone">
        <h3>
          <AlertTriangle size={18} style={{ verticalAlign: 'middle', marginRight: 8 }} />
          Zona Berbahaya
        </h3>
        <p>
          Menghapus akun akan menghilangkan semua data Anda secara permanen, termasuk
          percakapan, pesan, dan pengaturan. Tindakan ini <strong>tidak bisa dibatalkan</strong>.
        </p>

        {error && <div className="settings-error" style={{ marginBottom: 12 }}>{error}</div>}

        {!showConfirm ? (
          <button
            className="settings-btn danger"
            onClick={() => setShowConfirm(true)}
          >
            <Trash2 size={16} /> Hapus Akun Saya
          </button>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="settings-form-group">
              <label htmlFor="delete-password">Masukkan password untuk konfirmasi:</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  id="delete-password"
                  type={showPassword ? 'text' : 'password'}
                  className="settings-input"
                  style={{ width: '100%', paddingRight: '40px' }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password Anda"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    color: 'var(--gray-500, #888)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  title={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="settings-form-group">
              <label htmlFor="confirm-delete-password">Ulangi password untuk konfirmasi:</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  id="confirm-delete-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="settings-input"
                  style={{ width: '100%', paddingRight: '40px' }}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi Password Anda"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    color: 'var(--gray-500, #888)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  title={showConfirmPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                className="settings-btn danger"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? <span className="spinner" /> : <><Trash2 size={16} /> Ya, Hapus Akun</>}
              </button>
              <button
                className="settings-btn"
                style={{ background: 'var(--gray-100)', color: 'var(--gray-700)' }}
                onClick={() => {
                  setShowConfirm(false);
                  setPassword('');
                  setConfirmPassword('');
                  setShowPassword(false);
                  setShowConfirmPassword(false);
                  setError('');
                }}
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
