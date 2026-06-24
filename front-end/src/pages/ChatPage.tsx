import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiGet, apiPost, apiPut, apiDelete } from '../services/api';
import { getEcho, disconnectEcho } from '../services/echo';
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
  const [deletedConversations, setDeletedConversations] = useState<Record<string, string>>(() => {
    try {
      return JSON.parse(localStorage.getItem('deleted_conversations') || '{}');
    } catch {
      return {};
    }
  });
  const [deletingConversationId, setDeletingConversationId] = useState<string | null>(null);
  const subscribedChannels = useRef<Set<string>>(new Set());
  const userRef = useRef(user);
  const activeConversationRef = useRef(activeConversation);
  const conversationsRef = useRef(conversations);

  // Sync user reference to prevent stale closures in listeners
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // Sync active conversation reference to prevent stale closures/stale storage states
  useEffect(() => {
    activeConversationRef.current = activeConversation;
  }, [activeConversation]);

  // Sync conversations reference to prevent stale closures in fetch
  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  // Clean up subscriptions and disconnect Echo when the logged-in user changes (or logs out)
  useEffect(() => {
    disconnectEcho();
    subscribedChannels.current = new Set();
  }, [user]);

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
        const enriched = convList.map((conv) => {
          const enrichedConv = enrichConversation(conv, user);
          const existing = conversationsRef.current.find((c) => c.conversation_id === conv.conversation_id);
          if (existing) {
            const newLatest = enrichedConv.latestMessage || enrichedConv.latest_message;
            const oldLatest = existing.latestMessage || existing.latest_message;
            
            const newLatestId = newLatest?.message_id;
            const oldLatestId = oldLatest?.message_id;
            
            if (newLatestId === oldLatestId) {
              // Preserve count if no new message has arrived
              enrichedConv.unreadCount = existing.unreadCount;
            } else if (newLatest) {
              // A new message has arrived
              const isSentByMe = newLatest.sender_id === user?.user_id;
              if (isSentByMe) {
                enrichedConv.unreadCount = 0;
              } else {
                enrichedConv.unreadCount = (existing.unreadCount || 0) + 1;
              }
            }
          }
          return enrichedConv;
        });
        
        setConversations(enriched);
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
    let unreadCount = Number(conv.unreadCount !== undefined ? conv.unreadCount : (conv.unread_count || 0));

    // Fallback: If backend returns 0, but latestMessage is unread and sent by someone else
    if (
      unreadCount === 0 &&
      latestMessage &&
      latestMessage.sender_id !== currentUser?.user_id &&
      !latestMessage.is_read
    ) {
      unreadCount = 1;
    }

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
        const activeId = activeConversationRef.current?.conversation_id;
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

        // Whisper read receipt to the conversation channel!
        const echoInstance = getEcho();
        echoInstance.private(`conversation.${conv.conversation_id}`).whisper('MessagesRead', {
          conversation_id: conv.conversation_id,
          user_id: userRef.current?.user_id,
        });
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
        const updatedMessage = res.data.message;
        setMessages((prev) =>
          prev.map((m) =>
            m.message_id === messageId ? updatedMessage : m
          )
        );

        // Update conversation list if the edited message is the latest message
        setConversations((prev) =>
          prev.map((c) => {
            if (c.latestMessage?.message_id === messageId) {
              return {
                ...c,
                latestMessage: updatedMessage,
              };
            }
            return c;
          })
        );
      } else {
        alert(res.message || 'Gagal mengedit pesan.');
      }
    } catch (err) {
      console.error('Gagal mengedit pesan:', err);
      alert('Terjadi kesalahan saat mengedit pesan.');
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

        // Update conversation list if the deleted message is the latest message
        setConversations((prev) =>
          prev.map((c) => {
            if (c.latestMessage?.message_id === messageId) {
              return {
                ...c,
                latestMessage: {
                  ...c.latestMessage,
                  content: '',
                  type: 'text' as const,
                },
              };
            }
            return c;
          })
        );
      } else {
        alert(res.message || 'Gagal menghapus pesan.');
      }
    } catch (err) {
      console.error('Gagal menghapus pesan:', err);
      alert('Terjadi kesalahan saat menghapus pesan.');
    }
  };

  // Delete conversation (locally)
  const handleDeleteConversation = useCallback((convId: string) => {
    setDeletingConversationId(convId);
  }, []);

  const confirmDeleteConversation = useCallback(() => {
    if (!deletingConversationId) return;
    const convId = deletingConversationId;

    setDeletedConversations((prev) => {
      const conv = conversationsRef.current.find((c) => c.conversation_id === convId);
      const latestMsg = conv?.latestMessage || conv?.latest_message;
      const latestMsgId = latestMsg?.message_id || 'no-message';
      const updated = { ...prev, [convId]: latestMsgId };
      localStorage.setItem('deleted_conversations', JSON.stringify(updated));
      return updated;
    });

    if (activeConversationRef.current?.conversation_id === convId) {
      setActiveConversation(null);
    }
    setDeletingConversationId(null);
  }, [deletingConversationId]);

  const cancelDeleteConversation = useCallback(() => {
    setDeletingConversationId(null);
  }, []);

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
    if (!userRef.current || conversations.length === 0) return;

    const echo = getEcho();

    conversations.forEach((conv) => {
      const channelName = `conversation.${conv.conversation_id}`;
      if (subscribedChannels.current.has(channelName)) return;

      try {
        const channel = echo.private(channelName);

        channel.listen('.MessageSent', (event: { message: Message }) => {
          const newMsg = event.message;
          const activeId = activeConversationRef.current?.conversation_id;
          const isActive = !!activeId && newMsg.conversation_id === activeId;

          // Add message to current chat if active
          if (isActive) {
            setMessages((prev) => {
              if (prev.some((m) => m.message_id === newMsg.message_id)) return prev;
              return [...prev, newMsg];
            });
            // Mark as read
            apiPut(`/message/${newMsg.conversation_id}/read`)
              .then(() => {
                const echoInstance = getEcho();
                echoInstance.private(`conversation.${newMsg.conversation_id}`).whisper('MessagesRead', {
                  conversation_id: newMsg.conversation_id,
                  user_id: userRef.current?.user_id,
                });
              })
              .catch(() => {});
          }

          // Update conversation list
          setConversations((prev) => {
            const updated = prev.map((c) => {
              if (c.conversation_id === newMsg.conversation_id) {
                const isSentByMe = newMsg.sender_id === userRef.current?.user_id;
                return {
                  ...c,
                  latestMessage: newMsg,
                  unreadCount: isActive || isSentByMe
                    ? 0
                    : Number(c.unreadCount || 0) + 1,
                };
              }
              return c;
            });
            return updated.sort((a, b) => {
              const aTime = a.latestMessage?.created_at || a.created_at;
              const bTime = b.latestMessage?.created_at || b.created_at;
              return new Date(bTime).getTime() - new Date(aTime).getTime();
            });
          });
        });

        // Listen for client whispers when other user reads our messages
        channel.listenForWhisper('MessagesRead', (event: { conversation_id: string, user_id: string }) => {
          const activeId = activeConversationRef.current?.conversation_id;
          if (event.conversation_id === activeId) {
            setMessages((prev) =>
              prev.map((m) =>
                m.sender_id !== event.user_id && !m.is_read
                  ? { ...m, is_read: true, read_at: new Date().toISOString() }
                  : m
              )
            );
          }

          setConversations((prev) =>
            prev.map((c) => {
              if (c.conversation_id === event.conversation_id) {
                const latestMsg = c.latestMessage;
                if (latestMsg && latestMsg.sender_id !== event.user_id) {
                  return {
                    ...c,
                    latestMessage: {
                      ...latestMsg,
                      is_read: true,
                      read_at: new Date().toISOString(),
                    },
                  };
                }
              }
              return c;
            })
          );
        });

        subscribedChannels.current.add(channelName);
      } catch (err) {
        console.error('Failed to listen to conversation channel:', err);
      }
    });
  }, [conversations]);

  // Setup User Private WebSocket channel to listen to events globally (e.g. new conversations)
  useEffect(() => {
    if (!userRef.current) return;

    const echo = getEcho();
    const userChannelName = `user.${userRef.current.user_id}`;

    if (subscribedChannels.current.has(userChannelName)) return;

    try {
      echo
        .private(userChannelName)
        .listen('.MessageSent', (event: { message: Message }) => {
          const newMsg = event.message;
          const activeId = activeConversationRef.current?.conversation_id;
          const isActive = !!activeId && newMsg.conversation_id === activeId;

          // Append message if active chat panel is open for this conversation
          if (isActive) {
            setMessages((prev) => {
              if (prev.some((m) => m.message_id === newMsg.message_id)) return prev;
              return [...prev, newMsg];
            });
            apiPut(`/message/${newMsg.conversation_id}/read`)
              .then(() => {
                const echoInstance = getEcho();
                echoInstance.private(`conversation.${newMsg.conversation_id}`).whisper('MessagesRead', {
                  conversation_id: newMsg.conversation_id,
                  user_id: userRef.current?.user_id,
                });
              })
              .catch(() => {});
          }

          // Check if this conversation exists in our sidebar list
          setConversations((prev) => {
            const exists = prev.some((c) => c.conversation_id === newMsg.conversation_id);
            if (!exists) {
              // If it's a new conversation, fetch conversations from API to render it in sidebar
              fetchConversations();
              return prev;
            }

            // If it already exists, update its latestMessage, unread count, and sort
            const updated = prev.map((c) => {
              if (c.conversation_id === newMsg.conversation_id) {
                const isSentByMe = newMsg.sender_id === userRef.current?.user_id;
                return {
                  ...c,
                  latestMessage: newMsg,
                  unreadCount: isActive || isSentByMe
                    ? 0
                    : Number(c.unreadCount || 0) + 1,
                };
              }
              return c;
            });
            return updated.sort((a, b) => {
              const aTime = a.latestMessage?.created_at || a.created_at;
              const bTime = b.latestMessage?.created_at || b.created_at;
              return new Date(bTime).getTime() - new Date(aTime).getTime();
            });
          });
        });

      subscribedChannels.current.add(userChannelName);
    } catch {
      // Pusher not configured - silent fail
    }
  }, [fetchConversations]);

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
    const activeId = activeConversation?.conversation_id;
    if (!activeId) return;

    // Poll current conversation's messages silently every 4 seconds
    const interval = setInterval(() => {
      fetchMessages(activeId, undefined, true);
    }, 4000);

    return () => clearInterval(interval);
  }, [activeConversation?.conversation_id, fetchMessages]);

  // Clear the unread count badge for the active conversation in the UI reactively
  const conversationsWithClearedActive = useMemo(() => {
    const activeId = activeConversation?.conversation_id;
    return conversations.map((c) =>
      activeId && c.conversation_id === activeId ? { ...c, unreadCount: 0 } : c
    );
  }, [conversations, activeConversation]);

  // Filter conversations by search and local deletion status
  const filteredConversations = useMemo(() => {
    return conversationsWithClearedActive.filter((conv) => {
      // Check search match
      const displayName = conv.displayName || conv.name || '';
      const searchMatch = displayName.toLowerCase().includes(searchQuery.toLowerCase());
      if (!searchMatch) return false;

      // Check if locally deleted
      const deletedMsgId = deletedConversations[conv.conversation_id];
      if (deletedMsgId) {
        const latestMsg = conv.latestMessage || conv.latest_message;
        const currentMsgId = latestMsg?.message_id || 'no-message';
        // If the latest message is still the same one when deleted, hide the chat
        if (currentMsgId === deletedMsgId) {
          return false;
        }
      }
      return true;
    });
  }, [conversationsWithClearedActive, searchQuery, deletedConversations]);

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
        onDeleteConversation={handleDeleteConversation}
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

      {deletingConversationId && (
        <div className="custom-modal-backdrop" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(34, 34, 34, 0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          animation: 'fadeIn 0.2s ease-out'
        }}>
          <div className="custom-confirm-card" style={{
            background: 'var(--bg-secondary, #FDF8EE)',
            border: '1px solid var(--border-light, #F5E7C6)',
            borderRadius: 'var(--radius-lg, 16px)',
            padding: '24px',
            width: '90%',
            maxWidth: '400px',
            boxShadow: 'var(--shadow-lg)',
            textAlign: 'center',
            animation: 'scaleUp 0.2s ease-out'
          }}>
            <h3 style={{ margin: '0 0 12px 0', color: 'var(--text-primary, #222222)', fontSize: '1.25rem', fontFamily: 'inherit', fontWeight: '700' }}>Hapus Percakapan?</h3>
            <p style={{ margin: '0 0 24px 0', color: 'var(--text-secondary, #616161)', fontSize: '0.95rem', lineHeight: '1.5', fontFamily: 'inherit' }}>
              Apakah Anda yakin ingin menghapus percakapan ini dari daftar obrolan Anda? (Pesan di server tidak akan terhapus).
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={cancelDeleteConversation}
                className="modal-btn secondary"
                style={{
                  padding: '10px 20px',
                  borderRadius: 'var(--radius-sm, 6px)',
                  border: '1px solid var(--border-medium, #E0E0E0)',
                  background: '#ffffff',
                  color: 'var(--text-primary, #222222)',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--gray-100, #F5F5F5)'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#ffffff'}
              >
                Batal
              </button>
              <button
                onClick={confirmDeleteConversation}
                className="modal-btn danger"
                style={{
                  padding: '10px 20px',
                  borderRadius: 'var(--radius-sm, 6px)',
                  border: 'none',
                  background: 'var(--error, #EF5350)',
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  boxShadow: '0 4px 12px rgba(239, 83, 80, 0.3)',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#E53935'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'var(--error, #EF5350)'}
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
