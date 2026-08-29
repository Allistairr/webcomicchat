// Character Generation System for Comic Chat
class Character {
    constructor(name, color, accessory, expression, x = 400, y = 300) {
        this.name = name;
        this.color = color;
        this.accessory = accessory;
        this.expression = expression;
        this.x = x;
        this.y = y;
        this.moving = false;
        this.moveSpeed = 2;
        this.targetX = x;
        this.targetY = y;
        this.direction = 1; // 1 for right, -1 for left
        this.blinkTimer = Math.random() * 200 + 100;
        this.isBlinking = false;
        this.talking = false;
        this.talkTimer = 0;
        this.lastMessage = "";
        this.messageTimer = 0;
    }

    update() {
        // Movement
        if (this.moving) {
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > this.moveSpeed) {
                this.x += (dx / distance) * this.moveSpeed;
                this.y += (dy / distance) * this.moveSpeed;
                this.direction = dx > 0 ? 1 : -1;
            } else {
                this.x = this.targetX;
                this.y = this.targetY;
                this.moving = false;
            }
        }

        // Blinking
        this.blinkTimer--;
        if (this.blinkTimer <= 0) {
            this.isBlinking = true;
            this.blinkTimer = Math.random() * 50 + 20; // Blink duration
            if (this.blinkTimer > 10) {
                this.isBlinking = false;
                this.blinkTimer = Math.random() * 300 + 200; // Time until next blink
            }
        }

        // Talking animation
        if (this.talking) {
            this.talkTimer++;
            if (this.talkTimer > 30) {
                this.talking = false;
                this.talkTimer = 0;
            }
        }

