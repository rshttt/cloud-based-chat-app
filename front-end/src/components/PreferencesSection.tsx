import { Sun, Moon, Monitor, Globe } from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';

export default function PreferencesSection() {
  const { theme, setTheme, language, setLanguage, t } = usePreferences();

  return (
    <div className="settings-section">
      <h2>{t('preferences')}</h2>
      <p>{t('preferences_desc')}</p>

      <div className="settings-form" style={{ marginTop: '24px' }}>
        {/* Theme Preference */}
        <div className="settings-form-group">
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{t('theme_label')}</span>
          </label>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {[
              { key: 'light', label: t('theme_light'), icon: <Sun size={20} /> },
              { key: 'dark', label: t('theme_dark'), icon: <Moon size={20} /> },
              { key: 'system', label: t('theme_system'), icon: <Monitor size={20} /> },
            ].map((item) => {
              const isActive = theme === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setTheme(item.key as 'light' | 'dark' | 'system')}
                  type="button"
                  style={{
                    flex: '1 1 120px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '16px',
                    borderRadius: '12px',
                    border: isActive ? '2px solid var(--orange)' : '1px solid var(--border-light, rgba(255,255,255,0.08))',
                    background: isActive ? 'rgba(255, 109, 31, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                    color: isActive ? 'var(--orange)' : 'var(--text-primary)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    boxShadow: isActive ? '0 4px 12px rgba(255, 109, 31, 0.15)' : 'none',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.border = '1px solid var(--orange)';
                      e.currentTarget.style.color = 'var(--orange)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.border = '1px solid var(--border-light, rgba(255,255,255,0.08))';
                      e.currentTarget.style.color = 'var(--text-primary)';
                    }
                  }}
                >
                  <div style={{ marginBottom: '8px' }}>{item.icon}</div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Language Preference */}
        <div className="settings-form-group" style={{ marginTop: '32px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Globe size={18} style={{ color: 'var(--orange)' }} />
            <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{t('language_label')}</span>
          </label>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {[
              { key: 'id', label: t('language_id') },
              { key: 'en', label: t('language_en') },
            ].map((item) => {
              const isActive = language === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setLanguage(item.key as 'id' | 'en')}
                  type="button"
                  style={{
                    flex: '1 1 120px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '14px',
                    borderRadius: '12px',
                    border: isActive ? '2px solid var(--orange)' : '1px solid var(--border-light, rgba(255,255,255,0.08))',
                    background: isActive ? 'rgba(255, 109, 31, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                    color: isActive ? 'var(--orange)' : 'var(--text-primary)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    boxShadow: isActive ? '0 4px 12px rgba(255, 109, 31, 0.15)' : 'none',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.border = '1px solid var(--orange)';
                      e.currentTarget.style.color = 'var(--orange)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.border = '1px solid var(--border-light, rgba(255,255,255,0.08))';
                      e.currentTarget.style.color = 'var(--text-primary)';
                    }
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
