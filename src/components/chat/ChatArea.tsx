'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore, useGroupsStore, useMessagesStore, useOnlineUsersStore } from '@/store';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { GroupHeader } from './GroupHeader';
import { TypingIndicator } from './TypingIndicator';
import { ConnectionStatusBar } from './ConnectionStatusBar';
import { Message, GroupTheme } from '@/types';
import { ChevronDown, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getThemeColors } from '@/lib/themes';
import { useNotifications } from '@/hooks';
import { LoadingSpinner } from '@/components/ui';

interface ChatAreaProps {
  isMobile?: boolean;
  onOpenSidebar?: () => void;
}

export function ChatArea({ isMobile = false, onOpenSidebar }: ChatAreaProps) {
  const { user } = useAuthStore();
  const { activeGroup, updateGroup } = useGroupsStore();
  const {
    messages,
    isLoading,
    hasMore,
    setMessages,
    addMessage,
    updateMessage,
    removeMessage,
    prependMessages,
    setLoading,
    setHasMore,
    clearMessages,
    setReplyTo,
    scrollToMessageId,
    highlightedMessageId,
    setScrollToMessageId,
  } = useMessagesStore();
  const { setOnlineUsers, addOnlineUser, removeOnlineUser, setTypingUser, removeTypingUser } = useOnlineUsersStore();
  const { notifyNewMessage } = useNotifications();

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messageRefsMap = useRef<Map<string, HTMLDivElement>>(new Map());
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [newMessageCount, setNewMessageCount] = useState(0);
  const channelRef = useRef<ReturnType<ReturnType<typeof createClient>['channel']> | null>(null);

  // Scroll to a specific message
  useEffect(() => {
    if (scrollToMessageId && messages.length > 0) {
      const messageElement = messageRefsMap.current.get(scrollToMessageId);
      if (messageElement) {
        messageElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setScrollToMessageId(null);
      }
    }
  }, [scrollToMessageId, messages, setScrollToMessageId]);

  // Scroll to bottom
  const scrollToBottom = useCallback((smooth = true) => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
      setShowScrollButton(false);
      setNewMessageCount(0);
    }
  }, []);

  // Fetch messages
  const fetchMessages = useCallback(async (groupId: string, before?: string) => {
    const supabase = createClient();

    let query = supabase
      .from('messages')
      .select(`*, sender:users(*), reactions:message_reactions(*, user:users(*))`)
      .eq('group_id', groupId)
      .order('created_at', { ascending: false })
      .limit(50);

    if (before) {
      query = query.lt('created_at', before);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching messages:', error);
      return [];
    }

    // Fetch reply messages
    const messagesWithReplies = await Promise.all(
      (data || []).map(async (msg: any) => {
        if (msg.reply_to) {
          const { data: replyMsg } = await supabase
            .from('messages')
            .select('*, sender:users(*)')
            .eq('id', msg.reply_to)
            .single();

          if (replyMsg) {
            msg.reply_message = replyMsg;
          }
        }
        return msg;
      })
    );

    return messagesWithReplies.reverse();
  }, []);

  // Initialize messages and realtime
  useEffect(() => {
    if (!activeGroup || !user) return;

    const initializeChat = async () => {
      setLoading(true);
      clearMessages();

      // Load group members for online status
      const supabase = createClient();
      const { data: membersData } = await supabase
        .from('group_members')
        .select('*, user:users(*)')
        .eq('group_id', activeGroup.id);

      if (membersData) {
        updateGroup(activeGroup.id, { members: membersData });
      }

      const initialMessages = await fetchMessages(activeGroup.id);
      setMessages(initialMessages);
      setHasMore(initialMessages.length === 50);

      setTimeout(() => scrollToBottom(false), 100);
    };

    initializeChat();

    // Realtime subscription
    const supabase = createClient();

    const channel = supabase
      .channel(`group:${activeGroup.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `group_id=eq.${activeGroup.id}`,
      }, async (payload: { new: { id: string } }) => {
        const { data: newMessage } = await supabase
          .from('messages')
          .select(`*, sender:users(*), reactions:message_reactions(*, user:users(*))`)
          .eq('id', payload.new.id)
          .single();

        if (newMessage) {
          // Fetch reply message if exists
          if (newMessage.reply_to) {
            const { data: replyMsg } = await supabase
              .from('messages')
              .select('*, sender:users(*)')
              .eq('id', newMessage.reply_to)
              .single();

            if (replyMsg) {
              newMessage.reply_message = replyMsg;
            }
          }

          addMessage(newMessage);
          notifyNewMessage(newMessage);

          if (messagesContainerRef.current) {
            const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
            const isNearBottom = scrollHeight - scrollTop - clientHeight < 200;

            if (isNearBottom || newMessage.sender_id === user.id) {
              setTimeout(() => scrollToBottom(), 100);
            } else {
              setNewMessageCount((prev) => prev + 1);
              setShowScrollButton(true);
            }
          }
        }
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'messages',
        filter: `group_id=eq.${activeGroup.id}`,
      }, async (payload: { new: { id: string } }) => {
        const { data: updatedMessage } = await supabase
          .from('messages')
          .select(`*, sender:users(*), reactions:message_reactions(*, user:users(*))`)
          .eq('id', payload.new.id)
          .single();

        if (updatedMessage) {
          updateMessage(updatedMessage.id, updatedMessage);
        }
      })
      .on('postgres_changes', {
        event: 'DELETE',
        schema: 'public',
        table: 'messages',
        filter: `group_id=eq.${activeGroup.id}`,
      }, (payload: { old: { id?: string } }) => {
        removeMessage((payload.old as any).id);
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'message_reactions',
      }, async (payload: { new?: { message_id?: string }; old?: { message_id?: string } }) => {
        const messageId = (payload.new as any)?.message_id || (payload.old as any)?.message_id;
        if (messageId) {
          const { data: updatedMessage } = await supabase
            .from('messages')
            .select(`*, sender:users(*), reactions:message_reactions(*, user:users(*))`)
            .eq('id', messageId)
            .single();

          if (updatedMessage) {
            updateMessage(updatedMessage.id, updatedMessage);
          }
        }
      })
      .on('broadcast', { event: 'typing' }, ({ payload }: { payload: { user_id: string; username: string; typing?: boolean } }) => {
        if (payload.user_id !== user.id) {
          setTypingUser({
            user_id: payload.user_id,
            group_id: activeGroup.id,
            username: payload.username,
            timestamp: Date.now(),
          });
          setTimeout(() => removeTypingUser(payload.user_id), 3000);
        }
      })
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const onlineIds = Object.values(state).flat().map((p) => (p as { user_id: string }).user_id);
        setOnlineUsers(onlineIds);
      })
      .on('presence', { event: 'join' }, ({ newPresences }: { newPresences: Array<{ user_id: string }> }) => {
        newPresences.forEach((p) => addOnlineUser(p.user_id));
      })
      .on('presence', { event: 'leave' }, ({ leftPresences }: { leftPresences: Array<{ user_id: string }> }) => {
        leftPresences.forEach((p) => removeOnlineUser(p.user_id));
      })
      .subscribe(async (status: string) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ user_id: user.id, username: user.username });
        }
      });

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [activeGroup?.id, user?.id]);

  // Handle scroll
  const handleScroll = useCallback(async () => {
    if (!messagesContainerRef.current || !activeGroup) return;

    const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;

    // Show/hide scroll button
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    if (distanceFromBottom > 400) {
      setShowScrollButton(true);
    } else {
      setShowScrollButton(false);
      setNewMessageCount(0);
    }

    // Load more messages
    if (scrollTop < 100 && messages.length > 0 && !isLoadingMore && hasMore) {
      setIsLoadingMore(true);
      const oldestMessage = messages[0];
      const olderMessages = await fetchMessages(activeGroup.id, oldestMessage.created_at);

      if (olderMessages.length > 0) {
        prependMessages(olderMessages);
        setHasMore(olderMessages.length === 50);
      } else {
        setHasMore(false);
      }

      setIsLoadingMore(false);
    }
  }, [activeGroup?.id, messages, isLoadingMore, hasMore, fetchMessages, prependMessages, setHasMore]);

  // Date separator helper
  const formatDateSeparator = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Bugün';
    if (date.toDateString() === yesterday.toDateString()) return 'Dün';

    return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  if (!activeGroup) return null;

  const themeColors = getThemeColors(activeGroup.theme as GroupTheme);

  return (
    <div className="flex-1 flex flex-col bg-[#08080e] h-full w-full relative overflow-hidden">
      {/* Header */}
      <GroupHeader isMobile={isMobile} onOpenSidebar={onOpenSidebar} />

      {/* Subtle separator */}
      <div className="h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />

      {/* Connection Status */}
      <ConnectionStatusBar />

      {/* Messages Area */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className={`flex-1 overflow-y-auto scroll-smooth ${themeColors.chatBackground}`}
      >
        {/* Loading more spinner */}
        {isLoadingMore && (
          <div className="flex justify-center py-3">
            <div className="px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.06] flex items-center gap-2 backdrop-blur-sm">
              <LoadingSpinner size="sm" />
              <span className="text-[11px] text-white/40">Eski mesajlar yükleniyor</span>
            </div>
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="flex flex-col items-center gap-3">
              <LoadingSpinner size="lg" />
              <p className="text-sm text-white/40">Mesajlar yükleniyor...</p>
            </div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full px-6">
            <div className="text-center max-w-[260px]">
              <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/10">
                <Sparkles className="w-7 h-7 text-indigo-400/80" />
              </div>
              <p className="text-white/60 font-medium text-[15px] mb-1">Henüz mesaj yok</p>
              <p className="text-sm text-white/30 leading-relaxed">İlk mesajı göndererek sohbeti başlatın!</p>
            </div>
          </div>
        ) : (
          <div className="py-3 md:py-4">
            {messages.map((message, index) => {
              const prevMessage = messages[index - 1];
              const isBotMsg = (c: string | null) => c?.startsWith('🤖 **KeroBOT:**') ?? false;
              const curIsBot = isBotMsg(message.content);
              const prevIsBot = prevMessage ? isBotMsg(prevMessage.content) : false;
              const showAvatar =
                !prevMessage ||
                prevMessage.sender_id !== message.sender_id ||
                curIsBot !== prevIsBot ||
                new Date(message.created_at).getTime() - new Date(prevMessage.created_at).getTime() > 5 * 60 * 1000;

              // Date separator
              const showDateSeparator = !prevMessage ||
                new Date(message.created_at).toDateString() !== new Date(prevMessage.created_at).toDateString();

              return (
                <div
                  key={message.id}
                  ref={(el) => {
                    if (el) messageRefsMap.current.set(message.id, el);
                    else messageRefsMap.current.delete(message.id);
                  }}
                >
                  {showDateSeparator && (
                    <div className="flex items-center gap-3 px-5 py-3 my-1">
                      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                      <span className="text-[10px] font-semibold text-white/25 uppercase tracking-wider px-2">
                        {formatDateSeparator(message.created_at)}
                      </span>
                      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
                    </div>
                  )}
                  <MessageBubble
                    message={message}
                    isOwn={message.sender_id === user?.id}
                    showAvatar={showAvatar}
                    onReply={() => setReplyTo(message)}
                    isMobile={isMobile}
                    isHighlighted={highlightedMessageId === message.id}
                  />
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Scroll to Bottom */}
      <AnimatePresence>
        {showScrollButton && (
          <motion.button
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={() => scrollToBottom()}
            className="absolute bottom-28 right-4 md:right-6 z-20 p-3 rounded-full bg-[#13131f]/90 backdrop-blur-sm border border-white/[0.08] shadow-xl hover:bg-[#1a1a28] transition-colors active:scale-95 min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <ChevronDown className="w-5 h-5 text-white/60" />
            {newMessageCount > 0 && (
              <div className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <span className="text-[9px] font-bold text-white">{newMessageCount > 99 ? '99+' : newMessageCount}</span>
              </div>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Typing Indicator */}
      <TypingIndicator />

      {/* Input separator */}
      <div className="h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />

      {/* Message Input */}
      <MessageInput onMessageSent={() => scrollToBottom()} isMobile={isMobile} />
    </div>
  );
}
