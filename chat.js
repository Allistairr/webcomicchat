/**
 * Chat System Module
 * Handles chat message formatting, emojis, and chat functionality
 */

class ChatSystem {
    constructor(app) {
        this.app = app;
        this.allowedEmojis = this.getEmojiMap();
    }
    
    getEmojiMap() {
        return {
            ':)': '😊',
            ':-)': '😊',
            '(:': '😊',
            ':(': '😢',
            ':-(': '😢',
            '):': '😢',
            ':D': '😄',
            ':-D': '😄',
            ';)': '😉',
            ';-)': '😉',
            ':P': '😋',
            ':-P': '😋',
            ':O': '😮',
            ':-O': '😮',
            ':3': '😊',
            '<3': '❤️',
            ':</3': '💔',
            ':*': '😘',
            ':-*': '😘',
            'xD': '😄',
            'XD': '😄',
            'lol': '😂',
            'lmao': '🤣',
            'rofl': '🤣',
            'omg': '😱',
            'wtf': '🤬',
            'wth': '😕',
            'brb': '🏃',
            'afk': '💤',
            'thx': '🙏',
            'thank': '🙏',
            'love': '❤️',
            'hate': '💔',
            'cool': '😎',
            'cool': '😎',
            'happy': '😊',
            'sad': '😢',
            'angry': '😡',
            'shock': '😱',
            'surprised': '😱',
            'smile': '😊',
            'laugh': '😂'
        };
    }
    
    processMessage(text) {
        if (!text) return '';
        
        // Basic sanitization
        let cleaned = text.replace(/[<>]/g, '');
        
        // Convert known text emojis to actual emojis
        for (const [key, value] of Object.entries(this.allowedEmojis)) {
            cleaned = cleaned.replace(new RegExp(key, 'gi'), value);
        }
        
        // Limit length
        return cleaned.slice(0, 120);
    }
    
    isValidUsername(username) {
        if (!username || username.length < 2) return false;
        if (username.length > 20) return false;
        if (!/^[a-zA-Z0-9_]+$/.test(username)) return false;
        return true;
    }
    
    formatSystemMessage(text) {
        return {
            type: 'system',
            username: 'System',
            text: text,
            timestamp: Date.now()
        };
    }
    
    formatUserMessage(username, text) {
        return {
            type: 'user',
            username: username,
            text: text,
            timestamp: Date.now()
        };
    }
    
    renderSystemMessage(msg) {
        const div = document.createElement('div');
        div.className = 'chat-system-message';
        div.textContent = msg.text;
        return div;
    }
    
    renderUserMessage(msg) {
        const div = document.createElement('div');
        div.className = 'chat-message';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const headerDiv = document.createElement('div');
        headerDiv.className = 'message-header';
        headerDiv.textContent = msg.username;
        
        const bodyDiv = document.createElement('div');
        bodyDiv.className = 'message-body';
        bodyDiv.textContent = msg.text;
        
        contentDiv.appendChild(headerDiv);
        contentDiv.appendChild(bodyDiv);
        div.appendChild(contentDiv);
        
        return div;
    }
    
    scrollToBottom() {
        const chat = document.getElementById('chat-messages');
        if (chat) {
            chat.scrollTop = chat.scrollHeight;
        }
    }
    
    sendMessage(text) {
        if (!this.app.localCharacter) return;
        
        const processedText = this.processMessage(text);
        if (!processedText) return;
        
        // Create message object
        const msg = this.formatUserMessage(this.app.localCharacter.name, processedText);
        
        // Display message locally
        const messageDiv = this.renderUserMessage(msg);
        const chat = document.getElementById('chat-messages');
        if (chat) {
            chat.appendChild(messageDiv);
            this.scrollToBottom();
        }
        
        // Show character speaking
        this.app.localCharacter.speak(processedText);
        this.app.localCharacter.showFloatingText('💬', '#ff4757');
        
        // Broadcast to other tabs
        this.app.broadcastState();
        
        // Play sound
        this.playSendSound();
    }
    
    playSendSound() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(600, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.1, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
            
            osc.start();
            osc.stop(ctx.currentTime + 0.15);
        } catch (e) {
            // Audio not supported
        }
    }
    
    /**
     * Format a timestamp as time string
     */
    formatTime(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    
    /**
     * Get message type class
     */
    getMessageTypeClass(msg) {
        if (msg.type === 'system') return 'chat-system-message';
        if (msg.type === 'user') return 'chat-message';
        return 'chat-message';
    }
    
    /**
     * Clean message for display (prevent XSS)
     */
    sanitizeMessage(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    /**
     * Check if message contains emojis that should be displayed
     */
    hasEmoji(text) {
        const emojiRegex = /[\p{Emoji_Presentation}|\p{Extended_Pictographic}]/gu;
        return emojiRegex.test(text);
    }
    
    /**
     * Extract emojis from text
     */
    extractEmojis(text) {
        const emojiRegex = /[\p{Emoji_Presentation}|\p{Extended_Pictographic}]/gu;
        return [...new Set(text.match(emojiRegex) || [])];
    }
}

// Export for use in app
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChatSystem;
}
