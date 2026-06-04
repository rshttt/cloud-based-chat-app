import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UserCircle, Mail, Lock, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import ProfileSection from '../components/ProfileSection';
import EmailSection from '../components/EmailSection';
import PasswordSection from '../components/PasswordSection';
import DangerZone from '../components/DangerZone';
import './SettingsPage.css';

type SettingsTab = 'profile' | 'email' | 'password' | 'delete';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();

  const tabs: { key: SettingsTab; label: string; icon: React.ReactNode; danger?: boolean }[] = [
    { key: 'profile', label: 'Profil', icon: <UserCircle size={20} /> },
    { key: 'email', label: 'Ubah Email', icon: <Mail size={20} /> },
    { key: 'password', label: 'Ubah Password', icon: <Lock size={20} /> },
    { key: 'delete', label: 'Hapus Akun', icon: <Trash2 size={20} />, danger: true },
  ];

  return (
    <div className="settings-page">
      <aside className="settings-sidebar">
        <div className="settings-sidebar-header">
          <button
            className="settings-back-btn"
            onClick={() => navigate('/chat')}
            title="Kembali ke Chat"
          >
            <ArrowLeft size={20} />
          </button>
          <h1>Pengaturan</h1>
        </div>
        <nav className="settings-nav">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              className={`settings-nav-item ${activeTab === tab.key ? 'active' : ''} ${tab.danger ? 'danger' : ''}`}
              onClick={() => setActiveTab(tab.key)}
              style={{ position: 'relative' }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="settings-content">
        {activeTab === 'profile' && user && (
          <ProfileSection user={user} onUpdate={updateUser} />
        )}
        {activeTab === 'email' && user && (
          <EmailSection user={user} onUpdate={updateUser} />
        )}
        {activeTab === 'password' && <PasswordSection />}
        {activeTab === 'delete' && <DangerZone onLogout={logout} />}
      </main>
    </div>
  );
}
