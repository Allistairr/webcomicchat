// Main Application Logic for Comic Chat
class ComicChatApp {
    constructor() {
        this.characters = new Map();
        this.localCharacter = null;
        this.currentChatName = '';
        this.canvas = null;
        this.ctx = null;
        this.animationId = null;
        this.mouseX = 0;
        this.mouseY = 0;
        this.isMouseDown = false;
        this.lastInteractionTime = 0;
        this.speechBubbleTimer = 0;
        
        this.initializeElements();
        this.setupEventListeners();
        
        // Initialize from saved character if exists
        const saved = getSavedCharacter();
        if (saved) {
            this.updatePreviewFromSaved(saved);
        }
    }

    initializeElements() {
        this.creationScreen = document.getElementById('creation-screen');
        this.chatScreen = document.getElementById('chat-screen');
        this.usernameInput = document.getElementById('username');
        this.bodyColorInput = document.getElementById('body-color');
        this.previewCanvas = document.getElementById('preview-canvas');
        this.enterButton = document.getElementById('enter-chat');
        this.leaveButton = document.getElementById('leave-chat');
        this.chatInput = document.getElementById('chat-input');
        this.sendButton = document.getElementById('send-btn');
        this.chatMessages = document.getElementById('chat-messages');
        this.gameCanvas = document.getElementById('game-canvas');
        
        this.ctx = this.gameCanvas.getContext('2d');
    }

