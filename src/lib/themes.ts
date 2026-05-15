import { GroupTheme } from '@/types';

// Theme configuration with colors for different UI elements
// ===== ULTRA VIBRANT THEME SYSTEM =====
// Maximum color impact - eye-catching & energetic

export interface ThemeColors {
    // Message bubbles
    ownBubble: string;
    ownBubbleHover: string;
    otherBubble: string;
    otherBubbleHover: string;

    // Backgrounds - layered for depth
    chatBackground: string;
    sidebarAccent: string;
    headerAccent: string;

    // Accent colors - ULTRA vibrant
    accent: string;
    accentMuted: string;
    accentSubtle: string;

    // Text colors for bubbles
    ownText: string;
    otherText: string;
    
    // Status indicator
    statusDot: string;
    
    // Theme metadata
    name: string;
    emoji: string;
    description: string;
}

// ULTRA Vibrant color palettes - maximum saturation
export const THEME_CONFIGS: Record<GroupTheme, ThemeColors> = {
    // Default - Electric Violet (Ultra Discord)
    default: {
        ownBubble: 'bg-gradient-to-br from-[#7C3AED] to-[#A78BFA]',
        ownBubbleHover: 'hover:from-[#8B5CF6] hover:to-[#C4B5FD]',
        otherBubble: 'bg-[#1C2030]',
        otherBubbleHover: 'hover:bg-[#252940]',
        chatBackground: 'from-[#080A0E] via-[#0D1015] to-[#080A0E]',
        sidebarAccent: 'bg-[#7C3AED]/20',
        headerAccent: 'from-[#7C3AED]/25 to-transparent',
        accent: '#7C3AED',
        accentMuted: '#A78BFA',
        accentSubtle: 'rgba(124, 58, 237, 0.25)',
        ownText: 'text-white',
        otherText: 'text-white',
        statusDot: 'bg-[#A78BFA]',
        name: 'Varsayılan',
        emoji: '💜',
        description: 'Elektrik mor',
    },

    // Ocean - Electric Cyan (Telegram Ultra)
    ocean: {
        ownBubble: 'bg-gradient-to-br from-[#00A8FF] to-[#00F5D4]',
        ownBubbleHover: 'hover:from-[#1AB4FF] hover:to-[#2BFFE0]',
        otherBubble: 'bg-[#162030]',
        otherBubbleHover: 'hover:bg-[#1E2A40]',
        chatBackground: 'from-[#060A10] via-[#0A1018] to-[#060A10]',
        sidebarAccent: 'bg-[#00A8FF]/20',
        headerAccent: 'from-[#00A8FF]/25 to-transparent',
        accent: '#00A8FF',
        accentMuted: '#00F5D4',
        accentSubtle: 'rgba(0, 168, 255, 0.25)',
        ownText: 'text-white',
        otherText: 'text-white',
        statusDot: 'bg-[#00F5D4]',
        name: 'Okyanus',
        emoji: '🌊',
        description: 'Neon turkuaz',
    },

    // Sunset - Hot Coral (Instagram Fire)
    sunset: {
        ownBubble: 'bg-gradient-to-br from-[#FF6B35] to-[#FF6B9D]',
        ownBubbleHover: 'hover:from-[#FF7A4D] hover:to-[#FF7DAB]',
        otherBubble: 'bg-[#261A1A]',
        otherBubbleHover: 'hover:bg-[#302020]',
        chatBackground: 'from-[#0E0808] via-[#140C0C] to-[#0E0808]',
        sidebarAccent: 'bg-[#FF6B35]/20',
        headerAccent: 'from-[#FF6B35]/25 to-transparent',
        accent: '#FF6B35',
        accentMuted: '#FF6B9D',
        accentSubtle: 'rgba(255, 107, 53, 0.25)',
        ownText: 'text-white',
        otherText: 'text-white',
        statusDot: 'bg-[#FF6B9D]',
        name: 'Gün Batımı',
        emoji: '🌅',
        description: 'Ateşli turuncu',
    },

    // Forest - Neon Green (Matrix)
    forest: {
        ownBubble: 'bg-gradient-to-br from-[#00D68F] to-[#7BFF8E]',
        ownBubbleHover: 'hover:from-[#00E89D] hover:to-[#90FF9E]',
        otherBubble: 'bg-[#162018]',
        otherBubbleHover: 'hover:bg-[#1E2A20]',
        chatBackground: 'from-[#060A08] via-[#0A100C] to-[#060A08]',
        sidebarAccent: 'bg-[#00D68F]/20',
        headerAccent: 'from-[#00D68F]/25 to-transparent',
        accent: '#00D68F',
        accentMuted: '#7BFF8E',
        accentSubtle: 'rgba(0, 214, 143, 0.25)',
        ownText: 'text-gray-900',
        otherText: 'text-white',
        statusDot: 'bg-[#7BFF8E]',
        name: 'Orman',
        emoji: '🌲',
        description: 'Neon yeşil',
    },

    // Galaxy - Magenta Magic (Cyberpunk)
    galaxy: {
        ownBubble: 'bg-gradient-to-br from-[#BF40BF] to-[#FF6EFF]',
        ownBubbleHover: 'hover:from-[#D050D0] hover:to-[#FF85FF]',
        otherBubble: 'bg-[#201828]',
        otherBubbleHover: 'hover:bg-[#282032]',
        chatBackground: 'from-[#0A0610] via-[#100A18] to-[#0A0610]',
        sidebarAccent: 'bg-[#BF40BF]/20',
        headerAccent: 'from-[#BF40BF]/25 to-transparent',
        accent: '#BF40BF',
        accentMuted: '#FF6EFF',
        accentSubtle: 'rgba(191, 64, 191, 0.25)',
        ownText: 'text-white',
        otherText: 'text-white',
        statusDot: 'bg-[#FF6EFF]',
        name: 'Galaksi',
        emoji: '🌌',
        description: 'Elektrik pembe',
    },

    // Fire - Lava Orange (Maximum Heat)
    fire: {
        ownBubble: 'bg-gradient-to-br from-[#FF4757] to-[#FFD93D]',
        ownBubbleHover: 'hover:from-[#FF5A68] hover:to-[#FFE04D]',
        otherBubble: 'bg-[#261816]',
        otherBubbleHover: 'hover:bg-[#301E1C]',
        chatBackground: 'from-[#0E0806] via-[#140C08] to-[#0E0806]',
        sidebarAccent: 'bg-[#FF4757]/20',
        headerAccent: 'from-[#FF4757]/25 to-transparent',
        accent: '#FF4757',
        accentMuted: '#FFD93D',
        accentSubtle: 'rgba(255, 71, 87, 0.25)',
        ownText: 'text-white',
        otherText: 'text-white',
        statusDot: 'bg-[#FFD93D]',
        name: 'Ateş',
        emoji: '🔥',
        description: 'Lav kırmızı',
    },

    // Neon - Ultra Cyan (Tron)
    neon: {
        ownBubble: 'bg-gradient-to-br from-[#00F5D4] to-[#00FFFF]',
        ownBubbleHover: 'hover:from-[#2BFFE0] hover:to-[#4DFFFF]',
        otherBubble: 'bg-[#101C1C]',
        otherBubbleHover: 'hover:bg-[#182626]',
        chatBackground: 'from-[#040A0A] via-[#081010] to-[#040A0A]',
        sidebarAccent: 'bg-[#00F5D4]/20',
        headerAccent: 'from-[#00F5D4]/25 to-transparent',
        accent: '#00F5D4',
        accentMuted: '#00FFFF',
        accentSubtle: 'rgba(0, 245, 212, 0.25)',
        ownText: 'text-gray-900',
        otherText: 'text-white',
        statusDot: 'bg-[#00FFFF]',
        name: 'Neon',
        emoji: '⚡',
        description: 'Neon cyan',
    },

    // Midnight - Deep Royal Blue (Premium)
    midnight: {
        ownBubble: 'bg-gradient-to-br from-[#667EEA] to-[#7C3AED]',
        ownBubbleHover: 'hover:from-[#7A8FF0] hover:to-[#8B5CF6]',
        otherBubble: 'bg-[#141828]',
        otherBubbleHover: 'hover:bg-[#1C2035]',
        chatBackground: 'from-[#06080E] via-[#0A0C16] to-[#06080E]',
        sidebarAccent: 'bg-[#667EEA]/20',
        headerAccent: 'from-[#667EEA]/25 to-transparent',
        accent: '#667EEA',
        accentMuted: '#7C3AED',
        accentSubtle: 'rgba(102, 126, 234, 0.25)',
        ownText: 'text-white',
        otherText: 'text-white',
        statusDot: 'bg-[#7C3AED]',
        name: 'Gece Yarısı',
        emoji: '🌙',
        description: 'Kraliyet mavisi',
    },
};

// Get theme colors with fallback
export function getThemeColors(theme: GroupTheme | undefined | null): ThemeColors {
    return THEME_CONFIGS[theme || 'default'] || THEME_CONFIGS.default;
}

// Get all available themes for theme picker
export function getAllThemes(): { key: GroupTheme; config: ThemeColors }[] {
    return Object.entries(THEME_CONFIGS).map(([key, config]) => ({
        key: key as GroupTheme,
        config,
    }));
}

// Generate CSS variables from theme
export function getThemeCSSVariables(theme: GroupTheme): Record<string, string> {
    const config = getThemeColors(theme);
    return {
        '--theme-accent': config.accent,
        '--theme-accent-muted': config.accentMuted,
        '--theme-accent-subtle': config.accentSubtle,
    };
}