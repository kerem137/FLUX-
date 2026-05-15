'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore, useGroupsStore, useMessagesStore } from '@/store';
import { Avatar } from '@/components/ui';
import { Message } from '@/types';
import { formatTime, cn } from '@/lib/utils';
import {
  Reply,
  Pencil,
  Trash2,
  Smile,
  Check,
  CheckCheck,
  Play,
  Pause,
  X,
  Copy,
  Bot,
  FileText,
  Download,
  CornerDownRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  showAvatar: boolean;
  onReply: () => void;
  isMobile?: boolean;
  isHighlighted?: boolean;
}

const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🔥'];

const isBotMessage = (content: string | null) => {
  return content?.startsWith('🤖 **KeroBOT:**') || content?.startsWith('🤖 **KeroBOT:**');
};

const getBotMessageContent = (content: string) => {
  return content.replace(/^🤖 \*\*KeroBOT:\*\*\s*/, '');
};

export function MessageBubble({ message, isOwn: originalIsOwn, showAvatar, onReply, isMobile = false, isHighlighted = false }: MessageBubbleProps) {
  const { user } = useAuthStore();
  const { activeGroup } = useGroupsStore();
  const { setEditingMessage } = useMessagesStore();

  const isBot = isBotMessage(message.content);
  const isOwn = isBot ? false : originalIsOwn;

  const [showActions, setShowActions] = useState(false);
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content || '');
  const [showImageModal, setShowImageModal] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const updateProgress = () => {
      setAudioProgress((audio.currentTime / audio.duration) * 100);
      setAudioDuration(audio.duration);
    };
    const onEnded = () => { setIsPlaying(false); setAudioProgress(0); };
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('loadedmetadata', () => setAudioDuration(audio.duration));
    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  const handleTouchStart = useCallback(() => {
    if (!isMobile) return;
    longPressTimer.current = setTimeout(() => setShowActions(true), 400);
  }, [isMobile]);

  const handleTouchEnd = useCallback(() => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current);
  }, []);

  if (message.is_deleted) {
    return (
      <div className={cn('flex px-3 md:px-5 py-0.5', isOwn ? 'justify-end' : 'justify-start')}>
        <div className="px-4 py-2 rounded-2xl bg-white/[0.03] text-white/30 text-[13px] italic flex items-center gap-2 border border-white/[0.04]">
          <Trash2 className="w-3 h-3" />
          <span>Bu mesaj silindi</span>
        </div>
      </div>
    );
  }

  const handleReaction = async (emoji: string) => {
    if (!user) return;
    const supabase = createClient();
    const existing = message.reactions?.find(r => r.user_id === user.id && r.emoji === emoji);
    if (existing) {
      await supabase.from('message_reactions').delete().eq('id', existing.id);
    } else {
      await supabase.from('message_reactions').insert({ message_id: message.id, user_id: user.id, emoji });
    }
    setShowReactionPicker(false);
    setShowActions(false);
  };

  const handleDelete = async () => {
    if (!user || message.sender_id !== user.id) return;
    const supabase = createClient();
    await supabase.from('messages').update({ is_deleted: true }).eq('id', message.id);
    setShowActions(false);
  };

  const handleEdit = async () => {
    if (!editContent.trim() || !user) return;
    const supabase = createClient();
    await supabase.from('messages').update({ content: editContent.trim(), is_edited: true }).eq('id', message.id);
    setIsEditing(false);
    setShowActions(false);
  };

  const handleCopy = async () => {
    if (message.content) await navigator.clipboard.writeText(message.content);
    setShowActions(false);
  };

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (isPlaying) audioRef.current.pause();
    else audioRef.current.play();
    setIsPlaying(!isPlaying);
  };

  const formatDuration = (sec: number) => {
    if (!sec || isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const groupedReactions = message.reactions?.reduce((acc, r) => {
    if (!acc[r.emoji]) acc[r.emoji] = [];
    acc[r.emoji].push(r);
    return acc;
  }, {} as Record<string, typeof message.reactions>) || {};

  return (
    <>
      <div
        className={cn(
          'group flex items-end gap-2 px-3 md:px-5 py-[3px] relative transition-colors duration-300',
          isOwn ? 'flex-row-reverse' : 'flex-row',
          isHighlighted && 'bg-indigo-500/10 rounded-2xl'
        )}
        onMouseEnter={() => !isMobile && setShowActions(true)}
        onMouseLeave={() => { if (!isMobile) { setShowActions(false); setShowReactionPicker(false); } }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Avatar */}
        {!isOwn ? (
          <div className="w-7 md:w-8 flex-shrink-0 mb-0.5">
            {(showAvatar || isBot) ? (
              isBot ? (
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
                  <Bot className="w-3.5 h-3.5 md:w-4 md:h-4 text-white" />
                </div>
              ) : (
                <Avatar name={message.sender?.display_name || message.sender?.username || 'U'} src={message.sender?.avatar_url} size="sm" />
              )
            ) : <div className="w-7 md:w-8" />}
          </div>
        ) : null}

        <div className={cn('max-w-[80%] sm:max-w-[70%] md:max-w-[55%] flex flex-col', isOwn ? 'items-end' : 'items-start')}>
          {/* Sender name */}
          {!isOwn && (showAvatar || isBot) && (
            <div className="flex items-center gap-1.5 mb-0.5 ml-1">
              <span className={cn('text-[11px] md:text-xs font-semibold', isBot ? 'text-violet-400' : 'text-white/50')}>
                {isBot ? 'KeroBOT' : (message.sender?.display_name || message.sender?.username)}
              </span>
              {isBot && (
                <span className="px-1 py-[1px] text-[8px] font-bold bg-violet-500/20 text-violet-400 rounded-[4px] uppercase tracking-wider">AI</span>
              )}
            </div>
          )}

          {/* Reply preview */}
          {message.reply_message && (
            <div className={cn(
              'mb-1 mx-0.5 px-3 py-1.5 rounded-xl text-[11px] md:text-xs border-l-[3px] max-w-full overflow-hidden backdrop-blur-sm',
              isOwn
                ? 'bg-white/10 border-white/30 text-white/60'
                : 'bg-white/[0.04] border-violet-400/60 text-white/50'
            )}>
              <p className="font-semibold text-white/70 truncate text-[11px] flex items-center gap-1">
                <CornerDownRight className="w-3 h-3 flex-shrink-0" />
                {message.reply_message.sender?.display_name || message.reply_message.sender?.username}
              </p>
              <p className="line-clamp-1 break-words leading-relaxed mt-0.5">{message.reply_message.content || 'Medya'}</p>
            </div>
          )}

          {/* Bubble */}
          <div className="relative group/bubble">
            {/* Quick Actions */}
            <AnimatePresence>
              {showActions && !isEditing && !isMobile && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.15 }}
                  className={cn(
                    'absolute top-1/2 -translate-y-1/2 flex items-center gap-0.5 z-10',
                    isOwn ? 'right-full mr-1.5' : 'left-full ml-1.5'
                  )}
                >
                  <ActionBtn icon={<Smile className="w-3.5 h-3.5" />} onClick={() => setShowReactionPicker(!showReactionPicker)} />
                  <ActionBtn icon={<Reply className="w-3.5 h-3.5" />} onClick={onReply} />
                  {isOwn && message.type === 'text' && <ActionBtn icon={<Pencil className="w-3.5 h-3.5" />} onClick={() => setIsEditing(true)} />}
                  {isOwn && <ActionBtn icon={<Trash2 className="w-3.5 h-3.5" />} onClick={handleDelete} className="hover:!bg-red-500/20 hover:!text-red-400" />}
                  {message.type === 'text' && <ActionBtn icon={<Copy className="w-3.5 h-3.5" />} onClick={handleCopy} />}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Reaction Picker */}
            <AnimatePresence>
              {showReactionPicker && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.9 }}
                  className={cn(
                    'absolute bottom-full mb-2 flex items-center gap-0.5 p-1.5 rounded-2xl bg-[#1a1a2e]/95 backdrop-blur-xl border border-white/10 shadow-2xl z-20',
                    isOwn ? 'right-0' : 'left-0'
                  )}
                >
                  {QUICK_REACTIONS.map(emoji => (
                    <button key={emoji} onClick={() => handleReaction(emoji)} className="text-lg hover:scale-125 active:scale-95 transition-transform p-1.5 rounded-xl hover:bg-white/10">
                      {emoji}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Message Content */}
            <div
              className={cn(
                'relative overflow-hidden transition-shadow duration-200',
                isBot
                  ? 'rounded-2xl rounded-bl-md bg-gradient-to-br from-violet-500/15 to-indigo-500/10 border border-violet-500/20 text-white shadow-lg shadow-violet-500/5'
                  : isOwn
                    ? 'rounded-2xl rounded-br-md bg-gradient-to-br from-indigo-500 via-indigo-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                    : 'rounded-2xl rounded-bl-md bg-[#16162a] text-white/90 border border-white/[0.06]',
                !isBot && !isOwn && 'hover:border-white/10',
                isOwn && 'hover:shadow-xl hover:shadow-indigo-500/25',
              )}
            >
              {/* Subtle glossy overlay for own messages */}
              {isOwn && (
                <div className="absolute inset-0 bg-gradient-to-b from-white/[0.08] to-transparent pointer-events-none" />
              )}
              {/* Text */}
              {message.type === 'text' && (
                <div className="px-3.5 py-2 md:px-4 md:py-2.5">
                  {isEditing ? (
                    <div className="flex flex-col gap-2 min-w-[200px]">
                      <textarea
                        value={editContent}
                        onChange={e => setEditContent(e.target.value)}
                        className="bg-black/20 border border-white/20 rounded-xl px-3 py-2 text-sm resize-none focus:outline-none focus:border-white/40 transition-colors"
                        rows={2}
                        autoFocus
                      />
                      <div className="flex gap-2 justify-end">
                        <button onClick={() => setIsEditing(false)} className="px-3 py-1 text-xs text-white/50 hover:text-white rounded-lg hover:bg-white/5 transition-colors">İptal</button>
                        <button onClick={handleEdit} className="px-3 py-1 text-xs bg-white/15 rounded-lg hover:bg-white/25 font-medium transition-colors">Kaydet</button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-[13px] md:text-sm whitespace-pre-wrap break-words leading-relaxed">
                      {isBot && message.content ? getBotMessageContent(message.content) : message.content}
                    </p>
                  )}
                </div>
              )}

              {/* Image */}
              {message.type === 'image' && message.media_url && (
                <div className="cursor-pointer" onClick={() => setShowImageModal(true)}>
                  <img src={message.media_url} alt="Image" className="w-[220px] md:w-[280px] max-h-[300px] object-cover" loading="lazy" />
                  {message.content && (<div className="px-3.5 py-2"><p className="text-[13px] md:text-sm whitespace-pre-wrap break-words">{message.content}</p></div>)}
                </div>
              )}

              {/* Video */}
              {message.type === 'video' && message.media_url && (
                <div className="relative cursor-pointer" onClick={() => setShowVideoModal(true)}>
                  <video src={message.media_url} className="w-[220px] md:w-[280px] max-h-[300px] object-cover" muted preload="metadata" />
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20">
                      <Play className="w-5 h-5 text-white ml-0.5" />
                    </div>
                  </div>
                </div>
              )}

              {/* Audio */}
              {message.type === 'audio' && message.media_url && (
                <div className="flex items-center gap-3 px-3.5 py-2.5 min-w-[220px] md:min-w-[260px]">
                  <button onClick={toggleAudio} className={cn('w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-colors', isOwn ? 'bg-white/20 hover:bg-white/30' : 'bg-violet-500/20 hover:bg-violet-500/30')}>
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>
                  <div className="flex-1 space-y-1">
                    <div className="h-[3px] bg-white/15 rounded-full overflow-hidden">
                      <div className={cn('h-full rounded-full transition-all', isOwn ? 'bg-white/80' : 'bg-violet-400')} style={{ width: `${audioProgress}%` }} />
                    </div>
                    <span className="text-[10px] text-white/40">{formatDuration(audioDuration)}</span>
                  </div>
                  <audio ref={audioRef} src={message.media_url} preload="metadata" />
                </div>
              )}

              {/* File */}
              {message.type === 'file' && message.media_url && (
                <a href={message.media_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-3.5 py-3 hover:bg-white/5 transition-colors group/file">
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0', isOwn ? 'bg-white/15' : 'bg-blue-500/15')}>
                    <FileText className={cn('w-5 h-5', isOwn ? 'text-white/80' : 'text-blue-400')} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium truncate">Dosya</p>
                    <p className="text-[11px] text-white/40">İndirmek için tıkla</p>
                  </div>
                  <Download className="w-4 h-4 text-white/30 group-hover/file:text-white/60 transition-colors" />
                </a>
              )}

              {/* Time & Status */}
              <div className={cn('flex items-center gap-1 px-3.5 pb-1.5 -mt-0.5', isOwn ? 'justify-end' : 'justify-start',
                (message.type === 'image' || message.type === 'video') && !message.content && 'absolute bottom-1 right-2 bg-black/40 backdrop-blur-sm rounded-full px-2 py-0.5',
              )}>
                {message.is_edited && <span className="text-[10px] text-white/30 italic">düzenlendi</span>}
                <span className={cn('text-[10px]', isOwn ? 'text-white/40' : 'text-white/30')}>{formatTime(message.created_at)}</span>
                {isOwn && <CheckCheck className="w-3 h-3 text-white/40" />}
              </div>
            </div>

            {/* Reactions */}
            {Object.keys(groupedReactions).length > 0 && (
              <div className={cn('flex flex-wrap gap-1 mt-1', isOwn ? 'justify-end' : 'justify-start')}>
                {Object.entries(groupedReactions).map(([emoji, reactions]) => (
                  <button
                    key={emoji}
                    onClick={() => handleReaction(emoji)}
                    className={cn(
                      'flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition-all',
                      reactions!.some(r => r.user_id === user?.id)
                        ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-300 shadow-sm shadow-indigo-500/10'
                        : 'bg-white/[0.04] border-white/[0.08] text-white/50 hover:bg-white/[0.08]'
                    )}
                  >
                    <span className="text-sm">{emoji}</span>
                    <span className="text-[11px] font-medium">{reactions!.length}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Actions Sheet */}
      <AnimatePresence>
        {isMobile && showActions && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end justify-center" onClick={() => setShowActions(false)}>
            <motion.div initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} className="w-full max-w-md bg-[#14142a] rounded-t-3xl p-4 pb-safe space-y-3 border-t border-white/10" onClick={e => e.stopPropagation()}>
              <div className="flex justify-center gap-3 py-2">
                {QUICK_REACTIONS.map(emoji => (
                  <button key={emoji} onClick={() => handleReaction(emoji)} className="text-2xl hover:scale-110 active:scale-95 transition-transform p-2">{emoji}</button>
                ))}
              </div>
              <div className="h-px bg-white/10" />
              <div className="space-y-0.5">
                <MobileAction icon={<Reply className="w-5 h-5" />} label="Yanıtla" onClick={() => { onReply(); setShowActions(false); }} />
                {message.type === 'text' && <MobileAction icon={<Copy className="w-5 h-5" />} label="Kopyala" onClick={handleCopy} />}
                {isOwn && message.type === 'text' && <MobileAction icon={<Pencil className="w-5 h-5" />} label="Düzenle" onClick={() => { setIsEditing(true); setShowActions(false); }} />}
                {isOwn && <MobileAction icon={<Trash2 className="w-5 h-5" />} label="Sil" onClick={handleDelete} danger />}
              </div>
              <button onClick={() => setShowActions(false)} className="w-full py-3 rounded-2xl bg-white/5 text-white/60 text-sm font-medium hover:bg-white/10 transition-colors">İptal</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Image Modal */}
      {showImageModal && message.media_url && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4" onClick={() => setShowImageModal(false)}>
          <button onClick={() => setShowImageModal(false)} className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 z-10 backdrop-blur-sm"><X className="w-5 h-5" /></button>
          <img src={message.media_url} alt="Full size" className="max-w-full max-h-full object-contain rounded-lg" onClick={e => e.stopPropagation()} />
        </div>
      )}

      {/* Video Modal */}
      {showVideoModal && message.media_url && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4" onClick={() => setShowVideoModal(false)}>
          <button onClick={() => setShowVideoModal(false)} className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 z-10 backdrop-blur-sm"><X className="w-5 h-5" /></button>
          <video src={message.media_url} controls autoPlay className="max-w-full max-h-full rounded-lg" onClick={e => e.stopPropagation()} />
        </div>
      )}
    </>
  );
}

function ActionBtn({ icon, onClick, className }: { icon: React.ReactNode; onClick: () => void; className?: string }) {
  return (
    <button onClick={onClick} className={cn('p-1.5 rounded-lg bg-[#1a1a2e]/90 backdrop-blur-sm text-white/40 hover:text-white/80 hover:bg-[#22223a] transition-all border border-white/[0.06]', className)}>
      {icon}
    </button>
  );
}

function MobileAction({ icon, label, onClick, danger }: { icon: React.ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick} className={cn('w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors', danger ? 'text-red-400 hover:bg-red-500/10' : 'text-white/80 hover:bg-white/5')}>
      {icon}
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}
