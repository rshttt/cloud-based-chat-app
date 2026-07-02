import React, { createContext, useContext, useState, useEffect } from 'react';

type Theme = 'light' | 'dark' | 'system';
type Language = 'id' | 'en';

type Translations = Record<string, Record<Language, string>>;

const translations: Translations = {
  // Navigation / Tabs
  settings: { id: 'Pengaturan', en: 'Settings' },
  profile: { id: 'Profil', en: 'Profile' },
  change_email: { id: 'Ubah Email', en: 'Change Email' },
  change_password: { id: 'Ubah Password', en: 'Change Password' },
  preferences: { id: 'Tampilan & Bahasa', en: 'Appearance & Language' },
  delete_account: { id: 'Hapus Akun', en: 'Delete Account' },
  logout: { id: 'Logout', en: 'Logout' },

  // Preferences Section
  theme_label: { id: 'Tema Aplikasi', en: 'App Theme' },
  theme_light: { id: 'Terang (Krim)', en: 'Light (Cream)' },
  theme_dark: { id: 'Gelap (Oranye Zinc)', en: 'Dark (Orange Zinc)' },
  theme_system: { id: 'Sistem (Ikuti Perangkat)', en: 'System (Follow Device)' },
  language_label: { id: 'Bahasa', en: 'Language' },
  language_id: { id: 'Bahasa Indonesia', en: 'Indonesian' },
  language_en: { id: 'English', en: 'English' },
  preferences_desc: {
    id: 'Sesuaikan tampilan aplikasi dan bahasa sesuai kenyamanan Anda.',
    en: 'Customize the application appearance and language to your liking.',
  },

  // Sidebar / Chat
  search_placeholder: { id: 'Cari percakapan...', en: 'Search conversations...' },
  active_tab: { id: 'Aktif', en: 'Active' },
  archived_tab: { id: 'Diarsipkan', en: 'Archived' },
  new_chat: { id: 'Chat Baru', en: 'New Chat' },
  no_conversations: { id: 'Belum ada percakapan. Mulai chat baru!', en: 'No conversations yet. Start a new chat!' },
  no_archived: { id: 'Tidak ada percakapan diarsipkan', en: 'No archived conversations' },
  no_search_results: { id: 'Tidak ada percakapan ditemukan', en: 'No conversations found' },

  // Modals
  delete_conv_title: { id: 'Hapus Percakapan?', en: 'Delete Conversation?' },
  delete_conv_desc: {
    id: 'Apakah Anda yakin ingin menghapus percakapan ini dari daftar obrolan Anda? (Pesan di server tidak akan terhapus).',
    en: 'Are you sure you want to delete this conversation from your chat list? (Messages on the server will not be deleted).',
  },
  kick_member_title: { id: 'Keluarkan Anggota?', en: 'Kick Member?' },
  kick_member_desc: {
    id: 'Apakah Anda yakin ingin mengeluarkan anggota ini dari grup?',
    en: 'Are you sure you want to kick this member from the group?',
  },
  leave_group_title: { id: 'Keluar dari Grup?', en: 'Leave Group?' },
  leave_group_desc: {
    id: 'Apakah Anda yakin ingin keluar dari grup ini? Anda tidak akan dapat mengirim atau menerima pesan di grup ini lagi.',
    en: 'Are you sure you want to leave this group? You will not be able to send or receive messages in this group anymore.',
  },
  btn_cancel: { id: 'Batal', en: 'Cancel' },
  btn_delete: { id: 'Hapus', en: 'Delete' },
  btn_kick: { id: 'Keluarkan', en: 'Kick' },
  btn_leave: { id: 'Keluar', en: 'Leave' },
  btn_save: { id: 'Simpan', en: 'Save' },
  btn_updating: { id: 'Memperbarui...', en: 'Updating...' },
  logout_confirm_desc: {
    id: 'Apakah Anda yakin ingin keluar? Anda harus masuk kembali menggunakan email dan password Anda untuk mengakses chat Anda kembali.',
    en: 'Are you sure you want to log out? You will need to log back in using your email and password to access your chats.',
  },
  logout_btn_now: { id: 'Keluar Sekarang', en: 'Log Out Now' },

  // Previews / Statuses
  group_created: { id: 'Grup baru dibuat', en: 'Group created' },
  no_messages_yet: { id: 'Belum ada pesan', en: 'No messages' },
  message_deleted: { id: 'pesan dihapus', en: 'message deleted' },
  media_photo: { id: 'Foto', en: 'Photo' },
  media_video: { id: 'Video', en: 'Video' },
  media_file: { id: 'File', en: 'File' },
  media_audio: { id: 'Audio', en: 'Audio' },
  
  // Profile Section / Dates
  joined_label: { id: 'Bergabung', en: 'Joined' },
  read_label: { id: 'Dibaca', en: 'Read' },
  sent_label: { id: 'Terkirim', en: 'Sent' },
  edit_message: { id: 'Edit pesan', en: 'Edit message' },
  delete_message: { id: 'Hapus pesan', en: 'Delete message' },
  delete_message_confirm: { id: 'Hapus pesan ini?', en: 'Delete this message?' },
  edited_label: { id: 'diedit', en: 'edited' },
};

