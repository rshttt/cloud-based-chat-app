import { useNavigate } from 'react-router-dom';
import { Search, MessageSquarePlus, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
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
  onArchiveConversation: (convId: string) => void;
  archivedConversationIds: Record<string, boolean>;
  sidebarTab: 'active' | 'archived';
  onTabChange: (tab: 'active' | 'archived') => void;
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
  onArchiveConversation,
  archivedConversationIds,
  sidebarTab,
  onTabChange,
}: SidebarProps) {
  const navigate = useNavigate();
  const { t } = usePreferences();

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
                title={t('new_chat')}
                id="btn-new-chat"
              >
                <MessageSquarePlus size={20} />
              </button>
              <button
                className="sidebar-btn"
                onClick={() => navigate('/settings')}
                title={t('settings')}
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
              placeholder={t('search_placeholder')}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              id="search-conversations"
            />
          </div>
        </div>
      )}

      {!isCollapsed && (
        <div className="sidebar-tabs" style={{ display: 'flex', gap: '8px', padding: '0 16px 12px 16px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <button
            onClick={() => onTabChange('active')}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: '8px',
              border: 'none',
              background: sidebarTab === 'active' ? 'var(--orange, #ff6d1f)' : 'transparent',
              color: sidebarTab === 'active' ? '#ffffff' : 'var(--text-secondary, #616161)',
              fontWeight: '600',
              fontSize: '0.85rem',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            {t('active_tab')}
          </button>
          <button
            onClick={() => onTabChange('archived')}
            style={{
              flex: 1,
              padding: '8px',
              borderRadius: '8px',
              border: 'none',
              background: sidebarTab === 'archived' ? 'var(--orange, #ff6d1f)' : 'transparent',
              color: sidebarTab === 'archived' ? '#ffffff' : 'var(--text-secondary, #616161)',
              fontWeight: '600',
              fontSize: '0.85rem',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            {t('archived_tab')}
          </button>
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
                  ? t('no_search_results')
                  : sidebarTab === 'archived'
                  ? t('no_archived')
                  : t('no_conversations')}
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
              onArchive={() => onArchiveConversation(conv.conversation_id)}
              isArchived={!!archivedConversationIds[conv.conversation_id]}
            />
          ))
        )}
      </div>
    </aside>
  );
}
