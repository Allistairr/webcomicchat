/**
 * Comic Chat Application
 * Manages the entire application flow
 */

class ComicChatApp {
    constructor() {
        this.localCharacter = null;
        this.remoteCharacters = new Map();
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // DOM elements
        this.creationScreen = document.getElementById('creation-screen');
        this.chatScreen = document.getElementById('chat-screen');
        this.usernameInput = document.getElementById('username');
        this.enterBtn = document.getElementById('enter-btn');
        this.leaveBtn = document.getElementById('leave-btn');
        this.sendBtn = document.getElementById('send-btn');
        this.chatInput = document.getElementById('chat-input');
        this.chatMessages = document.getElementById('chat-messages');
        
        // Setup
        this.setupEventListeners();
        
        // Initialize
        this.init();
    }
    
    init() {
        // Resize canvas
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // Create default character
        this.createDefaultCharacter();
        
        // Load saved character
        this.loadSavedCharacter();
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.draw();
    }
    
    createDefaultCharacter() {
        const colors = ['#ff4757', '#2ed573', '#1e90ff', '#ffa502', '#9b59b6'];
        const styles = ['hero', 'villain', 'alien', 'monster', 'heroine'];
        
        this.localCharacter = {
            name: 'Unknown Hero',
            color: colors[Math.floor(Math.random() * colors.length)],
            style: styles[Math.floor(Math.random() * styles.length)],
            expression: 'neutral',
            x: 0,
            y: 0
        };
        
        // Set position to center
        const width = this.canvas.width;
        const height = this.canvas.height;
        this.localCharacter.x = width / 2;
        this.localCharacter.y = height - 100;
    }
    
    loadSavedCharacter() {
        const saved = localStorage.getItem('comicChatCharacter');
        if (saved) {
            const data = JSON.parse(saved);
            this.localCharacter = {
                name: data.name || 'Hero',
                color: data.color || '#ff4757',
                style: data.style || 'hero',
                expression: data.expression || 'neutral',
                x: 0,
                y: 0
            };
        } else {
            this.createDefaultCharacter();
        }
        
        // Update preview
        this.updatePreview();
    }
    
    updatePreview() {
        if (!this.previewCanvas || !this.previewCtx || !this.localCharacter) return;
        
        // Clear canvas
        this.previewCtx.fillStyle = '#fff';
        this.previewCtx.fillRect(0, 0, 128, 128);
        
        // Draw character centered
        const ctx = this.previewCtx;
        ctx.save();
        ctx.translate(64, 64); // Center of 128x128
        ctx.scale(0.8, 0.8);   // Scale down
        
        // Draw body
        ctx.fillStyle = this.localCharacter.color;
        ctx.fillRect(-25, -60, 50, 60);
        
        // Draw head
        ctx.beginPath();
        ctx.arc(0, -70, 25, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw name tag
        if (this.localCharacter.name) {
            ctx.fillStyle = '#fff';
            ctx.fillRect(-30, -100, 60, 20);
            ctx.fillStyle = '#000';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.localCharacter.name, 0, -87);
        }
        
        ctx.restore();
    }
    