export function translateSystemMessage(content: string, lang: Language): string {
  if (!content) return content;
  
  if (content === 'Grup baru dibuat') {
    return lang === 'en' ? 'Group created' : 'Grup baru dibuat';
  }
  
  // Pattern 1: <username> ditambahkan ke grup oleh <admin>
  if (content.includes(' ditambahkan ke grup oleh ')) {
    const parts = content.split(' ditambahkan ke grup oleh ');
    if (parts.length === 2) {
      return lang === 'en'
        ? `${parts[0]} was added to the group by ${parts[1]}`
        : `${parts[0]} ditambahkan ke grup oleh ${parts[1]}`;
    }
  }
  
  // Pattern 2: <username> dikeluarkan dari grup oleh <admin>
  if (content.includes(' dikeluarkan dari grup oleh ')) {
    const parts = content.split(' dikeluarkan dari grup oleh ');
    if (parts.length === 2) {
      return lang === 'en'
        ? `${parts[0]} was kicked from the group by ${parts[1]}`
        : `${parts[0]} dikeluarkan dari grup oleh ${parts[1]}`;
    }
  }
  
  // Pattern 3: <username> keluar dari grup
  if (content.endsWith(' keluar dari grup')) {
    const targetUser = content.slice(0, -17);
    return lang === 'en'
      ? `${targetUser} left the group`
      : `${targetUser} keluar dari grup`;
  }
  
  return content;
}

interface PreferencesContextType {
  theme: Theme;
  language: Language;
  setTheme: (theme: Theme) => void;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const PreferencesContext = createContext<PreferencesContextType | undefined>(undefined);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    return (localStorage.getItem('app_theme') as Theme) || 'system';
  });

  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('app_language') as Language) || 'id';
  });

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('app_theme', newTheme);
  };

  const setLanguage = (newLang: Language) => {
    setLanguageState(newLang);
    localStorage.setItem('app_language', newLang);
  };

  // Handle CSS class toggle for theme
  useEffect(() => {
    const applyTheme = (resolvedTheme: 'light' | 'dark') => {
      document.body.classList.remove('theme-light', 'theme-dark');
      document.body.classList.add(`theme-${resolvedTheme}`);
    };

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = (e: MediaQueryListEvent) => {
        applyTheme(e.matches ? 'dark' : 'light');
      };

      applyTheme(mediaQuery.matches ? 'dark' : 'light');
      mediaQuery.addEventListener('change', handleChange);

      return () => {
        mediaQuery.removeEventListener('change', handleChange);
      };
    } else {
      applyTheme(theme);
    }
  }, [theme]);

  const t = (key: string): string => {
    if (!translations[key]) return key;
    return translations[key][language];
  };

  return (
    <PreferencesContext.Provider value={{ theme, language, setTheme, setLanguage, t }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return context;
}
