import { useState, useEffect } from 'react';
import { X, Search, Users, MessageSquare } from 'lucide-react';
import { apiGet } from '../services/api';
import type { User } from '../types';

interface NewChatModalProps {
  currentUserId: string;
  onClose: () => void;
  onCreate: (type: 'direct' | 'group', participantIds: string[], groupName?: string) => Promise<void> | void;
}

export default function NewChatModal({ currentUserId, onClose, onCreate }: NewChatModalProps) {
  const [tab, setTab] = useState<'direct' | 'group'>('direct');
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [groupName, setGroupName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      if (!search.trim()) {
        setUsers([]);
        return;
      }

      setIsLoading(true);
      try {
        const res = await apiGet<{ users: { data: User[] } }>(`/users/search?query=${encodeURIComponent(search)}`);
        if (res.success && res.data?.users?.data) {
          const allUsers = res.data.users.data || [];
          setUsers(allUsers.filter((u) => u.user_id !== currentUserId));
        }
      } catch {
        setUsers([]);
      } finally {
        setIsLoading(false);
      }
    };

    // Gunakan Debounce agar tidak menembak API setiap huruf diketik
    const timer = setTimeout(() => {
      fetchUsers();
    }, 500);

    return () => clearTimeout(timer);
  }, [currentUserId, search]);

  // Karena pencarian sudah dilakukan di server, kita tinggal pakai data dari API
  const filteredUsers = users;

  const handleSelectUser = (user: User) => {
    if (tab === 'direct') {
      setSelectedUsers([user]);
    } else {
      const isSelected = selectedUsers.some((u) => u.user_id === user.user_id);
      if (isSelected) {
        setSelectedUsers((prev) => prev.filter((u) => u.user_id !== user.user_id));
      } else {
        setSelectedUsers((prev) => [...prev, user]);
      }
    }
  };

  const handleCreate = async () => {
    if (selectedUsers.length === 0) return;
    setIsCreating(true);
    try {
      const ids = selectedUsers.map((u) => u.user_id);
      await onCreate(tab, ids, tab === 'group' ? groupName : undefined);
    } finally {
      setIsCreating(false);
    }
  };

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  const canCreate =
    tab === 'direct'
      ? selectedUsers.length === 1
      : selectedUsers.length >= 1 && groupName.trim().length > 0;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Chat Baru</h2>
          <button className="modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="modal-tabs">
            <button
              className={`modal-tab ${tab === 'direct' ? 'active' : ''}`}
              onClick={() => { setTab('direct'); setSelectedUsers([]); }}
            >
              <MessageSquare size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />
              Pesan Langsung
            </button>
            <button
              className={`modal-tab ${tab === 'group' ? 'active' : ''}`}
              onClick={() => { setTab('group'); setSelectedUsers([]); }}
            >
              <Users size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />
              Grup Baru
            </button>
          </div>

          {tab === 'group' && (
            <input
              className="group-name-input"
              type="text"
              placeholder="Nama grup..."
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
            />
          )}

          {tab === 'group' && selectedUsers.length > 0 && (
            <div className="selected-users-chips">
              {selectedUsers.map((u) => (
                <span key={u.user_id} className="user-chip">
                  {u.username}
                  <button onClick={() => handleSelectUser(u)}>
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-primary)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-md)', padding: '0 12px', marginBottom: 12 }}>
            <Search size={16} style={{ color: 'var(--gray-400)', flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Cari pengguna..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ flex: 1, padding: '10px 8px', border: 'none', background: 'transparent', outline: 'none', color: 'var(--dark)', width: '100%' }}
            />
          </div>

          <div className="user-list">
            {isLoading ? (
              <div className="loading-center" style={{ padding: '32px' }}>
                <div className="loading-spinner" />
              </div>
            ) : filteredUsers.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--gray-500)', padding: '24px' }}>
                {search ? 'Pengguna tidak ditemukan' : 'Belum ada pengguna lain'}
              </p>
            ) : (
              filteredUsers.map((user) => {
                const isSelected = selectedUsers.some((u) => u.user_id === user.user_id);
                return (
                  <div
                    key={user.user_id}
                    className={`user-list-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectUser(user)}
                  >
                    <div className="user-item-avatar">
                      {user.profile_picture_url ? (
                        <img src={user.profile_picture_url} alt={user.username} />
                      ) : (
                        getInitials(user.username)
                      )}
                    </div>
                    <div className="user-item-info">
                      <div className="user-item-name">{user.username}</div>
                      <div className="user-item-status">
                        {user.status === 'online' ? '🟢 Online' : 'Offline'}
                      </div>
                    </div>
                    {isSelected && (
                      <div style={{ color: 'var(--orange)', fontWeight: 700, fontSize: '1.2rem' }}>✓</div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button className="modal-btn secondary" onClick={onClose}>
            Batal
          </button>
          <button
            className="modal-btn primary"
            disabled={!canCreate || isCreating}
            onClick={handleCreate}
          >
            {isCreating ? <span className="spinner" /> : tab === 'direct' ? 'Mulai Chat' : 'Buat Grup'}
          </button>
        </div>
      </div>
    </div>
  );
}
