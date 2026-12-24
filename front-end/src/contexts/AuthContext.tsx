import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { User, LoginPayload, RegisterPayload } from '../types';
import { api, apiPost, apiGet, setToken, removeToken } from '../services/api';
import { disconnectEcho } from '../services/echo';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<{ success: boolean; message: string }>;
  register: (payload: RegisterPayload) => Promise<{ success: boolean; message: string }>;
  bypassLogin: () => void;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}

const PREVIEW_USER: User = {
  user_id: 'preview-user',
  username: 'Preview User',
  email: 'preview@cchat.local',
  profile_picture_url: null,
  last_seen: null,
  status: 'online',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    const token = sessionStorage.getItem('auth_token');
    if (!token) {
      setIsLoading(false);
      return;
    }
    try {
      const res = await apiGet<{ user: User }>('/user');
      if (res.success && res.data?.user) {
        setUser(res.data.user);
      } else {
        removeToken();
      }
    } catch {
      removeToken();
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const login = async (payload: LoginPayload) => {
    try {
      const res = await apiPost<{ user: User; token: string }>('/login', payload);
      if (res.success && res.data) {
        setToken(res.data.token);
        setUser(res.data.user);
        return { success: true, message: res.message };
      }
      return { success: false, message: res.message || 'Login gagal' };
    } catch {
      return { success: false, message: 'Terjadi kesalahan. Coba lagi.' };
    }
  };

  const register = async (payload: RegisterPayload) => {
    try {
      const res = await apiPost<{ user: User; token: string }>('/register', payload);
      if (res.success && res.data) {
        setToken(res.data.token);
        setUser(res.data.user);
        return { success: true, message: res.message };
      }
      return { success: false, message: res.message || 'Registrasi gagal' };
    } catch {
      return { success: false, message: 'Terjadi kesalahan. Coba lagi.' };
    }
  };

  const bypassLogin = () => {
    if (!import.meta.env.DEV) return;
    setUser(PREVIEW_USER);
    setIsLoading(false);
  };

  const logout = async () => {
    if (user?.user_id === 'preview-user') {
      setUser(null);
      return;
    }
    try {
      // Set status ke offline sebelum logout agar DB ter-update
      const token = sessionStorage.getItem('auth_token');
      if (token) {
        await api('/user/update-status', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ status: 'offline' }),
        });
      }
      await apiPost('/logout');
    } catch {
      // ignore
    } finally {
      // Bersihkan visible tab counter saat logout
      localStorage.removeItem('visible_chat_tabs');
      sessionStorage.removeItem('chat_tab_registered');
      disconnectEcho();
      removeToken();
      setUser(null);
    }
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  // Track page visibility to update online/offline status
  useEffect(() => {
    if (!user || user.user_id === 'preview-user' || !sessionStorage.getItem('auth_token')) return;

    const getCount = (key: string): number => {
      const val = localStorage.getItem(key);
      return val ? parseInt(val, 10) : 0;
    };

    const setCount = (key: string, val: number) => {
      localStorage.setItem(key, val.toString());
    };

    const setOnlineStatus = async (status: 'online' | 'offline', useKeepalive = false) => {
      try {
        const token = sessionStorage.getItem('auth_token');
        if (!token) return;
        
        await api('/user/update-status', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ status }),
          keepalive: useKeepalive
        });
      } catch (err) {
        console.error('Gagal memperbarui status online/offline:', err);
      }
    };

    const hasRegistered = sessionStorage.getItem('chat_tab_registered') === 'true';
    const isCurrentlyVisible = document.visibilityState === 'visible';

    if (!hasRegistered) {
      sessionStorage.setItem('chat_tab_registered', 'true');
      if (isCurrentlyVisible) {
        const visibleCount = getCount('visible_chat_tabs');
        setCount('visible_chat_tabs', visibleCount + 1);
      }
    }

    // Always set online when the AuthContext visibility useEffect runs and tab is visible.
    // This resolves stale localStorage counters and guarantees the user's online status.
    if (isCurrentlyVisible) {
      setOnlineStatus('online');
    }

    const handleVisibilityChange = () => {
      const visibleCount = getCount('visible_chat_tabs');
      if (document.visibilityState === 'visible') {
        const newCount = visibleCount + 1;
        setCount('visible_chat_tabs', newCount);
        setOnlineStatus('online');
      } else {
        const newCount = Math.max(0, visibleCount - 1);
        setCount('visible_chat_tabs', newCount);
        if (newCount === 0) {
          setOnlineStatus('offline');
        }
      }
    };

    const handleUnload = () => {
      const registered = sessionStorage.getItem('chat_tab_registered') === 'true';
      if (registered) {
        sessionStorage.removeItem('chat_tab_registered');
        if (document.visibilityState === 'visible') {
          const visibleCount = getCount('visible_chat_tabs');
          const newCount = Math.max(0, visibleCount - 1);
          setCount('visible_chat_tabs', newCount);
          if (newCount === 0) {
            setOnlineStatus('offline', true);
          }
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        bypassLogin,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return context;
}
