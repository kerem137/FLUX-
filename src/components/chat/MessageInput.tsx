'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore, useGroupsStore, useMessagesStore } from '@/store';
import { useTypingIndicator } from '@/hooks';
import { Send, Mic, X, Smile, Loader2, Plus, Bot, Image as ImageIcon, Video, Reply, FileText } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { cn } from '@/lib/utils';
import { getMentionSuggestions } from '@/lib/mentions';
import { Avatar } from '@/components/ui/Avatar';
import { mentionsKeroBot, extractKeroBotQuery, buildConversationContext, KEROBOT_CONFIG } from '@/lib/kerobot';
import { motion, AnimatePresence } from 'framer-motion';

interface MessageInputProps {
  onMessageSent: () => void;
  isMobile?: boolean;
}

const QUICK_EMOJIS = ['😀', '😂', '❤️', '👍', '🔥', '🎉'];

// Check if content is a bot message
const isBotMessage = (content: string | null) => {
  return content?.startsWith('🤖 **KeroBOT:**');
};

export function MessageInput({ onMessageSent, isMobile = false }: MessageInputProps) {
  const { user } = useAuthStore();
  const { activeGroup } = useGroupsStore();
  const { replyTo, setReplyTo, messages } = useMessagesStore();

  // Use optimized typing indicator hook
  const { sendTyping, stopTyping } = useTypingIndicator();

  const [message, setMessage] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [mediaPreview, setMediaPreview] = useState<{ url: string; type: 'image' | 'video' | 'file'; file: File } | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [mentionSuggestions, setMentionSuggestions] = useState<any[]>([]);
  const [mentionQuery, setMentionQuery] = useState('');

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingCancelledRef = useRef<boolean>(false);

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 120) + 'px';
    }
  }, [message]);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Don't close if clicking inside emoji picker or its toggle button
      if (target.closest('[data-emoji-picker]') || target.closest('[data-emoji-toggle]')) {
        return;
      }
      // Don't close if clicking inside attach menu or its toggle button
      if (target.closest('[data-attach-menu]') || target.closest('[data-attach-toggle]')) {
        return;
      }
      setShowEmojiPicker(false);
      setShowAttachMenu(false);
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Handle message change with mention support
  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setMessage(value);

    // Trigger typing indicator (debounced)
    if (value.trim()) {
      sendTyping();
    } else {
      stopTyping();
    }

    // Check for mention
    const lastAtIndex = value.lastIndexOf('@');
    if (lastAtIndex !== -1) {
      const afterAt = value.slice(lastAtIndex + 1);
      const spaceIndex = afterAt.indexOf(' ');
      const query = spaceIndex === -1 ? afterAt : '';

      if (query) {
        const memberSuggestions = activeGroup?.members
          ? getMentionSuggestions(query, activeGroup.members, user?.id || '')
          : [];

        const keroBotSuggestion = 'kerobot'.includes(query.toLowerCase()) ? [{
          user_id: 'kerobot',
          user: {
            id: 'kerobot',
            username: 'KeroBOT',
            display_name: 'KeroBOT',
            avatar_url: null,
            is_bot: true,
          },
        }] : [];

        setMentionSuggestions([...keroBotSuggestion, ...memberSuggestions]);
        setMentionQuery(query);
      } else {
        setMentionSuggestions([]);
      }
    } else {
      setMentionSuggestions([]);
    }
  };

  // Handle mention select
  const handleMentionSelect = (member: any) => {
    const lastAtIndex = message.lastIndexOf('@');
    const newMessage = message.slice(0, lastAtIndex) + `@${member.user?.username} `;
    setMessage(newMessage);
    setMentionSuggestions([]);
    inputRef.current?.focus();
  };

  // Send message
  const sendMessage = async () => {
    if ((!message.trim() && !mediaPreview) || !user || !activeGroup || isUploading) return;

    const supabase = createClient();
    let mediaUrl: string | null = null;
    let mediaType: 'text' | 'image' | 'video' | 'audio' | 'file' = 'text';

    if (mediaPreview) {
      setIsUploading(true);
      const fileExt = mediaPreview.file.name.split('.').pop();
      const fileName = `${uuidv4()}.${fileExt}`;
      const filePath = `${activeGroup.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('media')
        .upload(filePath, mediaPreview.file);

      if (uploadError) {
        alert('Dosya yüklenemedi');
        setIsUploading(false);
        return;
      }

      const { data: urlData } = supabase.storage.from('media').getPublicUrl(filePath);
      mediaUrl = urlData.publicUrl;
      mediaType = mediaPreview.type;
    }

    const { error } = await supabase.from('messages').insert({
      group_id: activeGroup.id,
      sender_id: user.id,
      content: message.trim() || null,
      type: mediaType,
      media_url: mediaUrl,
      reply_to: replyTo?.id || null,
    });

    if (error) {
      console.error('Error sending message:', error);
      alert('Mesaj gönderilemedi');
    } else {
      const sentMessage = message.trim();
      const wasReplyingToBot = replyTo && isBotMessage(replyTo.content);

      setMessage('');
      setMediaPreview(null);
      setReplyTo(null);
      onMessageSent();

      // Stop typing indicator via optimized hook
      stopTyping();

      if (sentMessage && (mentionsKeroBot(sentMessage) || wasReplyingToBot)) {
        handleKeroBotResponse(sentMessage, !!wasReplyingToBot);
      }
    }

    setIsUploading(false);
  };

  // Handle KeroBOT AI response
  const handleKeroBotResponse = async (userMessage: string, isReply: boolean = false) => {
    if (!user || !activeGroup) return;

    const supabase = createClient();
    const query = isReply ? userMessage : extractKeroBotQuery(userMessage);

    const recentMessages = messages.slice(-10).map(msg => ({
      content: isBotMessage(msg.content)
        ? msg.content?.replace(/^🤖 \*\*KeroBOT:\*\*\s*/, '') || ''
        : msg.content || '',
      isFromBot: !!isBotMessage(msg.content),
    }));

    const contextMessages = buildConversationContext(recentMessages, query || 'Merhaba');

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: contextMessages }),
      });

      if (!response.ok) throw new Error('AI yanıt veremedi');

      const data = await response.json();

      if (data.success && data.message) {
        await supabase.from('messages').insert({
          group_id: activeGroup.id,
          sender_id: user.id,
          content: `🤖 **KeroBOT:** ${data.message}`,
          type: 'text',
        });
      }
    } catch (error) {
      console.error('KeroBOT error:', error);
      await supabase.from('messages').insert({
        group_id: activeGroup.id,
        sender_id: user.id,
        content: `🤖 **KeroBOT:** Üzgünüm, şu an yanıt veremiyorum. Lütfen tekrar dene! 😔`,
        type: 'text',
      });
    }
  };

  // Handle file select
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video' | 'file') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 50 * 1024 * 1024) {
      alert('Dosya boyutu 50MB\'dan küçük olmalı');
      return;
    }

    const url = URL.createObjectURL(file);
    setMediaPreview({ url, type, file });
    setShowAttachMenu(false);
  };

  // Voice recording functions
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        // Only send if not cancelled
        if (!recordingCancelledRef.current) {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          await sendVoiceMessage(audioBlob);
        }
        recordingCancelledRef.current = false;
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      recordingCancelledRef.current = false;

      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      alert('Mikrofon erişimi reddedildi');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    }
  };

  const cancelRecording = () => {
    recordingCancelledRef.current = true;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
    setRecordingTime(0);
    if (recordingIntervalRef.current) {
      clearInterval(recordingIntervalRef.current);
    }
  };

  const sendVoiceMessage = async (audioBlob: Blob) => {
    if (!user || !activeGroup) return;

    setIsUploading(true);
    const supabase = createClient();
    const fileName = `${uuidv4()}.webm`;
    const filePath = `${activeGroup.id}/${fileName}`;

    const { error: uploadError } = await supabase.storage.from('media').upload(filePath, audioBlob);

    if (uploadError) {
      alert('Ses dosyası yüklenemedi');
      setIsUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from('media').getPublicUrl(filePath);

    await supabase.from('messages').insert({
      group_id: activeGroup.id,
      sender_id: user.id,
      type: 'audio',
      media_url: urlData.publicUrl,
    });

    setIsUploading(false);
    onMessageSent();
  };

  const formatRecordingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!activeGroup) return null;

  return (
    <div className="bg-[#0a0a12]/95 backdrop-blur-xl pb-safe">
      {/* Mention Suggestions */}
      <AnimatePresence>
        {mentionSuggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="mx-3 md:mx-4 mb-2 bg-[#13131f] border border-white/[0.08] rounded-2xl overflow-hidden shadow-2xl"
          >
            {mentionSuggestions.slice(0, 5).map((member, index) => (
              <button
                key={member.user?.id ?? member.user_id ?? index}
                onClick={() => handleMentionSelect(member)}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/[0.04] transition-colors"
              >
                {member.user?.is_bot ? (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-md shadow-violet-500/15">
                    <Bot className="w-3.5 h-3.5 text-white" />
                  </div>
                ) : (
                  <Avatar name={member.user?.display_name || member.user?.username || ''} src={member.user?.avatar_url} size="sm" />
                )}
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-white">{member.user?.display_name || member.user?.username}</p>
                    {member.user?.is_bot && (
                      <span className="px-1.5 py-[1px] text-[9px] font-bold bg-violet-500/15 text-violet-400 rounded-md uppercase tracking-wider">AI</span>
                    )}
                  </div>
                  <p className="text-xs text-white/30">@{member.user?.username}</p>
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reply Preview */}
      <AnimatePresence>
        {replyTo && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mx-3 md:mx-4 mb-2">
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-indigo-500/8 border border-indigo-500/15 rounded-2xl">
              <div className="w-[3px] h-8 bg-indigo-500 rounded-full flex-shrink-0" />
              <Reply className="w-4 h-4 text-indigo-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-semibold text-indigo-400">{replyTo.sender?.display_name || replyTo.sender?.username}'a yanıt</p>
                <p className="text-[11px] text-white/40 line-clamp-1">{replyTo.content || 'Medya'}</p>
              </div>
              <button onClick={() => setReplyTo(null)} className="p-1 rounded-lg hover:bg-white/10 text-white/30 hover:text-white/60 transition-colors">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Media Preview */}
      <AnimatePresence>
        {mediaPreview && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="mx-3 md:mx-4 mb-2">
            <div className="relative inline-block">
              {mediaPreview.type === 'image' ? (
                <img src={mediaPreview.url} alt="Preview" className="max-h-36 rounded-2xl border border-white/[0.08] shadow-lg" />
              ) : mediaPreview.type === 'video' ? (
                <video src={mediaPreview.url} className="max-h-36 rounded-2xl border border-white/[0.08] shadow-lg" controls />
              ) : (
                <div className="flex items-center gap-3 px-4 py-3 bg-[#13131f] border border-white/[0.08] rounded-2xl">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center"><FileText className="w-5 h-5 text-blue-400" /></div>
                  <div className="min-w-0">
                    <p className="text-sm text-white font-medium truncate max-w-[180px]">{mediaPreview.file.name}</p>
                    <p className="text-[11px] text-white/30">{(mediaPreview.file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
              )}
              <button onClick={() => setMediaPreview(null)} className="absolute -top-1.5 -right-1.5 p-1 bg-red-500 rounded-full text-white shadow-lg hover:bg-red-600 transition-colors">
                <X className="w-3 h-3" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Input */}
      <div className="px-3 md:px-4 pb-3 md:pb-4 pt-1.5" style={{ paddingBottom: `max(12px, env(safe-area-inset-bottom, 12px))` }}>
        {isRecording ? (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2.5 bg-[#13131f] border border-red-500/20 rounded-2xl p-2 md:p-2.5">
            <button onClick={cancelRecording} className="p-2.5 rounded-xl bg-red-500/15 text-red-400 hover:bg-red-500/25 transition-colors active:scale-95">
              <X className="w-5 h-5" />
            </button>
            <div className="flex-1 flex items-center gap-3 px-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-white font-medium text-sm tabular-nums">{formatRecordingTime(recordingTime)}</span>
              <div className="flex-1 h-1 bg-white/[0.06] rounded-full overflow-hidden">
                <motion.div className="h-full bg-gradient-to-r from-red-500 to-orange-500 rounded-full" initial={{ width: 0 }} animate={{ width: `${Math.min((recordingTime / 120) * 100, 100)}%` }} />
              </div>
            </div>
            <button onClick={stopRecording} className="p-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 text-white hover:opacity-90 transition-opacity shadow-lg shadow-indigo-500/20 active:scale-95">
              <Send className="w-5 h-5" />
            </button>
          </motion.div>
        ) : (
          <div className="flex items-end gap-2">
            {/* Hidden inputs */}
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={e => handleFileSelect(e, 'image')} />
            <input ref={videoInputRef} type="file" accept="video/*" className="hidden" onChange={e => handleFileSelect(e, 'video')} />
            <input ref={docInputRef} type="file" accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx,.zip,.rar" className="hidden" onChange={e => handleFileSelect(e, 'file')} />

            {/* Attach */}
            <div className="relative flex-shrink-0">
              <button
                data-attach-toggle
                onClick={e => { e.stopPropagation(); setShowAttachMenu(!showAttachMenu); }}
                className={cn(
                  'p-3 rounded-xl transition-all active:scale-95 flex-shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center',
                  showAttachMenu ? 'bg-indigo-500 text-white rotate-45 shadow-lg shadow-indigo-500/25' : 'bg-white/[0.04] text-white/40 hover:text-white/70 hover:bg-white/[0.08]'
                )}
              >
                <Plus className="w-5 h-5 transition-transform" />
              </button>
              <AnimatePresence>
                {showAttachMenu && (
                  <motion.div
                    data-attach-menu
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    className="absolute bottom-full left-0 mb-2 p-1.5 bg-[#13131f] border border-white/[0.08] rounded-2xl shadow-2xl min-w-[130px] z-50"
                  >
                    <AttachItem icon={<ImageIcon className="w-4 h-4 text-emerald-400" />} label="Resim" onClick={e => { e.stopPropagation(); fileInputRef.current?.click(); setShowAttachMenu(false); }} color="emerald" />
                    <AttachItem icon={<Video className="w-4 h-4 text-purple-400" />} label="Video" onClick={e => { e.stopPropagation(); videoInputRef.current?.click(); setShowAttachMenu(false); }} color="purple" />
                    <AttachItem icon={<FileText className="w-4 h-4 text-blue-400" />} label="Dosya" onClick={e => { e.stopPropagation(); docInputRef.current?.click(); setShowAttachMenu(false); }} color="blue" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Text Input */}
            <div className="flex-1 relative bg-[#13131f] border border-white/[0.06] rounded-2xl focus-within:border-indigo-500/30 focus-within:shadow-[0_0_0_1px_rgba(99,102,241,0.15)] transition-all">
              <textarea
                ref={inputRef}
                value={message}
                onChange={handleMessageChange}
                onKeyDown={handleKeyDown}
                placeholder="Mesaj yaz..."
                rows={1}
                className="w-full bg-transparent px-4 py-2.5 pr-11 text-white placeholder:text-white/25 resize-none focus:outline-none text-[14px] leading-relaxed min-h-[44px]"
                style={{ maxHeight: '120px' }}
              />
              <div className="absolute right-1.5 bottom-1" onClick={e => e.stopPropagation()}>
                <button
                  data-emoji-toggle
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className={cn('p-2.5 rounded-lg transition-colors', showEmojiPicker ? 'text-yellow-400' : 'text-white/30 hover:text-white/60')}
                >
                  <Smile className="w-5 h-5" />
                </button>
                <AnimatePresence>
                  {showEmojiPicker && (
                    <motion.div
                      data-emoji-picker
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      className="absolute bottom-full right-0 mb-2 p-1.5 bg-[#13131f] border border-white/[0.08] rounded-xl shadow-2xl"
                    >
                      <div className="flex gap-0.5">
                        {QUICK_EMOJIS.map(emoji => (
                          <button key={emoji} onClick={() => { setMessage(prev => prev + emoji); setShowEmojiPicker(false); inputRef.current?.focus(); }} className="text-xl hover:scale-110 transition-transform p-1.5 rounded-lg hover:bg-white/[0.06]">
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Send / Mic */}
            <div className="flex-shrink-0">
              {!message.trim() && !mediaPreview ? (
                <button onClick={startRecording} className="p-3 rounded-xl bg-white/[0.04] text-white/40 hover:text-white/70 hover:bg-white/[0.08] transition-colors active:scale-95 min-w-[44px] min-h-[44px] flex items-center justify-center">
                  <Mic className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={sendMessage}
                  disabled={isUploading}
                  className="p-3 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 text-white hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/20 active:scale-95 min-w-[44px] min-h-[44px] flex items-center justify-center"
                >
                  {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AttachItem({ icon, label, onClick, color }: { icon: React.ReactNode; label: string; onClick: (e: React.MouseEvent) => void; color: string }) {
  return (
    <button onClick={onClick} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-white/[0.05] transition-colors">
      <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center', `bg-${color}-500/15`)}>{icon}</div>
      <span className="text-sm text-white/80">{label}</span>
    </button>
  );
}