        // Message timer (for speech bubbles)
        if (this.messageTimer > 0) {
            this.messageTimer--;
        }
    }

    draw(ctx) {
        const pixelScale = 3; // Scale for pixel art look
        const bodyWidth = 32;
        const bodyHeight = 48;
        const headSize = 24;
        const centerX = Math.floor(this.x);
        const centerY = Math.floor(this.y);

        ctx.save();
        ctx.scale(this.direction * pixelScale, pixelScale);

        // Draw body
        ctx.fillStyle = this.color;
        ctx.fillRect(centerX - bodyWidth / 2, centerY - bodyHeight / 2, bodyWidth, bodyHeight);

        // Draw head
        ctx.fillStyle = '#ffdbac'; // Skin tone
        ctx.fillRect(centerX - headSize / 2, centerY - bodyHeight / 2 - headSize, headSize, headSize);

        // Draw eyes
        this.drawEyes(ctx, centerX, centerY - bodyHeight / 2 - headSize + 6, headSize);

        // Draw mouth
        this.drawMouth(ctx, centerX, centerY - bodyHeight / 2 - headSize + 14, headSize);

        // Draw accessory
        this.drawAccessory(ctx, centerX, centerY - bodyHeight / 2 - headSize, headSize);

        ctx.restore();

        // Draw speech bubble if talking
        if (this.messageTimer > 0 && this.lastMessage) {
            this.drawSpeechBubble(ctx, centerX, centerY - bodyHeight - 20);
        }
    }

    drawEyes(ctx, centerX, centerY, headSize) {
        const eyeWidth = 4;
        const eyeHeight = 4;
        const eyeSpacing = 6;

        if (this.isBlinking) {
            // Closed eyes
            ctx.fillStyle = '#000';
            ctx.fillRect(centerX - eyeSpacing / 2 - eyeWidth / 2, centerY, eyeWidth, 1);
            ctx.fillRect(centerX + eyeSpacing / 2 - eyeWidth / 2, centerY, eyeWidth, 1);
        } else {
            // Open eyes
            ctx.fillStyle = '#000';
            const expressionOffset = this.getExpressionOffset();

            if (this.expression === 'happy') {
                // Squinting happy eyes
                ctx.fillRect(centerX - eyeSpacing / 2 - eyeWidth / 2 + 1, centerY + 1, eyeWidth - 2, eyeHeight - 2);
                ctx.fillRect(centerX + eyeSpacing / 2 - eyeWidth / 2 + 1, centerY + 1, eyeWidth - 2, eyeHeight - 2);
            } else if (this.expression === 'surprised') {
                // Wide eyes
                ctx.fillRect(centerX - eyeSpacing / 2 - eyeWidth / 2, centerY - 1, eyeWidth, eyeHeight + 2);
                ctx.fillRect(centerX + eyeSpacing / 2 - eyeWidth / 2, centerY - 1, eyeWidth, eyeHeight + 2);
            } else if (this.expression === 'angry') {
                // Angled angry eyes
                ctx.fillRect(centerX - eyeSpacing / 2 - eyeWidth / 2, centerY, eyeWidth, eyeHeight);
                ctx.fillRect(centerX + eyeSpacing / 2 - eyeWidth / 2, centerY, eyeWidth, eyeHeight);
            } else if (this.expression === 'tongue') {
                // Normal eyes with tongue out
                ctx.fillRect(centerX - eyeSpacing / 2 - eyeWidth / 2, centerY, eyeWidth, eyeHeight);
                ctx.fillRect(centerX + eyeSpacing / 2 - eyeWidth / 2, centerY, eyeWidth, eyeHeight);
            } else {
                // Normal eyes
                ctx.fillRect(centerX - eyeSpacing / 2 - eyeWidth / 2, centerY, eyeWidth, eyeHeight);
                ctx.fillRect(centerX + eyeSpacing / 2 - eyeWidth / 2, centerY, eyeWidth, eyeHeight);
            }
        }
    }

    drawMouth(ctx, centerX, centerY, headSize) {
        if (this.expression === 'happy') {
            // Smile
            ctx.fillStyle = '#cc8866';
            ctx.fillRect(centerX - 3, centerY + 2, 6, 3);
            ctx.fillStyle = '#cc8866';
            ctx.fillRect(centerX - 2, centerY + 3, 4, 1);
        } else if (this.expression === 'surprised') {
            // Open mouth
            ctx.fillStyle = '#000';
            ctx.fillRect(centerX - 3, centerY + 3, 6, 4);
            ctx.fillStyle = '#ffdbac';
            ctx.fillRect(centerX - 2, centerY + 4, 4, 2);
        } else if (this.expression === 'angry') {
            // Frown
            ctx.fillStyle = '#000';
            ctx.fillRect(centerX - 4, centerY + 6, 8, 1);
        } else if (this.expression === 'tongue') {
            // Smile with tongue
            ctx.fillStyle = '#cc8866';
            ctx.fillRect(centerX - 3, centerY + 2, 6, 2);
            ctx.fillStyle = '#cc8866';
            ctx.fillRect(centerX - 2, centerY + 3, 4, 1);
            ctx.fillStyle = '#ff6666';
            ctx.fillRect(centerX - 1, centerY + 4, 2, 2);
        } else {
            // Neutral
            ctx.fillStyle = '#000';
            ctx.fillRect(centerX - 2, centerY + 4, 4, 1);
        }

        if (this.talking) {
            // Open mouth for talking
            ctx.fillStyle = '#000';
            ctx.fillRect(centerX - 3, centerY + 3, 6, 4);
            ctx.fillStyle = '#cc8866';
            ctx.fillRect(centerX - 2, centerY + 4, 4, 2);
        }
    }

    drawAccessory(ctx, centerX, centerY, headSize) {
        ctx.fillStyle = '#333';
        
        if (this.accessory === 'glasses') {
            // Draw glasses
            ctx.fillRect(centerX - 7, centerY - 2, 6, 5);
            ctx.fillRect(centerX + 1, centerY - 2, 6, 5);
            ctx.fillRect(centerX - 1, centerY - 1, 2, 1);
        } else if (this.accessory === 'hat') {
            // Draw hat
            ctx.fillStyle = '#8b4513';
            ctx.fillRect(centerX - 8, centerY - 10, 16, 3); // Brim
            ctx.fillRect(centerX - 5, centerY - 16, 10, 6); // Top
        } else if (this.accessory === 'bow') {
            // Draw bow
            ctx.fillStyle = '#ff69b4';
            ctx.fillRect(centerX - 6, centerY - 10, 4, 8); // Bow center
            ctx.fillRect(centerX - 8, centerY - 8, 2, 4); // Left bow
            ctx.fillRect(centerX + 6, centerY - 8, 2, 4); // Right bow
            ctx.fillRect(centerX - 2, centerY - 12, 4, 2); // Bow top
        } else if (this.accessory === 'mask') {
            // Draw mask
            ctx.fillStyle = '#000';
            ctx.fillRect(centerX - 6, centerY - 4, 12, 4); // Mask base
            ctx.fillRect(centerX - 1, centerY - 4, 2, 5); // Nose bridge
        }
    }

    getExpressionOffset() {
        switch (this.expression) {
            case 'happy': return 1;
            case 'surprised': return -1;
            case 'angry': return -1;
            default: return 0;
        }
    }

    drawSpeechBubble(ctx, centerX, centerY) {
        const padding = 8;
        const arrowSize = 8;
        
        // Measure text
        ctx.font = '12px monospace';
        const textWidth = ctx.measureText(this.lastMessage).width;
        const textHeight = 16;
        
        // Calculate bubble size
        const bubbleWidth = textWidth + padding * 2;
        const bubbleHeight = textHeight + padding * 2;
        const bubbleX = centerX - bubbleWidth / 2;
        const bubbleY = centerY - bubbleHeight - 10;
        
        // Draw bubble
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        
        // Bubble body
        ctx.beginPath();
        ctx.roundRect(bubbleX, bubbleY, bubbleWidth, bubbleHeight, 8);
        ctx.fill();
        ctx.stroke();
        
        // Arrow
        ctx.beginPath();
        ctx.moveTo(centerX, bubbleY + bubbleHeight);
        ctx.lineTo(centerX - arrowSize, bubbleY + bubbleHeight + arrowSize);
        ctx.lineTo(centerX + arrowSize, bubbleY + bubbleHeight + arrowSize);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Draw text
        ctx.fillStyle = '#000';
        ctx.textAlign = 'center';
        ctx.fillText(this.lastMessage, centerX, bubbleY + padding + 12);
    }

    moveTowards(targetX, targetY) {
        this.targetX = targetX;
        this.targetY = targetY;
        this.moving = true;
    }

    say(message) {
        this.lastMessage = message;
        this.talking = true;
        this.talkTimer = 0;
        this.messageTimer = 180; // Show bubble for 3 seconds (60fps)
    }
}

