import { useState } from 'react';
import { Camera, Save, LogOut } from 'lucide-react';
import { apiPut } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { usePreferences } from '../contexts/PreferencesContext';
import type { User } from '../types';

interface ProfileSectionProps {
  user: User;
  onUpdate: (user: User) => void;
}

export default function ProfileSection({ user, onUpdate }: ProfileSectionProps) {
  const { logout } = useAuth();
  const { language, t } = usePreferences();
  const [username, setUsername] = useState(user.username);
  const [profileUrl, setProfileUrl] = useState(user.profile_picture_url || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  const handleSave = async () => {
    setError('');
    setSuccess('');

    if (!username.trim()) {
      setError('Username wajib diisi');
      return;
    }

    setIsSubmitting(true);
    try {
      const body: Record<string, string> = {};
      if (username !== user.username) body.username = username;
      if (profileUrl !== (user.profile_picture_url || '')) body.profile_picture_url = profileUrl;

      if (Object.keys(body).length === 0) {
        setError('Tidak ada perubahan');
        setIsSubmitting(false);
        return;
      }

      const res = await apiPut<{ user: User }>('/user/update-profile', body);
      if (res.success && res.data?.user) {
        onUpdate(res.data.user);
        setSuccess('Profil berhasil diperbarui!');
      } else {
        setError(res.message || 'Gagal memperbarui profil');
      }
    } catch {
      setError('Terjadi kesalahan. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="settings-section">
      <h2>Profil</h2>
      <p>Kelola informasi profil dan foto Anda</p>

      <div className="profile-avatar-section">
        <div className="profile-avatar-large">
          {profileUrl ? (
            <img src={profileUrl} alt={username} />
          ) : (
            getInitials(username)
          )}
          <div className="avatar-overlay">
            <Camera size={24} />
          </div>
        </div>
        <div className="profile-avatar-info">
          <h3>{user.username}</h3>
          <p>{user.email}</p>
          <p style={{ fontSize: '0.8rem', color: 'var(--gray-400)', marginTop: 4 }}>
            {t('joined_label')} {new Date(user.created_at).toLocaleDateString(language === 'en' ? 'en-US' : 'id-ID', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>
      </div>

      {success && <div className="settings-success">{success}</div>}
      {error && <div className="settings-error">{error}</div>}

      <div className="settings-form">
        <div className="settings-form-group">
          <label htmlFor="settings-username">Username</label>
          <input
            id="settings-username"
            type="text"
            className="settings-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username baru"
          />
        </div>

        <div className="settings-form-group">
          <label htmlFor="settings-avatar-url">URL Foto Profil</label>
          <p style={{ fontSize: '0.8rem', color: 'var(--gray-500)', marginBottom: 4 }}>
            Upload foto ke Google Cloud Storage, lalu tempel URL-nya di sini
          </p>
          <input
            id="settings-avatar-url"
            type="url"
            className="settings-input"
            value={profileUrl}
            onChange={(e) => setProfileUrl(e.target.value)}
            placeholder="https://storage.googleapis.com/bucket/foto.jpg"
          />
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            className="settings-btn primary"
            onClick={handleSave}
            disabled={isSubmitting}
          >
            {isSubmitting ? <span className="spinner" /> : <><Save size={16} /> Simpan Perubahan</>}
          </button>
          
          <button
            type="button"
            className="settings-btn danger"
            onClick={logout}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>
    </div>
  );
}