    setupEventListeners() {
        // Character creation event listeners
        this.usernameInput.addEventListener('input', () => this.updatePreview());
        this.bodyColorInput.addEventListener('input', () => this.updatePreview());
        
        document.querySelectorAll('.accessory-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.accessory-btn').forEach(b => b.classList.remove('selected'));
                e.target.classList.add('selected');
                this.updatePreview();
            });
        });
        
        document.querySelectorAll('.expression-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.expression-btn').forEach(b => b.classList.remove('selected'));
                e.target.classList.add('selected');
                this.updatePreview();
            });
        });
        
        this.enterButton.addEventListener('click', () => this.enterChat());
        
        // Chat event listeners
        this.leaveButton.addEventListener('click', () => this.leaveChat());
        
        this.sendButton.addEventListener('click', () => this.sendMessage());
        this.chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
        
        // Mouse interactions with game canvas
        this.gameCanvas.addEventListener('mousemove', (e) => {
            const rect = this.gameCanvas.getBoundingClientRect();
            this.mouseX = e.clientX - rect.left;
            this.mouseY = e.clientY - rect.top;
            
            if (this.isMouseDown) {
                this.moveLocalCharacter(this.mouseX, this.mouseY);
            }
        });
        
        this.gameCanvas.addEventListener('mousedown', () => {
            this.isMouseDown = true;
            this.moveLocalCharacter(this.mouseX, this.mouseY);
        });
        
        this.gameCanvas.addEventListener('mouseup', () => {
            this.isMouseDown = false;
        });
        
        this.gameCanvas.addEventListener('click', () => {
            if (!this.isMouseDown) {
                // Click to move
                this.moveLocalCharacter(this.mouseX, this.mouseY);
            }
        });
        
        this.gameCanvas.addEventListener('mouseleave', () => {
            this.isMouseDown = false;
        });
    }

    updatePreview() {
        const name = this.usernameInput.value.trim() || 'Guest';
        const color = this.bodyColorInput.value;
        const accessory = document.querySelector('.accessory-btn.selected')?.dataset.style || 'none';
        const expression = document.querySelector('.expression-btn.selected')?.dataset.expression || 'normal';
        
        createCharacterPreview(name, color, accessory, expression);
    }

    updatePreviewFromSaved(saved) {
        this.usernameInput.value = saved.name;
        this.bodyColorInput.value = saved.color;
        selectAccessory(saved.accessory);
        selectExpression(saved.expression);
        this.updatePreview();
    }

    enterChat() {
        const name = this.usernameInput.value.trim() || 'Guest';
        const color = this.bodyColorInput.value;
        const accessory = document.querySelector('.accessory-btn.selected')?.dataset.style || 'none';
        const expression = document.querySelector('.expression-btn.selected')?.dataset.expression || 'normal';
        
        // Create local character
        this.localCharacter = new Character(name, color, accessory, expression, 400, 300);
        
        // Save character settings
        saveCharacter(name, color, accessory, expression);
        
        // Switch screens
        this.creationScreen.classList.remove('active');
        setTimeout(() => {
            this.creationScreen.style.display = 'none';
            this.chatScreen.style.display = 'flex';
            this.chatScreen.classList.add('active');
            
            // Create remote characters for demo purposes
            this.createRemoteCharacters();
            
            // Start game loop
            this.lastTime = performance.now();
            this.gameLoop();
            
            // Focus chat input
            this.chatInput.focus();
        }, 500);
        
        this.addChatMessage('System', `Welcome to Comic Chat, ${name}!`, 'system');
    }

    createRemoteCharacters() {
        const remoteNames = ['PixelQueen', 'RetroKing', 'ChromaByte', 'NeonNinja', '8BitHero'];
        const colors = ['#e74c3c', '#3498db', '#9b59b6', '#2ecc71', '#e67e22'];
        const accessories = ['glasses', 'hat', 'bow', 'mask', 'none'];
        const expressions = ['happy', 'normal', 'surprised', 'angry', 'tongue'];
        
        remoteNames.forEach((name, index) => {
            const character = new Character(
                name,
                colors[index],
                accessories[index],
                expressions[index],
                Math.random() * 600 + 100,
                Math.random() * 300 + 50
            );
            this.characters.set(name, character);
            
            // Make characters move around randomly
            setTimeout(() => this.makeCharacterMoveRandomly(character), index * 1000);
        });
    }

    makeCharacterMoveRandomly(character) {
        if (!this.characters.has(character.name)) return;
        
        const targetX = Math.random() * 600 + 100;
        const targetY = Math.random() * 300 + 50;
        character.moveTowards(targetX, targetY);
        
        // Randomly say something
        if (Math.random() < 0.3) {
            const phrases = ['Hello there!', 'Nice to see you!', 'I love comic chat!', 'This is retro awesome!', ' Anyone want to chat?'];
            character.say(phrases[Math.floor(Math.random() * phrases.length)]);
        }
        
        setTimeout(() => this.makeCharacterMoveRandomly(character), Math.random() * 5000 + 3000);
    }

    moveLocalCharacter(targetX, targetY) {
        if (this.localCharacter) {
            // Keep character within bounds
            targetX = Math.max(50, Math.min(750, targetX));
            targetY = Math.max(50, Math.min(400, targetY));
            this.localCharacter.moveTowards(targetX, targetY);
        }
    }

    sendMessage() {
        const message = this.chatInput.value.trim();
        if (!message || !this.localCharacter) return;
        
        // Add to local chat
        this.addChatMessage(this.localCharacter.name, message);
        
        // Show speech bubble
        this.localCharacter.say(message);
        
        // Clear input
        this.chatInput.value = '';
        
        // Simulate remote responses
        this.simulateRemoteResponses(message);
    }

    addChatMessage(name, text, type = 'user') {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message';
        
        if (type === 'system') {
            messageDiv.style.borderLeftColor = '#feca57';
            messageDiv.style.background = 'rgba(254, 203, 87, 0.1)';
        }
        
        messageDiv.innerHTML = `
            <div class="name">${type === 'system' ? 'System' : name}:</div>
            <div class="text">${text}</div>
        `;
        
        this.chatMessages.appendChild(messageDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    simulateRemoteResponses(message) {
        // Simulate remote users responding to your message
        setTimeout(() => {
            const remoteNames = Array.from(this.characters.keys());
            if (remoteNames.length > 0) {
                const responder = this.characters.get(remoteNames[Math.floor(Math.random() * remoteNames.length)]);
                if (responder) {
                    const responses = ['That\'s cool!', 'I agree!', 'Have a great day!', 'Nice to meet you!', 'Tell me more!'];
                    responder.say(responses[Math.floor(Math.random() * responses.length)]);
                }
            }
        }, Math.random() * 2000 + 1000);
    }

    leaveChat() {
        // Stop game loop
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        // Clear characters
        this.characters.clear();
        
        // Switch screens
        this.chatScreen.classList.remove('active');
        setTimeout(() => {
            this.chatScreen.style.display = 'none';
            this.creationScreen.style.display = 'flex';
            this.creationScreen.classList.add('active');
            
            // Clear chat
            this.chatMessages.innerHTML = '';
            this.chatInput.value = '';
        }, 500);
    }

    drawBackground() {
        // Draw floor
        const gradient = this.ctx.createLinearGradient(0, 350, 0, 450);
        gradient.addColorStop(0, '#2c3e50');
        gradient.addColorStop(1, '#1a252f');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 350, this.gameCanvas.width, 100);
        
        // Draw floor lines (perspective)
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 2;
        
        for (let i = 0; i < 10; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, 350 + i * 10);
            this.ctx.lineTo(800, 350 + i * 10);
            this.ctx.stroke();
        }
        
        // Draw walls
        const wallGradient = this.ctx.createLinearGradient(0, 0, 0, 350);
        wallGradient.addColorStop(0, '#34495e');
        wallGradient.addColorStop(1, '#2c3e50');
        
        this.ctx.fillStyle = wallGradient;
        this.ctx.fillRect(0, 0, this.gameCanvas.width, 350);
        
        // Draw window
        this.ctx.fillStyle = '#85c1e9';
        this.ctx.fillRect(50, 50, 150, 100);
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 4;
        this.ctx.strokeRect(50, 50, 150, 100);
        
        // Draw window panes
        this.ctx.beginPath();
        this.ctx.moveTo(125, 50);
        this.ctx.lineTo(125, 150);
        this.ctx.moveTo(50, 100);
        this.ctx.lineTo(200, 100);
        this.ctx.stroke();
        
        // Draw door
        this.ctx.fillStyle = '#8b4513';
        this.ctx.fillRect(600, 200, 120, 150);
        this.ctx.fillStyle = '#fff';
        this.ctx.fillRect(650, 260, 20, 20); // Door knob
    }

    gameLoop(currentTime = performance.now()) {
        // Calculate delta time
        const deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;
        
        // Update characters
        if (this.localCharacter) {
            this.localCharacter.update();
        }
        
        this.characters.forEach(character => {
            character.update();
        });
        
        // Clear canvas
        this.ctx.clearRect(0, 0, this.gameCanvas.width, this.gameCanvas.height);
        
        // Draw background
        this.drawBackground();
        
        // Draw characters
        // Sort by Y position for proper depth sorting
        const allCharacters = this.characters.size > 0 
            ? [this.localCharacter, ...Array.from(this.characters.values())] 
            : [this.localCharacter];
        
        allCharacters.sort((a, b) => a.y - b.y);
        
        allCharacters.forEach(character => {
            character.draw(this.ctx);
        });
        
        // Draw cursor marker
        if (!this.isMouseDown && this.localCharacter) {
            this.ctx.strokeStyle = '#feca57';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(this.mouseX, this.mouseY, 5, 0, Math.PI * 2);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.moveTo(this.mouseX - 10, this.mouseY);
            this.ctx.lineTo(this.mouseX + 10, this.mouseY);
            this.ctx.moveTo(this.mouseX, this.mouseY - 10);
            this.ctx.lineTo(this.mouseX, this.mouseY + 10);
            this.ctx.stroke();
        }
        
        this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
    }
}

// Initialize app when DOM is ready
let app;

document.addEventListener('DOMContentLoaded', () => {
    app = new ComicChatApp();
});

// Expose for testing
window.ComicChatApp = ComicChatApp;
