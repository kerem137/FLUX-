// Mention utilities for @user mentions

/**
 * Parse mentions from message content
 * Returns array of mentioned user IDs
 */
export function parseMentions(content: string, members: { user_id: string; user?: { username: string; display_name: string | null } }[]): string[] {
    const mentionRegex = /@(\w+)/g;
    const mentions: string[] = [];
    let match;

    while ((match = mentionRegex.exec(content)) !== null) {
        const username = match[1].toLowerCase();

        // Check for @everyone
        if (username === 'everyone' || username === 'here') {
            // Return all member IDs
            return members.map(m => m.user_id);
        }

        // Find user by username or display_name
        const member = members.find(m =>
            m.user?.username?.toLowerCase() === username ||
            m.user?.display_name?.toLowerCase() === username
        );

        if (member && !mentions.includes(member.user_id)) {
            mentions.push(member.user_id);
        }
    }

    return mentions;
}

/**
 * Highlight mentions in message content
 * @param content - Original message content
 * @param currentUserId - Current user's ID to highlight self-mentions differently
 * @param mentions - Array of mentioned user IDs
 */
export function highlightMentions(content: string, currentUserId: string, mentions: string[] = []): React.ReactNode {
    if (!content) return content;

    const parts: React.ReactNode[] = [];
    const mentionRegex = /@(\w+)/g;
    let lastIndex = 0;
    let match;

    while ((match = mentionRegex.exec(content)) !== null) {
        // Add text before mention
        if (match.index > lastIndex) {
            parts.push(content.slice(lastIndex, match.index));
        }

        const username = match[1];
        const isSelfMention = mentions.includes(currentUserId) &&
            (username.toLowerCase() === 'everyone' || username.toLowerCase() === 'here');

        // Add highlighted mention
        parts.push(
            `<span class="mention ${isSelfMention ? 'mention-self' : ''}" key="${match.index}">@${username}</span>`
        );

        lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < content.length) {
        parts.push(content.slice(lastIndex));
    }

    return parts.join('');
}

/**
 * Get mention suggestions based on input
 */
export function getMentionSuggestions(
    query: string,
    members: { user_id: string; user?: { username: string; display_name: string | null } }[],
    currentUserId: string
): { id: string; username: string; displayName: string | null }[] {
    const lowerQuery = query.toLowerCase();

    // Add @everyone and @here options
    const specialMentions = [
        { id: 'everyone', username: 'everyone', displayName: 'Herkesi etiketle' },
        { id: 'here', username: 'here', displayName: 'Çevrimiçileri etiketle' },
    ];

    const memberSuggestions = members
        .filter(m => m.user_id !== currentUserId)
        .filter(m => {
            if (!query) return true;
            return (
                m.user?.username?.toLowerCase().includes(lowerQuery) ||
                m.user?.display_name?.toLowerCase().includes(lowerQuery)
            );
        })
        .map(m => ({
            id: m.user_id,
            username: m.user?.username || '',
            displayName: m.user?.display_name || null,
        }))
        .slice(0, 5);

    const filteredSpecial = specialMentions.filter(s =>
        !query || s.username.includes(lowerQuery)
    );

    return [...filteredSpecial, ...memberSuggestions];
}

/**
 * Check if cursor is in a mention position
 */
export function getMentionContext(value: string, cursorPosition: number): { isMentioning: boolean; query: string; startIndex: number } {
    // Find the @ before cursor
    const beforeCursor = value.slice(0, cursorPosition);
    const lastAtIndex = beforeCursor.lastIndexOf('@');

    if (lastAtIndex === -1) {
        return { isMentioning: false, query: '', startIndex: -1 };
    }

    // Check if there's a space between @ and cursor
    const textAfterAt = beforeCursor.slice(lastAtIndex + 1);
    if (textAfterAt.includes(' ')) {
        return { isMentioning: false, query: '', startIndex: -1 };
    }

    // Check if @ is at the start or preceded by a space
    if (lastAtIndex > 0 && beforeCursor[lastAtIndex - 1] !== ' ' && beforeCursor[lastAtIndex - 1] !== '\n') {
        return { isMentioning: false, query: '', startIndex: -1 };
    }

    return {
        isMentioning: true,
        query: textAfterAt,
        startIndex: lastAtIndex
    };
}
