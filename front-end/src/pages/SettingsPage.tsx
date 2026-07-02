import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, UserCircle, Mail, Lock, Sliders, Trash2, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { usePreferences } from '../contexts/PreferencesContext';
import ProfileSection from '../components/ProfileSection';
import EmailSection from '../components/EmailSection';
import PasswordSection from '../components/PasswordSection';
import PreferencesSection from '../components/PreferencesSection';
import DangerZone from '../components/DangerZone';
import './SettingsPage.css';

type SettingsTab = 'profile' | 'email' | 'password' | 'preferences' | 'delete' | 'logout';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();
  const { t } = usePreferences();

  const tabs: { key: SettingsTab; labelKey: string; icon: React.ReactNode; danger?: boolean }[] = [
    { key: 'profile', labelKey: 'profile', icon: <UserCircle size={20} /> },
    { key: 'email', labelKey: 'change_email', icon: <Mail size={20} /> },
    { key: 'password', labelKey: 'change_password', icon: <Lock size={20} /> },
    { key: 'preferences', labelKey: 'preferences', icon: <Sliders size={20} /> },
    { key: 'delete', labelKey: 'delete_account', icon: <Trash2 size={20} />, danger: true },
    { key: 'logout', labelKey: 'logout', icon: <LogOut size={20} />, danger: true },
  ];

  return (
    <div className="settings-page">
      <aside className="settings-sidebar">
        <div className="settings-sidebar-header">
          <button
            className="settings-back-btn"
            onClick={() => navigate('/chat')}
            title="Kembali"
          >
            <ArrowLeft size={20} />
          </button>
          <h1>{t('settings')}</h1>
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
              {t(tab.labelKey)}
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
        {activeTab === 'preferences' && <PreferencesSection />}
        {activeTab === 'delete' && <DangerZone onLogout={logout} />}
        {activeTab === 'logout' && (
          <div className="settings-section">
            <h2>{t('logout')}</h2>
            <p>{t('logout_confirm_desc')}</p>
            <div className="settings-form" style={{ marginTop: '24px' }}>
              <button
                className="settings-btn danger"
                onClick={logout}
              >
                <LogOut size={16} /> {t('logout_btn_now')}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
