/**
 * Comic Chat Application
 * Simple implementation for comic-style chat
 */

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('Comic Chat initialized');
    
    // Get DOM elements
    const enterBtn = document.getElementById('enter-btn');
    const leaveBtn = document.getElementById('leave-btn');
    const sendBtn = document.getElementById('send-btn');
    const chatInput = document.getElementById('chat-input');
    
    if (!enterBtn) {
        console.error('Enter button not found!');
        return;
    }
    
    console.log('Enter button found:', enterBtn);
    
    // Enter chat button
    enterBtn.addEventListener('click', () => {
        console.log('Enter button clicked');
        const nameInput = document.getElementById('username');
        const name = nameInput.value.trim();
        
        console.log('Username:', name);
        
        if (!name) {
            alert('Please enter a name for your character!');
            return;
        }
        
        // Save character data
        const color = document.getElementById('body-color').value;
        const styleBtn = document.querySelector('.style-btn.selected');
        const style = styleBtn ? styleBtn.dataset.style : 'hero';
        
        const characterData = {
            name: name,
            color: color,
            style: style
        };
        
        localStorage.setItem('comicChatCharacter', JSON.stringify(characterData));
        console.log('Character data saved:', characterData);
        
        // Switch screens
        const creationScreen = document.getElementById('creation-screen');
        const chatScreen = document.getElementById('chat-screen');
        
        creationScreen.style.display = 'none';
        chatScreen.style.display = 'flex';
        
        console.log('Screens switched');
        
        // Update user name display
        const userNameDisplay = document.getElementById('user-name');
        if (userNameDisplay) {
            userNameDisplay.textContent = name;
        }
    });
    
    // Leave chat button
    leaveBtn.addEventListener('click', () => {
        console.log('Leave button clicked');
        const chatScreen = document.getElementById('chat-screen');
        const creationScreen = document.getElementById('creation-screen');
        
        chatScreen.style.display = 'none';
        creationScreen.style.display = 'flex';
        
        // Clear saved character
        localStorage.removeItem('comicChatCharacter');
    });
    
    // Send message button
    sendBtn.addEventListener('click', () => {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();
        
        if (message) {
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message user-message';
            messageDiv.textContent = message;
            document.getElementById('chat-messages').appendChild(messageDiv);
            
            input.value = '';
            
            // Auto-scroll to bottom
            const messagesContainer = document.getElementById('chat-messages');
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
    });
    
    // Chat input enter key
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendBtn.click();
        }
    });
    
    // Initialize character preview
    const previewCanvas = document.getElementById('preview-canvas');
    if (previewCanvas) {
        const ctx = previewCanvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 128, 128);
    }
    
    // Load saved character if exists
    const saved = localStorage.getItem('comicChatCharacter');
    if (saved) {
        const data = JSON.parse(saved);
        if (data.name && data.color) {
            document.getElementById('username').value = data.name;
            
            const colorPicker = document.getElementById('body-color');
            colorPicker.value = data.color;
            
            if (data.style) {
                const styleBtn = document.querySelector(`.style-btn[data-style="${data.style}"]`);
                if (styleBtn) {
                    styleBtn.classList.add('selected');
                }
            }
        }
    }
});
