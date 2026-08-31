/**
 * Comic Chat Application
 * Manages the entire application flow, character creation, and chat system
 */

class ComicChatApp {
    constructor() {
        this.localCharacter = null;
        this.remoteCharacters = new Map();
        this.canvas = null;
        this.ctx = null;
        this.lastTime = 0;
        this.userId = this.generateUserId();
        
        // UI Elements
        this.creationScreen = null;
        this.chatScreen = null;
        this.usernameInput = null;
        this.bodyColorPicker = null;
        this.previewCanvas = null;
        this.previewCtx = null;
        this.gameCanvas = null;
        this.chatMessages = null;
        this.chatInput = null;
        this.usersOnlineList = null;
        
        // Initialize
        this.init();
    }
    
    init() {
        // Get DOM elements
        this.creationScreen = document.getElementById('creation-screen');
        this.chatScreen = document.getElementById('chat-screen');
        this.usernameInput = document.getElementById('username');
        this.bodyColorPicker = document.getElementById('body-color');
        this.previewCanvas = document.getElementById('preview-canvas');
        this.previewCtx = this.previewCanvas.getContext('2d');
        this.gameCanvas = document.getElementById('game-canvas');
        this.ctx = this.gameCanvas.getContext('2d');
        this.chatMessages = document.getElementById('chat-messages');
        this.chatInput = document.getElementById('chat-input');
        this.usersOnlineList = document.getElementById('users-online');
        
        // Event Listeners
        this.setupEventListeners();
        
        // Load saved character or create default
        this.loadSavedCharacter();
        
        // Start animation loop only on non-desktop devices or if user explicitly interacted
        const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        
        if (isMobile || isTouchDevice) {
            this.lastTime = performance.now();
            requestAnimationFrame((time) => this.gameLoop(time));
        }
    }
    
