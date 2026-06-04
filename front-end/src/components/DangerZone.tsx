import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { apiDelete } from '../services/api';

interface DangerZoneProps {
  onLogout: () => Promise<void>;
}

export default function DangerZone({ onLogout }: DangerZoneProps) {
  const [password, setPassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();

  const handleDelete = async () => {
    if (!password) {
      setError('Password wajib diisi untuk menghapus akun');
      return;
    }

    setIsDeleting(true);
    setError('');
    try {
      const res = await apiDelete('/user/delete', { password });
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
              <input
                id="delete-password"
                type="password"
                className="settings-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password Anda"
              />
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
                onClick={() => { setShowConfirm(false); setPassword(''); setError(''); }}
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
