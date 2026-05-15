'use client';

import { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useGroupsStore, useMessagesStore } from '@/store';
import { Message } from '@/types';
import { Search, X, MessageCircle, Image, Video, Mic, Calendar, ArrowRight } from 'lucide-react';
import { formatRelativeTime, cn } from '@/lib/utils';
import { Avatar, LoadingSpinner } from '@/components/ui';

interface SearchResult {
  message: Message;
  groupName: string;
  groupId: string;
}

interface MessageSearchProps {
  onClose?: () => void;
}

export function MessageSearch({ onClose }: MessageSearchProps) {
  const { groups, activeGroup, setActiveGroup } = useGroupsStore();
  const { setScrollToMessageId, setHighlightedMessageId } = useMessagesStore();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchScope, setSearchScope] = useState<'current' | 'all'>('current');
  const [selectedIndex, setSelectedIndex] = useState(0);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Perform search
  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim() || searchQuery.length < 2) {
      setResults([]);
      return;
    }

    setIsSearching(true);
    const supabase = createClient();

    try {
      // Determine which groups to search
      const groupIds = searchScope === 'current' && activeGroup 
        ? [activeGroup.id] 
        : groups.map(g => g.id);

      if (groupIds.length === 0) {
        setResults([]);
        setIsSearching(false);
        return;
      }

      const { data, error } = await supabase
        .from('messages')
        .select(`*, sender:users(id, username, display_name, avatar_url)`)
        .in('group_id', groupIds)
        .ilike('content', `%${searchQuery}%`)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })
        .limit(30);

      if (error) throw error;

      const searchResults: SearchResult[] = (data || []).map((message: Message & { group_id: string }) => {
        const group = groups.find(g => g.id === message.group_id);
        return {
          message,
          groupName: group?.name || 'Bilinmeyen Grup',
          groupId: message.group_id,
        };
      });

      setResults(searchResults);
      setSelectedIndex(0);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [activeGroup, groups, searchScope]);

  // Debounced search
  const handleSearch = useCallback((value: string) => {
    setQuery(value);
    
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (value.length < 2) {
      setResults([]);
      return;
    }

    searchTimeoutRef.current = setTimeout(() => {
      performSearch(value);
    }, 200);
  }, [performSearch]);

  // Handle result click - scroll to message
  const handleResultClick = useCallback((result: SearchResult) => {
    // Switch to the group if different
    const group = groups.find(g => g.id === result.groupId);
    if (group && group.id !== activeGroup?.id) {
      setActiveGroup(group);
    }

    // Set the message to scroll to and highlight
    setScrollToMessageId(result.message.id);
    setHighlightedMessageId(result.message.id);

    // Clear highlight after animation
    setTimeout(() => {
      setHighlightedMessageId(null);
    }, 2500);

    onClose?.();
  }, [groups, activeGroup, setActiveGroup, setScrollToMessageId, setHighlightedMessageId, onClose]);

  // Keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (results[selectedIndex]) {
          handleResultClick(results[selectedIndex]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        onClose?.();
        break;
    }
  }, [results, selectedIndex, handleResultClick, onClose]);

  // Scroll selected item into view
  useEffect(() => {
    if (resultsRef.current && results.length > 0) {
      const selectedElement = resultsRef.current.querySelector(`[data-index="${selectedIndex}"]`);
      selectedElement?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [selectedIndex, results.length]);

  // Get message type icon
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'image': return <Image className="w-3.5 h-3.5" />;
      case 'video': return <Video className="w-3.5 h-3.5" />;
      case 'audio': return <Mic className="w-3.5 h-3.5" />;
      default: return null;
    }
  };

  // Highlight matching text
  const highlightText = useCallback((text: string, searchTerm: string) => {
    if (!searchTerm.trim() || !text) return text;
    
    try {
      const escapedTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const parts = text.split(new RegExp(`(${escapedTerm})`, 'gi'));
      
      return parts.map((part, i) =>
        part.toLowerCase() === searchTerm.toLowerCase()
          ? <mark key={i} className="bg-indigo-500/40 text-white rounded px-0.5 -mx-0.5">{part}</mark>
          : part
      );
    } catch {
      return text;
    }
  }, []);

  // Format date for grouping
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Bugün';
    if (date.toDateString() === yesterday.toDateString()) return 'Dün';
    return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
  };

  // Group results by date
  const groupedResults = useMemo(() => {
    const grouped: { date: string; results: SearchResult[] }[] = [];
    let currentDate = '';

    results.forEach(result => {
      const date = formatDate(result.message.created_at);
      if (date !== currentDate) {
        currentDate = date;
        grouped.push({ date, results: [] });
      }
      grouped[grouped.length - 1].results.push(result);
    });

    return grouped;
  }, [results]);

  return (
    <div 
      className="absolute inset-0 z-50 bg-[#0a0a0f]/95 backdrop-blur-xl flex flex-col"
      onKeyDown={handleKeyDown}
    >
      {/* Header */}
      <div className="flex-shrink-0 p-4 border-b border-white/10">
        {/* Top Bar with Close Button */}
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={onClose}
            className="p-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors flex-shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
          <h2 className="text-lg font-semibold text-white">Mesaj Ara</h2>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Mesajlarda ara..."
            autoComplete="off"
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-12 py-3.5 text-white placeholder:text-white/30 focus:outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all text-base"
          />
          {query && (
            <button
              onClick={() => { setQuery(''); setResults([]); inputRef.current?.focus(); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Scope Toggle */}
        <div className="flex gap-2 mt-3">
          <button
            onClick={() => { setSearchScope('current'); setResults([]); if (query.length >= 2) performSearch(query); }}
            className={cn(
              'flex-1 py-2.5 rounded-xl text-sm font-medium transition-all',
              searchScope === 'current'
                ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
                : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white/80'
            )}
          >
            Bu Grupta
          </button>
          <button
            onClick={() => { setSearchScope('all'); setResults([]); if (query.length >= 2) performSearch(query); }}
            className={cn(
              'flex-1 py-2.5 rounded-xl text-sm font-medium transition-all',
              searchScope === 'all'
                ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
                : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white/80'
            )}
          >
            Tüm Gruplar
          </button>
        </div>
      </div>

      {/* Results */}
      <div ref={resultsRef} className="flex-1 overflow-y-auto">
        {isSearching ? (
          <div className="flex flex-col items-center justify-center py-16">
            <LoadingSpinner size="lg" text="Aranıyor..." />
          </div>
        ) : query.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-4">
              <Search className="w-8 h-8 text-indigo-400" />
            </div>
            <p className="text-white/80 font-medium mb-1">Mesaj Ara</p>
            <p className="text-sm text-white/40 text-center">
              Mesajlarda arama yapmak için yukarıya yazın
            </p>
          </div>
        ) : query.length < 2 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6">
            <p className="text-sm text-white/50">En az 2 karakter yazın</p>
          </div>
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6">
            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
              <MessageCircle className="w-8 h-8 text-white/30" />
            </div>
            <p className="text-white/80 font-medium mb-1">Sonuç bulunamadı</p>
            <p className="text-sm text-white/40 text-center">
              &ldquo;{query}&rdquo; ile eşleşen mesaj yok
            </p>
          </div>
        ) : (
          <div className="pb-4">
            {groupedResults.map((group) => (
              <div key={group.date}>
                {/* Date Header */}
                <div className="sticky top-0 z-10 px-4 py-2 bg-[#0a0a0f]/90 backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-xs text-white/40">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{group.date}</span>
                    <div className="flex-1 h-px bg-white/10" />
                  </div>
                </div>

                {/* Results */}
                {group.results.map((result) => {
                  const globalIndex = results.indexOf(result);
                  const isSelected = globalIndex === selectedIndex;

                  return (
                    <button
                      key={result.message.id}
                      data-index={globalIndex}
                      onClick={() => handleResultClick(result)}
                      className={cn(
                        'w-full px-4 py-3 flex items-start gap-3 text-left transition-all',
                        isSelected 
                          ? 'bg-indigo-500/20 border-l-2 border-indigo-500' 
                          : 'hover:bg-white/5 border-l-2 border-transparent'
                      )}
                    >
                      <Avatar
                        name={result.message.sender?.display_name || result.message.sender?.username || 'U'}
                        src={result.message.sender?.avatar_url}
                        size="sm"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm text-white truncate">
                            {result.message.sender?.display_name || result.message.sender?.username}
                          </span>
                          {searchScope === 'all' && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-white/50 truncate max-w-[100px]">
                              {result.groupName}
                            </span>
                          )}
                          <span className="text-[10px] text-white/30 ml-auto flex-shrink-0">
                            {formatRelativeTime(result.message.created_at)}
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          {result.message.type !== 'text' && (
                            <span className="text-white/40 flex-shrink-0 mt-0.5">
                              {getTypeIcon(result.message.type)}
                            </span>
                          )}
                          <p className="text-sm text-white/60 line-clamp-2 leading-relaxed">
                            {result.message.type === 'text'
                              ? highlightText(result.message.content || '', query)
                              : result.message.type === 'image' ? 'Resim'
                              : result.message.type === 'video' ? 'Video'
                              : result.message.type === 'audio' ? 'Ses kaydı'
                              : result.message.content
                            }
                          </p>
                        </div>
                      </div>
                      <ArrowRight className={cn(
                        'w-4 h-4 text-white/20 flex-shrink-0 mt-1 transition-all',
                        isSelected && 'text-indigo-400 translate-x-1'
                      )} />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {results.length > 0 && (
        <div className="flex-shrink-0 px-4 py-3 border-t border-white/10 flex items-center justify-between">
          <p className="text-sm text-white/40">
            <span className="text-white/60 font-medium">{results.length}</span> sonuç bulundu
          </p>
          <div className="flex items-center gap-2 text-xs text-white/30">
            <kbd className="px-1.5 py-0.5 rounded bg-white/10">↑↓</kbd>
            <span>gezin</span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/10">Enter</kbd>
            <span>git</span>
            <kbd className="px-1.5 py-0.5 rounded bg-white/10">Esc</kbd>
            <span>kapat</span>
          </div>
        </div>
      )}

    </div>
  );
}