    setupEventListeners() {
        // Style buttons
        document.querySelectorAll('.style-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.style-btn').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                if (this.localCharacter) {
                    this.localCharacter.style = btn.dataset.style;
                    this.updatePreview();
                }
            });
        });
        
        // Color buttons
        document.querySelectorAll('.color-option').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.color-option').forEach(b => b.classList.remove('selected'));
                btn.classList.add('selected');
                if (this.localCharacter) {
                    this.localCharacter.color = btn.dataset.color;
                    this.updatePreview();
                }
            });
        });
        
        // Enter chat
        this.enterBtn.addEventListener('click', () => this.enterChat());
        
        // Leave chat
        this.leaveBtn.addEventListener('click', () => this.leaveChat());
        
        // Send message
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        
        // Chat input enter key
        this.chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
    }
    
    enterChat() {
        const name = this.usernameInput.value.trim();
        if (!name) {
            alert('Please enter a name for your character!');
            return;
        }
        
        // Update character name
        this.localCharacter.name = name;
        
        // Save to local storage
        this.saveCharacter();
        
        // Show chat screen
        this.showChatScreen();
    }
    
    saveCharacter() {
        const character = {
            name: this.localCharacter.name,
            style: this.localCharacter.style,
            color: this.localCharacter.color,
            expression: this.localCharacter.expression
        };
        localStorage.setItem('comicChatCharacter', JSON.stringify(character));
    }
    
    showChatScreen() {
        // Switch screens
        document.getElementById('creation-screen').classList.remove('active');
        document.getElementById('creation-screen').style.display = 'none';
        
        document.getElementById('chat-screen').classList.add('active');
        document.getElementById('chat-screen').style.display = 'flex';
        
        // Update UI
        document.getElementById('user-name').textContent = this.localCharacter.name;
        
        // Resize canvas
        this.resizeCanvas();
        
        // Start animation
        this.animate();
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.draw();
    }
    
    animate() {
        this.draw();
        requestAnimationFrame(() => this.animate());
    }
    
    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#f0f0f0';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw hallway background
        this.drawHallway();
        
        // Draw characters
        this.drawCharacters();
        
        // Draw floor
        this.ctx.fillStyle = '#d4c4b0';
        this.ctx.fillRect(0, this.canvas.height * 0.8, this.canvas.width, this.canvas.height * 0.2);
    }
    
    drawHallway() {
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // Draw hallway walls
        ctx.fillStyle = '#e8d8c8';
        ctx.fillRect(0, 0, width, height * 0.8);
        
        // Draw ceiling
        ctx.fillStyle = '#d4c4b0';
        ctx.fillRect(0, 0, width, height * 0.1);
        
        // Draw floor
        ctx.fillStyle = '#d4c4b0';
        ctx.fillRect(0, height * 0.8, width, height * 0.2);
    }
    
    drawCharacters() {
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // Draw local character (center)
        this.drawCharacter(ctx, width / 2, height * 0.75, this.localCharacter.color, 'Neutral');
        
        // Draw other characters (decorative)
        this.drawCharacter(ctx, width * 0.2, height * 0.7, '#2ed573', 'Neutral');
        this.drawCharacter(ctx, width * 0.8, height * 0.7, '#1e90ff', 'Neutral');
        this.drawCharacter(ctx, width * 0.3, height * 0.75, '#ff0000', 'Neutral');
        this.drawCharacter(ctx, width * 0.7, height * 0.75, '#ffff00', 'Neutral');
    }
    
    drawCharacter(ctx, x, y, color, expression) {
        // Draw character body
        ctx.fillStyle = color;
        ctx.fillRect(x - 20, y - 60, 40, 60);
        
        // Draw head
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y - 70, 25, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw eyes
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(x - 8, y - 75, 4, 0, Math.PI * 2);
        ctx.arc(x + 8, y - 75, 4, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(x - 8, y - 75, 1.5, 0, Math.PI * 2);
        ctx.arc(x + 8, y - 75, 1.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw mouth
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(x, y - 60, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw name tag
        ctx.fillStyle = '#fff';
        ctx.fillRect(x - 30, y - 35, 60, 15);
        ctx.fillStyle = '#000';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Character', x, y - 25);
    }
    
    leaveChat() {
        // Clear local storage
        localStorage.removeItem('comicChatCharacter');
        
        // Switch screens
        document.getElementById('chat-screen').classList.remove('active');
        document.getElementById('chat-screen').style.display = 'none';
        
        document.getElementById('creation-screen').classList.add('active');
        document.getElementById('creation-screen').style.display = 'flex';
    }
}

// Initialize app
window.addEventListener('DOMContentLoaded', () => {
    window.app = new ComicChatApp();
});
