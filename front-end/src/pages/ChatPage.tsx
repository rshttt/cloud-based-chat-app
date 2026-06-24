import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiGet, apiPost, apiPut, apiDelete } from '../services/api';
import { getEcho } from '../services/echo';
import type { Conversation, Message, User, PaginatedResponse } from '../types';
import Sidebar from '../components/Sidebar';
import ChatPanel from '../components/ChatPanel';
import EmptyChat from '../components/EmptyChat';
import NewChatModal from '../components/NewChatModal';
import './ChatPage.css';

export default function ChatPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [nextMessagesCursor, setNextMessagesCursor] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const subscribedChannels = useRef<Set<string>>(new Set());

  // Fetch conversations
  const fetchConversations = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiGet<{ conversations: PaginatedResponse<Conversation> | Conversation[] }>('/conversation/user');
      if (res.success && res.data?.conversations) {
        const convList = Array.isArray(res.data.conversations)
          ? res.data.conversations
          : res.data.conversations.data || [];

        // Enrich conversations with display info
        const enriched = convList.map((conv) => enrichConversation(conv, user));
        
        // Hide badge for the active conversation immediately
        const activeId = sessionStorage.getItem('active_conversation_id');
        const finalConversations = enriched.map((c) =>
          c.conversation_id === activeId ? { ...c, unreadCount: 0 } : c
        );
        
        setConversations(finalConversations);
      }
    } catch (err) {
      console.error('Gagal memuat percakapan:', err);
    } finally {
      setIsLoadingConversations(false);
    }
  }, [user]);

  // Enrich conversation with display name/avatar
  function enrichConversation(conv: Conversation & { unread_count?: number }, currentUser: User | null): Conversation {
    const latestMessage = conv.latestMessage || conv.latest_message;
    const unreadCount = conv.unreadCount !== undefined ? conv.unreadCount : (conv.unread_count || 0);
    if (!currentUser) {
      return {
        ...conv,
        latestMessage,
        unreadCount,
        displayName: conv.name || 'Percakapan',
        displayAvatar: null,
      };
    }
    if (conv.type === 'direct') {
      const otherUser = conv.users?.find((u) => u.user_id !== currentUser.user_id);
      return {
        ...conv,
        latestMessage,
        unreadCount,
        displayName: otherUser?.username || conv.name || 'Pengguna',
        displayAvatar: otherUser?.profile_picture_url || null,
      };
    }
    return {
      ...conv,
      latestMessage,
      unreadCount,
      displayName: conv.name || 'Grup',
      displayAvatar: null,
    };
  }

  // Fetch messages for a conversation
  const fetchMessages = useCallback(async (conversationId: string, cursor?: string, isSilent = false) => {
    if (!isSilent) setIsLoadingMessages(true);
    try {
      const url = cursor
        ? `/message/${conversationId}?cursor=${cursor}`
        : `/message/${conversationId}`;
      const res = await apiGet<{ messages: PaginatedResponse<Message> }>(url);
      if (res.success && res.data?.messages) {
        const msgData = res.data.messages;
        const newMessages = (msgData.data || []).reverse();
        if (cursor) {
          setMessages((prev) => [...newMessages, ...prev]);
        } else {
          setMessages((prev) => {
            const hasChanged = prev.length !== newMessages.length ||
              (prev.length > 0 && newMessages.length > 0 &&
               prev[prev.length - 1].message_id !== newMessages[newMessages.length - 1].message_id) ||
              // Also detect edits, deletes, read status, and update timestamps
              prev.some((m, i) => {
                const n = newMessages[i];
                return !n ||
                  m.content !== n.content ||
                  m.is_edited !== n.is_edited ||
                  m.type !== n.type ||
                  m.is_read !== n.is_read ||
                  m.updated_at !== n.updated_at;
              });
            return hasChanged ? newMessages : prev;
          });
        }
        setNextMessagesCursor(msgData.next_cursor);

        // Mark as read if it is the active conversation
        const activeId = sessionStorage.getItem('active_conversation_id');
        if (conversationId === activeId) {
          apiPut(`/message/${conversationId}/read`).then(() => {
            setConversations((prev) =>
              prev.map((c) =>
                c.conversation_id === conversationId ? { ...c, unreadCount: 0 } : c
              )
            );
          }).catch((err) => {
            console.error('Gagal menandai pesan dibaca saat polling:', err);
          });
        }
      }
    } catch (err) {
      console.error('Gagal memuat pesan:', err);
    } finally {
      if (!isSilent) setIsLoadingMessages(false);
    }
  }, []);

  // Select conversation
  const handleSelectConversation = useCallback(
    async (conv: Conversation) => {
      setActiveConversation(conv);
      sessionStorage.setItem('active_conversation_id', conv.conversation_id);
      setMessages([]);
      setNextMessagesCursor(null);
      await fetchMessages(conv.conversation_id);

      // Mark as read
      try {
        await apiPut(`/message/${conv.conversation_id}/read`);
        setConversations((prev) =>
          prev.map((c) =>
            c.conversation_id === conv.conversation_id ? { ...c, unreadCount: 0 } : c
          )
        );
      } catch (err) {
        console.error('Gagal menandai pesan dibaca saat memilih obrolan:', err);
      }
    },
    [fetchMessages]
  );

  // Send message
  const handleSendMessage = async (content: string, type: string = 'text') => {
    if (!activeConversation) return;
    try {
      const res = await apiPost<{ message: Message }>(
        `/message/${activeConversation.conversation_id}/send`,
        { content, type }
      );
      if (res.success && res.data?.message) {
        setMessages((prev) => [...prev, res.data!.message]);
        // Update conversation list to move this to top
        setConversations((prev) => {
          const exists = prev.some(
            (c) => c.conversation_id === activeConversation.conversation_id
          );
          if (!exists) {
            // Conversation not in sidebar yet — re-fetch to add it
            fetchConversations();
            return prev;
          }
          const updated = prev.map((c) =>
            c.conversation_id === activeConversation.conversation_id
              ? { ...c, latestMessage: res.data!.message }
              : c
          );
          return updated.sort((a, b) => {
            const aTime = a.latestMessage?.created_at || a.created_at;
            const bTime = b.latestMessage?.created_at || b.created_at;
            return new Date(bTime).getTime() - new Date(aTime).getTime();
          });
        });
      }
    } catch (err) {
      console.error('Gagal mengirim pesan:', err);
    }
  };

  // Load more messages
  const handleLoadMore = () => {
    if (activeConversation && nextMessagesCursor) {
      fetchMessages(activeConversation.conversation_id, nextMessagesCursor);
    }
  };

  // Edit message
  const handleEditMessage = async (messageId: string, newContent: string) => {
    try {
      const res = await apiPut<{ message: Message }>(
        `/message/${messageId}/update`,
        { content: newContent }
      );
      if (res.success && res.data?.message) {
        setMessages((prev) =>
          prev.map((m) =>
            m.message_id === messageId
              ? { ...m, content: newContent, is_edited: true }
              : m
          )
        );
      }
    } catch (err) {
      console.error('Gagal mengedit pesan:', err);
    }
  };

  // Delete message
  const handleDeleteMessage = async (messageId: string) => {
    try {
      const res = await apiDelete(`/message/${messageId}/delete`);
      if (res.success) {
        setMessages((prev) =>
          prev.map((m) =>
            m.message_id === messageId
              ? { ...m, content: '', type: 'text' as const }
              : m
          )
        );
      }
    } catch (err) {
      console.error('Gagal menghapus pesan:', err);
    }
  };

  // Create new conversation
  const handleCreateConversation = async (
    type: 'direct' | 'group',
    participantIds: string[],
    groupName?: string
  ) => {
    // If it's a direct message, check if it already exists locally
    if (type === 'direct' && participantIds.length === 1) {
      const existing = conversations.find(
        (c) => c.type === 'direct' && c.users?.some((u) => u.user_id === participantIds[0])
      );
      if (existing) {
        setShowNewChat(false);
        handleSelectConversation(existing);
        return;
      }
    }

    try {
      const body: Record<string, unknown> = {
        type,
        participants: participantIds.map((id) => ({ user_id: id })),
      };
      if (type === 'group' && groupName) {
        body.name = groupName;
      }
      const res = await apiPost<{ conversation: Conversation }>('/conversation/create', body);

      // Always close the modal
      setShowNewChat(false);

      if (res.success && res.data?.conversation) {
        const newConv = res.data.conversation;
        const enriched = enrichConversation(newConv, user!);
        
        // Add to conversations state
        setConversations((prev) => {
          const exists = prev.some((c) => c.conversation_id === newConv.conversation_id);
          if (!exists) {
            return [enriched, ...prev];
          }
          return prev;
        });

        // Select it immediately
        await handleSelectConversation(enriched);

        // Fetch conversations in the background to ensure list is synced
        fetchConversations();
      } else {
        await fetchConversations();
      }
    } catch (err) {
      console.error('Gagal membuat percakapan:', err);
      setShowNewChat(false);
      await fetchConversations();
    }
  };

  // Setup WebSocket listeners
  useEffect(() => {
    if (!user || conversations.length === 0) return;

    const echo = getEcho();

    conversations.forEach((conv) => {
      const channelName = `conversation.${conv.conversation_id}`;
      if (subscribedChannels.current.has(channelName)) return;

      try {
        echo
          .private(channelName)
          .listen('.MessageSent', (event: { message: Message }) => {
            const newMsg = event.message;

            // Add message to current chat if active
            setActiveConversation((current) => {
              if (current?.conversation_id === newMsg.conversation_id) {
                setMessages((prev) => {
                  if (prev.some((m) => m.message_id === newMsg.message_id)) return prev;
                  return [...prev, newMsg];
                });
                // Mark as read
                apiPut(`/message/${newMsg.conversation_id}/read`).catch(() => {});
              } else {
                // Increment unread
                setConversations((prev) =>
                  prev.map((c) =>
                    c.conversation_id === newMsg.conversation_id
                      ? { ...c, unreadCount: (c.unreadCount || 0) + 1 }
                      : c
                  )
                );
              }
              return current;
            });

            // Update conversation list
            setConversations((prev) => {
              const updated = prev.map((c) =>
                c.conversation_id === newMsg.conversation_id
                  ? { ...c, latestMessage: newMsg }
                  : c
              );
              return updated.sort((a, b) => {
                const aTime = a.latestMessage?.created_at || a.created_at;
                const bTime = b.latestMessage?.created_at || b.created_at;
                return new Date(bTime).getTime() - new Date(aTime).getTime();
              });
            });
          });
        subscribedChannels.current.add(channelName);
      } catch {
        // Pusher not configured - silent fail
      }
    });
  }, [user, conversations]);

  // Setup User Private WebSocket channel to listen to events globally (e.g. new conversations)
  useEffect(() => {
    if (!user) return;

    const echo = getEcho();
    const userChannelName = `user.${user.user_id}`;

    if (subscribedChannels.current.has(userChannelName)) return;

    try {
      echo
        .private(userChannelName)
        .listen('.MessageSent', (event: { message: Message }) => {
          const newMsg = event.message;

          // Check if this conversation exists in our sidebar list
          setConversations((prev) => {
            const exists = prev.some((c) => c.conversation_id === newMsg.conversation_id);
            if (!exists) {
              // If it's a new conversation, fetch conversations from API to render it in sidebar
              fetchConversations();
              return prev;
            }

            // If it already exists, update its latestMessage and sort
            const updated = prev.map((c) =>
              c.conversation_id === newMsg.conversation_id
                ? { ...c, latestMessage: newMsg }
                : c
            );
            return updated.sort((a, b) => {
              const aTime = a.latestMessage?.created_at || a.created_at;
              const bTime = b.latestMessage?.created_at || b.created_at;
              return new Date(bTime).getTime() - new Date(aTime).getTime();
            });
          });

          // Append message if active chat panel is open for this conversation
          setActiveConversation((current) => {
            if (current?.conversation_id === newMsg.conversation_id) {
              setMessages((prev) => {
                if (prev.some((m) => m.message_id === newMsg.message_id)) return prev;
                return [...prev, newMsg];
              });
              apiPut(`/message/${newMsg.conversation_id}/read`).catch(() => {});
            } else {
              // Otherwise increment unread badge for the conversation
              setConversations((prev) =>
                prev.map((c) =>
                  c.conversation_id === newMsg.conversation_id
                    ? { ...c, unreadCount: (c.unreadCount || 0) + 1 }
                    : c
                )
              );
            }
            return current;
          });
        });

      subscribedChannels.current.add(userChannelName);
    } catch {
      // Pusher not configured - silent fail
    }
  }, [user, fetchConversations]);

  // Initial load
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Restore active conversation when conversations list is populated
  useEffect(() => {
    if (conversations.length > 0 && !activeConversation) {
      const savedActiveId = sessionStorage.getItem('active_conversation_id');
      if (savedActiveId) {
        const match = conversations.find((c) => c.conversation_id === savedActiveId);
        if (match) {
          handleSelectConversation(match);
        }
      }
    }
  }, [conversations, activeConversation, handleSelectConversation]);

  // Sync active conversation with the latest data from conversations list (e.g. status/users updates)
  useEffect(() => {
    if (activeConversation) {
      const updated = conversations.find(
        (c) => c.conversation_id === activeConversation.conversation_id
      );
      if (updated && updated !== activeConversation) {
        setActiveConversation(updated);
      }
    }
  }, [conversations, activeConversation]);

  // Polling fallback to keep data synchronized when WebSockets are unavailable (e.g. BROADCAST_CONNECTION=log)
  useEffect(() => {
    // Poll conversation list every 4 seconds
    const interval = setInterval(() => {
      fetchConversations();
    }, 4000);

    return () => clearInterval(interval);
  }, [fetchConversations]);

  useEffect(() => {
    if (!activeConversation) return;

    // Poll current conversation's messages silently every 4 seconds
    const interval = setInterval(() => {
      fetchMessages(activeConversation.conversation_id, undefined, true);
    }, 4000);

    return () => clearInterval(interval);
  }, [activeConversation, fetchMessages]);

  // Filter conversations by search
  const filteredConversations = conversations.filter((conv) =>
    (conv.displayName || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="chat-page">
      <Sidebar
        user={user}
        conversations={filteredConversations}
        activeConversation={activeConversation}
        isLoading={isLoadingConversations}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSelectConversation={handleSelectConversation}
        onNewChat={() => setShowNewChat(true)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      {activeConversation ? (
        <ChatPanel
          conversation={activeConversation}
          messages={messages}
          currentUserId={user?.user_id || ''}
          isLoading={isLoadingMessages}
          hasMore={!!nextMessagesCursor}
          onSendMessage={handleSendMessage}
          onEditMessage={handleEditMessage}
          onDeleteMessage={handleDeleteMessage}
          onLoadMore={handleLoadMore}
          onBack={() => {
            setActiveConversation(null);
            sessionStorage.removeItem('active_conversation_id');
          }}
        />
      ) : (
        <EmptyChat />
      )}

      {showNewChat && (
        <NewChatModal
          currentUserId={user?.user_id || ''}
          onClose={() => setShowNewChat(false)}
          onCreate={handleCreateConversation}
        />
      )}
    </div>
  );
}