// Create character canvas preview
function createCharacterPreview(name, color, accessory, expression) {
    const canvas = document.getElementById('preview-canvas');
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw character at center
    const pixelScale = 2;
    const bodyWidth = 32;
    const bodyHeight = 48;
    const headSize = 24;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2 + 10;

    ctx.save();
    ctx.scale(pixelScale, pixelScale);

    // Draw body
    ctx.fillStyle = color;
    ctx.fillRect(centerX - bodyWidth / 2, centerY - bodyHeight / 2, bodyWidth, bodyHeight);

    // Draw head
    ctx.fillStyle = '#ffdbac';
    ctx.fillRect(centerX - headSize / 2, centerY - bodyHeight / 2 - headSize, headSize, headSize);

    // Draw eyes
    const eyeWidth = 4;
    const eyeHeight = 4;
    const eyeSpacing = 6;
    const eyeY = centerY - bodyHeight / 2 - headSize + 6;
    
    ctx.fillStyle = '#000';
    if (expression === 'happy') {
        ctx.fillRect(centerX - eyeSpacing / 2 - eyeWidth / 2 + 1, eyeY + 1, eyeWidth - 2, eyeHeight - 2);
        ctx.fillRect(centerX + eyeSpacing / 2 - eyeWidth / 2 + 1, eyeY + 1, eyeWidth - 2, eyeHeight - 2);
    } else if (expression === 'surprised') {
        ctx.fillRect(centerX - eyeSpacing / 2 - eyeWidth / 2, eyeY - 1, eyeWidth, eyeHeight + 2);
        ctx.fillRect(centerX + eyeSpacing / 2 - eyeWidth / 2, eyeY - 1, eyeWidth, eyeHeight + 2);
    } else {
        ctx.fillRect(centerX - eyeSpacing / 2 - eyeWidth / 2, eyeY, eyeWidth, eyeHeight);
        ctx.fillRect(centerX + eyeSpacing / 2 - eyeWidth / 2, eyeY, eyeWidth, eyeHeight);
    }

    // Draw mouth
    const mouthY = centerY - bodyHeight / 2 - headSize + 14;
    if (expression === 'happy') {
        ctx.fillStyle = '#cc8866';
        ctx.fillRect(centerX - 3, mouthY + 2, 6, 3);
    } else if (expression === 'surprised') {
        ctx.fillStyle = '#000';
        ctx.fillRect(centerX - 3, mouthY + 3, 6, 4);
    } else if (expression === 'angry') {
        ctx.fillStyle = '#000';
        ctx.fillRect(centerX - 4, mouthY + 6, 8, 1);
    } else if (expression === 'tongue') {
        ctx.fillStyle = '#cc8866';
        ctx.fillRect(centerX - 3, mouthY + 2, 6, 2);
        ctx.fillStyle = '#ff6666';
        ctx.fillRect(centerX - 1, mouthY + 4, 2, 2);
    } else {
        ctx.fillStyle = '#000';
        ctx.fillRect(centerX - 2, mouthY + 4, 4, 1);
    }

    // Draw accessory
    ctx.fillStyle = '#333';
    if (accessory === 'glasses') {
        ctx.fillRect(centerX - 7, eyeY - 2, 6, 5);
        ctx.fillRect(centerX + 1, eyeY - 2, 6, 5);
        ctx.fillRect(centerX - 1, eyeY - 1, 2, 1);
    } else if (accessory === 'hat') {
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(centerX - 8, eyeY - 10, 16, 3);
        ctx.fillRect(centerX - 5, eyeY - 16, 10, 6);
    } else if (accessory === 'bow') {
        ctx.fillStyle = '#ff69b4';
        ctx.fillRect(centerX - 6, eyeY - 10, 4, 8);
        ctx.fillRect(centerX - 8, eyeY - 8, 2, 4);
        ctx.fillRect(centerX + 6, eyeY - 8, 2, 4);
        ctx.fillRect(centerX - 2, eyeY - 12, 4, 2);
    } else if (accessory === 'mask') {
        ctx.fillStyle = '#000';
        ctx.fillRect(centerX - 6, mouthY - 10, 12, 4);
        ctx.fillRect(centerX - 1, mouthY - 10, 2, 5);
    }

    ctx.restore();

    // Draw name below character
    ctx.fillStyle = '#000';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(name, centerX / pixelScale, centerY / pixelScale + bodyHeight / pixelScale + 12);
}

// Generate character from localStorage or create new
function getSavedCharacter() {
    const saved = localStorage.getItem('comicChatCharacter');
    if (saved) {
        return JSON.parse(saved);
    }
    return null;
}

// Save character settings
function saveCharacter(name, color, accessory, expression) {
    const character = {
        name: name,
        color: color,
        accessory: accessory,
        expression: expression
    };
    localStorage.setItem('comicChatCharacter', JSON.stringify(character));
    return character;
}

// Initialize from saved character
function initializeCharacter() {
    const saved = getSavedCharacter();
    if (saved) {
        document.getElementById('username').value = saved.name;
        document.getElementById('body-color').value = saved.color;
        selectAccessory(saved.accessory);
        selectExpression(saved.expression);
        return saved;
    }
    return null;
}

function selectAccessory(accessory) {
    document.querySelectorAll('.accessory-btn').forEach(btn => {
        btn.classList.toggle('selected', btn.dataset.style === accessory);
    });
}

function selectExpression(expression) {
    document.querySelectorAll('.expression-btn').forEach(btn => {
        btn.classList.toggle('selected', btn.dataset.expression === expression);
    });
}