    setupEventListeners() {
        // Color picker changes
        this.bodyColorPicker.addEventListener('input', () => {
            if (this.localCharacter) {
                this.localCharacter.color = this.bodyColorPicker.value;
            }
            this.updatePreview();
        });
        
        // Color swatches
        document.querySelectorAll('.color-swatch').forEach(swatch => {
            swatch.addEventListener('click', (e) => {
                this.bodyColorPicker.value = e.target.dataset.color;
                if (this.localCharacter) {
                    this.localCharacter.color = e.target.dataset.color;
                }
                this.updatePreview();
            });
        });
        
        // Style buttons
        document.querySelectorAll('.style-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.style-btn').forEach(b => b.classList.remove('selected'));
                e.target.classList.add('selected');
                if (this.localCharacter) {
                    this.localCharacter.style = e.target.dataset.style;
                    this.localCharacter.accessory = this.localCharacter.getStyleAccessory(e.target.dataset.style);
                }
                this.updatePreview();
            });
        });
        
        // Expression buttons
        document.querySelectorAll('.expression-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.expression-btn').forEach(b => b.classList.remove('selected'));
                e.target.classList.add('selected');
                if (this.localCharacter) {
                    this.localCharacter.expression = e.target.dataset.expression;
                }
                this.updatePreview();
            });
        });
        
        // Enter chat button
        document.getElementById('enter-chat').addEventListener('click', () => this.enterChat());
        
        // Leave button
        document.getElementById('leave-chat').addEventListener('click', () => this.leaveChat());
        
        // Send button
        document.getElementById('send-btn').addEventListener('click', () => this.sendMessage());
        
        // Chat input Enter key
        this.chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
        
        // Click on game canvas to move
        this.gameCanvas.addEventListener('mousedown', (e) => {
            if (this.localCharacter) {
                const rect = this.gameCanvas.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                // Snap to grid for comic feel
                const gridSize = 40;
                const snapX = Math.round(x / gridSize) * gridSize;
                const snapY = Math.round(y / gridSize) * gridSize;
                
                this.localCharacter.moveTo(snapX, snapY);
                this.playSound('move');
            }
        });
        
        // LocalStorage events for cross-tab sync
        window.addEventListener('storage', (e) => {
            if (e.key === 'comicChat') {
                this.handleRemoteUpdate(JSON.parse(e.newValue));
            }
        });
        
        // Message events for cross-tab sync
        window.addEventListener('message', (e) => {
            if (e.source === window && e.data && e.data.type === 'comicChatUpdate') {
                this.handleRemoteUpdate(e.data.payload);
            }
        });
        
        // Page visibility for broadcast
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.broadcastState();
            }
        });
    }
    
    generateUserId() {
        // Generate a unique user ID based on page URL and timestamp
        // This ensures users running the same app instance can find each other
        const baseUrl = window.location.href.split('?')[0];
        const timestamp = Date.now();
        return `${baseUrl}_${timestamp}`;
    }
    
    loadSavedCharacter() {
        const saved = localStorage.getItem('comicChatCharacter');
        if (saved) {
            const data = JSON.parse(saved);
            this.localCharacter = ComicCharacter.deserialize(data);
            this.populateForm();
        } else {
            this.createDefaultCharacter();
        }
        this.updatePreview();
    }
    
    createDefaultCharacter() {
        const colors = ['#ff4757', '#2ed573', '#1e90ff', '#ffa502', '#9b59b6'];
        const styles = ['hero', 'villain', 'sidekick', 'alien', 'monster'];
        this.localCharacter = new ComicCharacter(
            this.userId,
            'Unknown Hero',
            colors[Math.floor(Math.random() * colors.length)],
            styles[Math.floor(Math.random() * styles.length)],
            'neutral'
        );
        this.localCharacter.moveTo(400, 225); // Center of canvas
    }
    
    populateForm() {
        if (!this.localCharacter) return;
        
        this.usernameInput.value = this.localCharacter.name;
        this.bodyColorPicker.value = this.localCharacter.color;
        
        // Set style
        document.querySelectorAll('.style-btn').forEach(btn => {
            if (btn.dataset.style === this.localCharacter.style) {
                btn.classList.add('selected');
            } else {
                btn.classList.remove('selected');
            }
        });
        
        // Set expression
        document.querySelectorAll('.expression-btn').forEach(btn => {
            if (btn.dataset.expression === this.localCharacter.expression) {
                btn.classList.add('selected');
            } else {
                btn.classList.remove('selected');
            }
        });
    }
    
    updatePreview() {
        if (!this.previewCtx || !this.localCharacter) return;
        
        // Clear canvas
        this.previewCtx.fillStyle = '#fff';
        this.previewCtx.fillRect(0, 0, 128, 128);
        
        // Center and scale for preview
        this.previewCtx.save();
        this.previewCtx.translate(64, 64); // Center of 128x128 canvas
        this.previewCtx.scale(0.8, 0.8); // Scale down to fit
        
        // Draw character at center (0,0 in transformed coords)
        this.localCharacter.draw(this.previewCtx, 0, 0, 1);
        
        this.previewCtx.restore();
    }
    
    enterChat() {
        // Validate name
        const name = this.usernameInput.value.trim();
        if (!name) {
            alert('Please enter a name for your character!');
            return;
        }
        
        this.localCharacter.name = name;
        
        // Save character
        localStorage.setItem('comicChatCharacter', JSON.stringify(this.localCharacter.serialize()));
        
        // Show chat screen
        this.creationScreen.classList.remove('active');
        this.chatScreen.classList.add('active');
        
        // Broadcast that we've joined
        this.broadcastState();
        
        // Add system message
        this.addChatMessage('System', 'You entered the comic chat room!', 'system');
        
        // Start loading existing users
        this.loadExistingUsers();
    }
    
    leaveChat() {
        // Remove our character from storage
        localStorage.removeItem('comicChatCharacter');
        localStorage.removeItem('comicChat');
        
        // Show creation screen
        this.chatScreen.classList.remove('active');
        this.creationScreen.classList.add('active');
        
        // Clear remote characters
        this.remoteCharacters.clear();
    }
    
    sendMessage() {
        const text = this.chatInput.value.trim();
        if (!text || !this.localCharacter) return;
        
        // Display our message
        this.addChatMessage(this.localCharacter.name, text, 'user');
        
        // Show character speaking
        this.localCharacter.speak(text);
        this.localCharacter.showFloatingText('💬', '#ff4757');
        
        // Broadcast message to other tabs
        this.broadcastState();
        
        // Clear input
        this.chatInput.value = '';
        this.chatInput.focus();
        
        this.playSound('send');
    }
    
    addChatMessage(username, text, type = 'user') {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const headerDiv = document.createElement('div');
        headerDiv.className = 'message-header';
        headerDiv.textContent = username;
        
        const bodyDiv = document.createElement('div');
        bodyDiv.className = 'message-body';
        bodyDiv.textContent = text;
        
        contentDiv.appendChild(headerDiv);
        contentDiv.appendChild(bodyDiv);
        messageDiv.appendChild(contentDiv);
        
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }
    
    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }
    
    loadExistingUsers() {
        // Get current users from localStorage
        const users = this.getUsersFromStorage();
        this.updateUserList(users);
    }
    
    getUsersFromStorage() {
        // Clean expired entries and get current users
        const users = new Map();
        const now = Date.now();
        const expiration = 30000; // 30 seconds
        
        const data = localStorage.getItem('comicChat');
        if (data) {
            try {
                const allData = JSON.parse(data);
                if (Array.isArray(allData)) {
                    allData.forEach(item => {
                        if (now - item.timestamp < expiration && item.id !== this.userId) {
                            users.set(item.id, item);
                        }
                    });
                }
            } catch (e) {
                console.error('Error parsing storage data:', e);
            }
        }
        return users;
    }
    
    broadcastState() {
        if (!this.localCharacter) return;
        
        // Get existing users from storage
        const existingUsers = [];
        try {
            const data = localStorage.getItem('comicChat');
            if (data) {
                const parsed = JSON.parse(data);
                if (Array.isArray(parsed)) {
                    // Filter out our own user and expired entries
                    const now = Date.now();
                    existingUsers.push(...parsed.filter(item => 
                        item.id !== this.userId && 
                        (now - item.timestamp) < 30000
                    ));
                }
            }
        } catch (e) {
            // Ignore parsing errors
        }
        
        // Add current user's data
        const userData = {
            id: this.userId,
            timestamp: Date.now(),
            ...this.localCharacter.serialize()
        };
        
        const allData = [...existingUsers, userData];
        
        // Broadcast to other tabs
        try {
            localStorage.setItem('comicChat', JSON.stringify(allData));
            window.postMessage({ type: 'comicChatUpdate', payload: userData }, window.location.origin);
        } catch (e) {
            console.error('Error broadcasting state:', e);
        }
    }
    
    handleRemoteUpdate(data) {
        if (!data || !data.id || data.id === this.userId) return;
        
        // Check if this is an existing user or new
        const existing = this.remoteCharacters.get(data.id);
        
        if (existing) {
            // Update existing
            existing.x = data.x;
            existing.y = data.y;
            existing.targetX = data.targetX;
            existing.targetY = data.targetY;
            existing.isMoving = data.isMoving || false;
            
            if (data.isSpeaking) {
                existing.speak(data.speechText || '');
                existing.showFloatingText('💬', '#2ed573');
            }
        } else {
            // Add new user
            const newChar = ComicCharacter.deserialize(data);
            this.remoteCharacters.set(data.id, newChar);
            this.updateUserList(this.remoteCharacters);
        }
        
        // If user just spoke and it's not us, show chat message
        if (data.isSpeaking && !data.id.startsWith(window.location.href.split('?')[0])) {
            const existingUser = this.remoteCharacters.get(data.id);
            if (existingUser && existingUser.speechText) {
                this.addChatMessage(existingUser.name, existingUser.speechText);
                existingUser.showFloatingText('💬', '#1e90ff');
            }
        }
    }
    
    updateUserList(users) {
        // Update the user count
        const count = users.size + 1; // +1 for local user
        document.getElementById('user-count').textContent = count;
        
        // Clear and rebuild list
        this.usersOnlineList.innerHTML = '';
        
        // Add local user
        if (this.localCharacter) {
            this.addUserToListItem(this.localCharacter.name, '#2ed573');
        }
        
        // Add remote users
        users.forEach(user => {
            this.addUserToListItem(user.name, '#1e90ff');
        });
    }
    
    addUserToListItem(name, color) {
        const li = document.createElement('li');
        li.className = 'user-list-item';
        li.innerHTML = `<span style="color:${color}">👤</span> ${name}`;
        this.usersOnlineList.appendChild(li);
    }
    
    gameLoop(currentTime) {
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        // Update all characters
        if (this.localCharacter) {
            this.localCharacter.update(deltaTime);
        }
        
        this.remoteCharacters.forEach(char => {
            char.update(deltaTime);
        });
        
        // Draw everything
        this.drawGame();
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    drawGame() {
        if (!this.ctx || !this.gameCanvas) return;
        
        // Clear canvas
        this.ctx.clearRect(0, 0, this.gameCanvas.width, this.gameCanvas.height);
        
        // Draw floor/grid
        this.drawGrid();
        
        // Draw remote characters
        this.remoteCharacters.forEach(char => {
            char.draw(this.ctx);
        });
        
        // Draw local character last (on top)
        if (this.localCharacter) {
            this.localCharacter.draw(this.ctx);
        }
    }
    
    drawGrid() {
        if (!this.ctx) return;
        
        const width = this.gameCanvas.width;
        const height = this.gameCanvas.height;
        const gridSize = 40;
        
        // Draw comic-style floor
        const gradient = this.ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, '#f0f8ff');
        gradient.addColorStop(1, '#e0f7fa');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, width, height);
        
        // Draw grid lines
        this.ctx.strokeStyle = '#a0c4ff';
        this.ctx.lineWidth = 2;
        
        // Vertical lines
        for (let x = 0; x <= width; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, height);
            this.ctx.stroke();
        }
        
        // Horizontal lines
        for (let y = 0; y <= height; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(width, y);
            this.ctx.stroke();
        }
        
        // Add comic-style panel borders
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 4;
        this.ctx.strokeRect(5, 5, width - 10, height - 10);
    }
    
    playSound(type) {
        // Simple audio feedback
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            if (type === 'move') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(200, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.1);
                gain.gain.setValueAtTime(0.1, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
                osc.start();
                osc.stop(ctx.currentTime + 0.1);
            } else if (type === 'send') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(600, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.1);
                gain.gain.setValueAtTime(0.1, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
                osc.start();
                osc.stop(ctx.currentTime + 0.15);
            }
        } catch (e) {
            // Audio not supported or blocked
        }
    }
    
    /**
     * Create a new tab and connect to it for real-time chat
     */
    createChatTab() {
        const url = `${window.location.href}${window.location.search ? '&' : '?'}chatTab=${this.userId}`;
        window.open(url, '_blank');
    }
}

// Initialize the app when DOM is ready
let app;

document.addEventListener('DOMContentLoaded', () => {
    app = new ComicChatApp();
    
    // Check if we're in a chat tab
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('chatTab')) {
        app.createDefaultCharacter();
        app.localCharacter.name = 'Chat User ' + Math.floor(Math.random() * 1000);
        app.enterChat();
    }
});

// Handle window close
window.addEventListener('beforeunload', () => {
    if (app && app.localCharacter) {
        localStorage.removeItem('comicChat');
    }
});
