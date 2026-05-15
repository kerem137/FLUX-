'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useAuthStore, useGroupsStore } from '@/store';
import { Message } from '@/types';

// Notification sound URL (using a simple beep)
const NOTIFICATION_SOUND_URL = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYiNkpWZnqGlqKuusLK0t7m6u7y9vb28u7q4trSxrqyopqOgm5aRjYiDfnl0cGxoZGFdWldTUE1LSUZFQ0JBQUFBQUJDREZIS01QU1daXWFkaGxxdHl+g4iNkpecoKOmqayutLe6vL2+v7/Av7++vby6t7WyrquopKCcmJORjYmFgX16dXJuamdjYFxYVVFOTEpIR0VEREA/Pj4+Pj9AQUJDREZIS01QUlZYW15hZWhscHN3e3+Dh4uPk5eanqKlqKywsra4u7y9vr+/wL+/vr28u7i2s7CurKmmo6CcmJSQjIiEgHx4dHBsaGVhXVpWU09MTElHRkVEQ0NCQkJCQ0RFRkdJS0xPUVRXWl1fYmVoam1wcnh7f4OGio2RlJibo+KipqmrrK6vsLCwr66trKqop6WjoZ+dmpeVk5CSimRkAA==';

interface NotificationSettings {
    enabled: boolean;
    sound: boolean;
    mentions: boolean;
    allMessages: boolean;
}

// Default settings
const DEFAULT_SETTINGS: NotificationSettings = {
    enabled: true,
    sound: true,
    mentions: true,
    allMessages: false,
};

// Get settings from localStorage
function getNotificationSettings(): NotificationSettings {
    if (typeof window === 'undefined') return DEFAULT_SETTINGS;
    const saved = localStorage.getItem('notification_settings');
    if (saved) {
        try {
            return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
        } catch {
            return DEFAULT_SETTINGS;
        }
    }
    return DEFAULT_SETTINGS;
}

// Save settings to localStorage
export function saveNotificationSettings(settings: Partial<NotificationSettings>) {
    const current = getNotificationSettings();
    const newSettings = { ...current, ...settings };
    localStorage.setItem('notification_settings', JSON.stringify(newSettings));
    return newSettings;
}

// Request notification permission
export async function requestNotificationPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
        console.log('Bu tarayıcı bildirimleri desteklemiyor');
        return false;
    }

    if (Notification.permission === 'granted') {
        return true;
    }

    if (Notification.permission !== 'denied') {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
    }

    return false;
}

// Show browser notification
export function showNotification(title: string, body: string, icon?: string) {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
        return;
    }

    const settings = getNotificationSettings();
    if (!settings.enabled) return;

    const notification = new Notification(title, {
        body,
        icon: icon || '/icon.png',
        tag: 'flux-message',
    });

    notification.onclick = () => {
        window.focus();
        notification.close();
    };

    // Auto close after 5 seconds
    setTimeout(() => notification.close(), 5000);
}

// Play notification sound
export function playNotificationSound() {
    const settings = getNotificationSettings();
    if (!settings.sound) return;

    try {
        const audio = new Audio(NOTIFICATION_SOUND_URL);
        audio.volume = 0.5;
        audio.play().catch(() => {
            // Ignore autoplay errors
        });
    } catch (e) {
        console.error('Could not play notification sound:', e);
    }
}

// Hook for handling notifications
export function useNotifications() {
    const { user } = useAuthStore();
    const { activeGroup } = useGroupsStore();
    const settingsRef = useRef<NotificationSettings>(DEFAULT_SETTINGS);

    // Load settings
    useEffect(() => {
        settingsRef.current = getNotificationSettings();
    }, []);

    // Handle new message notification
    const notifyNewMessage = useCallback((message: Message) => {
        if (!user) return;

        // Don't notify for own messages
        if (message.sender_id === user.id) return;

        // Don't notify if the message is from the active group and window is focused
        if (activeGroup?.id === message.group_id && document.hasFocus()) return;

        const settings = getNotificationSettings();

        // Check if we should notify
        const isMentioned = message.mentions?.includes(user.id) ||
            message.content?.includes('@everyone') ||
            message.content?.includes('@here');

        const shouldNotify = settings.mentions && isMentioned || settings.allMessages;

        if (!shouldNotify && !isMentioned) return;

        // Play sound
        playNotificationSound();

        // Show browser notification
        const senderName = message.sender?.display_name || message.sender?.username || 'Birisi';
        const groupName = 'FLUX'; // We could pass group name here

        let body = '';
        if (message.type === 'text') {
            body = message.content || '';
        } else if (message.type === 'image') {
            body = '📷 Bir resim gönderdi';
        } else if (message.type === 'video') {
            body = '🎥 Bir video gönderdi';
        } else if (message.type === 'audio') {
            body = '🎵 Bir ses mesajı gönderdi';
        }

        if (isMentioned) {
            body = `@${user.username} - ${body}`;
        }

        showNotification(senderName, body);
    }, [user, activeGroup]);

    // Update settings
    const updateSettings = useCallback((newSettings: Partial<NotificationSettings>) => {
        const updated = saveNotificationSettings(newSettings);
        settingsRef.current = updated;
        return updated;
    }, []);

    return {
        notifyNewMessage,
        updateSettings,
        requestPermission: requestNotificationPermission,
        getSettings: getNotificationSettings,
    };
}
