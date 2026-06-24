import { useNavigate } from 'react-router-dom';
import { Search, MessageSquarePlus, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Conversation, User } from '../types';
import ConversationItem from './ConversationItem';

interface SidebarProps {
  user: User | null;
  conversations: Conversation[];
  activeConversation: Conversation | null;
  isLoading: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectConversation: (conv: Conversation) => void;
  onNewChat: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onDeleteConversation: (convId: string) => void;
}

export default function Sidebar({
  user,
  conversations,
  activeConversation,
  isLoading,
  searchQuery,
  onSearchChange,
  onSelectConversation,
  onNewChat,
  isCollapsed,
  onToggleCollapse,
  onDeleteConversation,
}: SidebarProps) {
  const navigate = useNavigate();

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${activeConversation ? 'hidden' : ''}`}>
      <div className="sidebar-header">
        {!isCollapsed && (
          <div className="sidebar-user">
            <div
              className="sidebar-avatar"
              onClick={() => navigate('/settings')}
              title="Pengaturan"
            >
              {user?.profile_picture_url ? (
                <img src={user.profile_picture_url} alt={user.username} />
              ) : (
                getInitials(user?.username || 'U')
              )}
            </div>
            <span className="sidebar-username">{user?.username || 'Pengguna'}</span>
          </div>
        )}
        <div className="sidebar-actions" style={{ width: isCollapsed ? '100%' : 'auto', justifyContent: 'center' }}>
          {!isCollapsed && (
            <>
              <button
                className="sidebar-btn"
                onClick={onNewChat}
                title="Chat Baru"
                id="btn-new-chat"
              >
                <MessageSquarePlus size={20} />
              </button>
              <button
                className="sidebar-btn"
                onClick={() => navigate('/settings')}
                title="Pengaturan"
                id="btn-settings"
              >
                <Settings size={20} />
              </button>
            </>
          )}
          <button
            className="sidebar-btn toggle-sidebar-btn"
            onClick={onToggleCollapse}
            title={isCollapsed ? "Perbesar Sidebar" : "Perkecil Sidebar"}
          >
            {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <div className="sidebar-search">
          <div className="search-wrapper">
            <Search />
            <input
              className="search-input"
              type="text"
              placeholder="Cari percakapan..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              id="search-conversations"
            />
          </div>
        </div>
      )}

      <div className="conversation-list">
        {isLoading ? (
          <div className="loading-center">
            <div className="loading-spinner" />
          </div>
        ) : conversations.length === 0 ? (
          <div className="conversation-empty">
            <MessageSquarePlus size={48} />
            {!isCollapsed && (
              <p>
                {searchQuery
                  ? 'Tidak ada percakapan ditemukan'
                  : 'Belum ada percakapan. Mulai chat baru!'}
              </p>
            )}
          </div>
        ) : (
          conversations.map((conv) => (
            <ConversationItem
              key={conv.conversation_id}
              conversation={conv}
              isActive={activeConversation?.conversation_id === conv.conversation_id}
              currentUserId={user?.user_id || ''}
              onClick={() => onSelectConversation(conv)}
              onDelete={() => onDeleteConversation(conv.conversation_id)}
            />
          ))
        )}
      </div>
    </aside>
  );
}
