/**
 * Comic Book Character System
 * Renders cartoon-style comic book characters on canvas
 */

class ComicCharacter {
    constructor(id, name, color, style, expression) {
        this.id = id;
        this.name = name;
        this.color = color;
        this.style = style || 'hero';
        this.expression = expression || 'neutral';
        this.x = 0;
        this.y = 0;
        this.targetX = 0;
        this.targetY = 0;
        this.width = 60;
        this.height = 80;
        this.isMoving = false;
        this.moveSpeed = 2;
        this.lastMoveTime = 0;
        this.isSpeaking = false;
        this.speechText = '';
        this.speechTimer = 0;
        this.isThinking = false;
        this.thoughtText = '';
        this.thoughtTimer = 0;
        this.blinkState = 0;
        this.blinkTime = 0;
        this.floatingText = null;
        this.floatingTimer = 0;
        
        // Style-specific properties
        this.accessory = this.getStyleAccessory(style);
        this.hasTail = this.style === 'monster' || this.style === 'alien';
        this.hasEars = this.style === 'hero' || this.style === 'monster';
        this.hasHorns = this.style === 'villain' || this.style === 'alien';
        this.hasMask = this.style === 'hero' || this.style === 'villain';
        this.hasCape = this.style === 'hero' || this.style === 'villain';
    }
    
    getStyleAccessory(style) {
        const styles = {
            hero: 'cape',
            villain: ' cape', 
            sidekick: 'bow',
            alien: 'antenna',
            monster: 'fur'
        };
        return styles[style] || 'none';
    }
    
    /**
     * Update character state
     */
    update(deltaTime) {
        // Movement
        if (this.x !== this.targetX || this.y !== this.targetY) {
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 1) {
                this.x += (dx / distance) * this.moveSpeed;
                this.y += (dy / distance) * this.moveSpeed;
                this.isMoving = true;
            } else {
                this.x = this.targetX;
                this.y = this.targetY;
                this.isMoving = false;
            }
        }
        
        // Blinking
        this.blinkTime += deltaTime;
        if (this.blinkTime > 3000 + Math.random() * 3000) { // Random blink every 3-6 seconds
            this.blinkState = 1; // Closing
        }
        if (this.blinkState > 0) {
            this.blinkState += deltaTime;
            if (this.blinkState > 200) { // Blink duration
                this.blinkState = 0; // Open
            }
        }
        
        // Speech bubble timer
        if (this.isSpeaking) {
            this.speechTimer += deltaTime;
            if (this.speechTimer > 3000) { // Show speech for 3 seconds
                this.isSpeaking = false;
                this.speechText = '';
            }
        }
        
        // Thought bubble timer
        if (this.isThinking) {
            this.thoughtTimer += deltaTime;
            if (this.thoughtTimer > 4000) {
                this.isThinking = false;
                this.thoughtText = '';
            }
        }
        
        // Floating text timer
        if (this.floatingText) {
            this.floatingTimer += deltaTime;
            this.floatingText.y -= 0.5; // Float up
            
            if (this.floatingTimer > 2000) {
                this.floatingText = null;
            }
        }
    }
    
    /**
     * Move character to position
     */
    moveTo(x, y) {
        this.targetX = x;
        this.targetY = y;
    }
    
    /**
     * Make character speak
     */
    speak(text) {
        this.isSpeaking = true;
        this.speechText = text;
        this.speechTimer = 0;
    }
    
    /**
     * Make character think
     */
    think(text) {
        this.isThinking = true;
        this.thoughtText = text;
        this.thoughtTimer = 0;
    }
    
    /**
     * Show floating text effect
     */
    showFloatingText(text, color) {
        this.floatingText = {
            text: text,
            x: this.x,
            y: this.y - 30,
            color: color,
            life: 0
        };
    }
    
    /**
     * Draw the character on canvas
     */
    draw(ctx) {
        const centerX = this.x;
        const centerY = this.y;
        
        // Store character bounds for collision detection
        this.bounds = {
            x: centerX - 30,
            y: centerY - 40,
            width: 60,
            height: 80
        };
        
        // Draw tail if applicable
        if (this.hasTail) {
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(Math.sin(Date.now() / 200) * 0.3);
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.ellipse(0, 40, 8, 20, Math.PI / 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
        
        // Draw ears if applicable
        if (this.hasEars) {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(centerX - 25, centerY - 30, 12, 0, Math.PI * 2);
            ctx.arc(centerX + 25, centerY - 30, 12, 0, Math.PI * 2);
            ctx.fill();
            
            // Inner ears
            ctx.fillStyle = '#f0d0c0';
            ctx.beginPath();
            ctx.arc(centerX - 25, centerY - 30, 7, 0, Math.PI * 2);
            ctx.arc(centerX + 25, centerY - 30, 7, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Draw horns if applicable
        if (this.hasHorns) {
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.moveTo(centerX - 20, centerY - 35);
            ctx.lineTo(centerX - 35, centerY - 60);
            ctx.lineTo(centerX - 25, centerY - 45);
            ctx.fill();
            
            ctx.beginPath();
            ctx.moveTo(centerX + 20, centerY - 35);
            ctx.lineTo(centerX + 35, centerY - 60);
            ctx.lineTo(centerX + 25, centerY - 45);
            ctx.fill();
        }
        
        // Draw body
        ctx.fillStyle = this.color;
        ctx.beginPath();
        
        // Different body shapes based on style
        if (this.style === 'hero') {
            // Hero: rounded top, wider bottom
            ctx.arc(centerX, centerY - 30, 30, Math.PI, 0);
            ctx.lineTo(centerX + 30, centerY + 30);
            ctx.lineTo(centerX - 30, centerY + 30);
            ctx.closePath();
        } else if (this.style === 'villain') {
            // Villain: pointier, sharper angles
            ctx.moveTo(centerX - 30, centerY - 20);
            ctx.lineTo(centerX - 35, centerY + 30);
            ctx.lineTo(centerX, centerY + 30);
            ctx.lineTo(centerX + 35, centerY + 30);
            ctx.lineTo(centerX + 30, centerY - 20);
            ctx.quadraticCurveTo(centerX, centerY + 40, centerX - 30, centerY - 20);
        } else if (this.style === 'alien') {
            // Alien: head larger, oval body
            ctx.ellipse(centerX, centerY - 20, 35, 25, 0, Math.PI, 0);
            ctx.lineTo(centerX + 30, centerY + 20);
            ctx.lineTo(centerX - 30, centerY + 20);
            ctx.closePath();
        } else if (this.style === 'monster') {
            // Monster: rough, irregular shape
            ctx.moveTo(centerX - 25, centerY - 20);
            ctx.lineTo(centerX - 35, centerY - 15);
            ctx.lineTo(centerX - 40, centerY + 10);
            ctx.lineTo(centerX - 30, centerY + 30);
            ctx.lineTo(centerX, centerY + 30);
            ctx.lineTo(centerX + 30, centerY + 30);
            ctx.lineTo(centerX + 40, centerY + 10);
            ctx.lineTo(centerX + 35, centerY - 15);
            ctx.lineTo(centerX + 25, centerY - 20);
            ctx.quadraticCurveTo(centerX, centerY + 35, centerX - 25, centerY - 20);
        } else {
            // Default/Sidekick: rounded rectangle
            ctx.ellipse(centerX, centerY, 25, 35, 0, 0, Math.PI * 2);
        }
        ctx.fill();
        
        // Draw mask if applicable
        if (this.hasMask) {
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.ellipse(centerX, centerY - 35, 22, 12, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Draw cape if applicable
        if (this.hasCape && this.isMoving) {
            ctx.fillStyle = this.style === 'hero' ? '#ff4757' : '#4a4a4a';
            ctx.beginPath();
            ctx.moveTo(centerX - 20, centerY - 10);
            ctx.lineTo(centerX + 20, centerY - 10);
            ctx.lineTo(centerX + 35, centerY + 50 + Math.sin(Date.now() / 100) * 10);
            ctx.lineTo(centerX, centerY + 40);
            ctx.lineTo(centerX - 35, centerY + 50 + Math.sin(Date.now() / 100) * 10);
            ctx.closePath();
            ctx.fill();
            
            // Cape borders
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 3;
            ctx.stroke();
        }
        
        // Draw head
        ctx.fillStyle = '#f0d0c0'; // Skin tone
        ctx.beginPath();
        ctx.ellipse(centerX, centerY - 35, 28, 32, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw head outline
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // Draw hair - different styles based on character
        this.drawHair(ctx, centerX, centerY);
        
        // Draw accessories
        this.drawAccessories(ctx, centerX, centerY);
        
        // Draw eyes (position varies by blink state)
        this.drawEyes(ctx, centerX, centerY);
        
        // Draw mouth (expression dependent)
        this.drawMouth(ctx, centerX, centerY);
        
        // Draw speech bubble if speaking
        if (this.isSpeaking && this.speechText) {
            this.drawSpeechBubble(ctx, centerX, centerY);
        }
        
        // Draw thought bubble if thinking
        if (this.isThinking && this.thoughtText) {
            this.drawThoughtBubble(ctx, centerX, centerY);
        }
        
        // Draw floating text if active
        if (this.floatingText) {
            ctx.fillStyle = this.floatingText.color;
            ctx.font = 'bold 20px "Comic Neue", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(this.floatingText.text, this.floatingText.x, this.floatingText.y);
        }
        
        // Draw name tag
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        const nameWidth = ctx.measureText(this.name).width + 20;
        const nameX = centerX - nameWidth / 2;
        const nameY = centerY + 45;
        
        // Name tag background
        ctx.fillRect(nameX - 5, nameY - 15, nameWidth, 20);
        ctx.strokeRect(nameX - 5, nameY - 15, nameWidth, 20);
        
        // Name text
        ctx.fillStyle = '#000';
        ctx.font = 'bold 12px "Comic Neue", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(this.name, centerX, nameY + 3);
    }
    
    drawAccessories(ctx, centerX, centerY) {
        // Draw bow accessory
        if (this.accessory === 'bow') {
            // Sidekick bow
            ctx.fillStyle = '#ff6b81';
            ctx.beginPath();
            ctx.ellipse(centerX - 28, centerY - 15, 10, 5, -Math.PI / 4, 0, Math.PI * 2);
            ctx.ellipse(centerX + 28, centerY - 15, 10, 5, Math.PI / 4, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#ff4757';
            ctx.beginPath();
            ctx.arc(centerX, centerY - 20, 8, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Draw antenna accessory
        if (this.accessory === 'antenna') {
            // Alien antenna
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(centerX - 15, centerY - 55);
            ctx.lineTo(centerX - 25, centerY - 75);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(centerX + 15, centerY - 55);
            ctx.lineTo(centerX + 25, centerY - 75);
            ctx.stroke();
            
            ctx.fillStyle = '#ff0000';
            ctx.beginPath();
            ctx.arc(centerX - 25, centerY - 75, 5, 0, Math.PI * 2);
            ctx.arc(centerX + 25, centerY - 75, 5, 0, Math.PI * 2);
            ctx.fill();
            
            // Antenna glow
            ctx.fillStyle = '#ff6b81';
            ctx.globalAlpha = 0.6;
            ctx.beginPath();
            ctx.arc(centerX - 25, centerY - 75, 8, 0, Math.PI * 2);
            ctx.arc(centerX + 25, centerY - 75, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1.0;
        }
        
        // Draw cape for hero/villain
        if (this.hasCape) {
            // Draw static cape when not moving
            if (!this.isMoving) {
                ctx.fillStyle = this.style === 'hero' ? '#ff4757' : '#4a4a4a';
                ctx.beginPath();
                ctx.moveTo(centerX - 20, centerY - 10);
                ctx.lineTo(centerX + 20, centerY - 10);
                ctx.lineTo(centerX + 35, centerY + 40);
                ctx.lineTo(centerX, centerY + 50);
                ctx.lineTo(centerX - 35, centerY + 40);
                ctx.closePath();
                ctx.fill();
                
                // Cape borders
                ctx.strokeStyle = '#000';
                ctx.lineWidth = 3;
                ctx.stroke();
            }
        }
    }
    
    drawHair(ctx, centerX, centerY) {
        // Draw hair with different styles based on character
        ctx.fillStyle = this.style === 'hero' ? '#4a4a4a' : 
                        this.style === 'villain' ? '#1a1a1a' : 
                        this.style === 'alien' ? '#00ff00' : 
                        this.style === 'monster' ? '#8b4513' : '#ff6b81';
        
        const hairStyles = ['spiky', 'bowl', 'flowing', 'messy', 'bob'];
        const hairStyle = hairStyles[Math.floor(Math.random() * hairStyles.length)];
        
        // Add random variation to hair shape
        const randomOffset = Math.sin(Date.now() / 300) * 3;
        
        switch (hairStyle) {
            case 'spiky':
                // Spiky hair
                ctx.beginPath();
                for (let i = 0; i < 8; i++) {
                    const angle = (Math.PI * i) / 7 + Math.PI;
                    const x = centerX + Math.cos(angle) * 30;
                    const y = centerY - 35 + Math.sin(angle) * 15;
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                for (let i = 0; i < 8; i++) {
                    const angle = (Math.PI * i) / 7;
                    const spikeHeight = 20 + Math.sin(Date.now() / 400 + i) * 5;
                    ctx.lineTo(centerX + Math.cos(angle) * 28, centerY - 55 - spikeHeight);
                }
                ctx.closePath();
                ctx.fill();
                break;
                
            case 'bowl':
                // Bowl cut
                ctx.beginPath();
                ctx.arc(centerX, centerY - 45, 32, Math.PI, 0);
                ctx.lineTo(centerX + 32, centerY - 35);
                ctx.lineTo(centerX - 32, centerY - 35);
                ctx.closePath();
                ctx.fill();
                // Side bangs
                ctx.beginPath();
                ctx.arc(centerX - 30, centerY - 55, 8, Math.PI, 0);
                ctx.arc(centerX + 30, centerY - 55, 8, Math.PI, 0);
                ctx.fill();
                break;
                
            case 'flowing':
                // Long flowing hair
                ctx.beginPath();
                ctx.moveTo(centerX - 30, centerY - 55);
                ctx.quadraticCurveTo(centerX - 40, centerY - 40, centerX - 35, centerY - 25);
                ctx.lineTo(centerX + 35, centerY - 25);
                ctx.quadraticCurveTo(centerX + 40, centerY - 40, centerX + 30, centerY - 55);
                ctx.quadraticCurveTo(centerX + 45, centerY - 55, centerX + 45, centerY - 30);
                ctx.quadraticCurveTo(centerX, centerY + 20, centerX - 45, centerY - 30);
                ctx.quadraticCurveTo(centerX - 45, centerY - 55, centerX - 30, centerY - 55);
                ctx.fill();
                break;
                
            case 'messy':
                // Messy hair with random spikes
                for (let i = 0; i < 12; i++) {
                    const angle = (Math.PI * i) / 6 + randomOffset;
                    const length = 15 + Math.random() * 15;
                    ctx.beginPath();
                    ctx.moveTo(centerX, centerY - 55);
                    ctx.lineTo(centerX + Math.cos(angle) * 25, centerY - 70 - length);
                    ctx.lineWidth = 4 + Math.random() * 4;
                    ctx.strokeStyle = ctx.fillStyle;
                    ctx.stroke();
                }
                break;
                
            case 'bob':
                // Short bob cut
                ctx.beginPath();
                ctx.moveTo(centerX - 30, centerY - 55);
                ctx.lineTo(centerX - 35, centerY - 35);
                ctx.lineTo(centerX + 35, centerY - 35);
                ctx.lineTo(centerX + 30, centerY - 55);
                ctx.quadraticCurveTo(centerX, centerY - 70, centerX - 30, centerY - 55);
                ctx.fill();
                // Sidebangs
                ctx.beginPath();
                ctx.moveTo(centerX - 35, centerY - 40);
                ctx.lineTo(centerX - 38, centerY - 25);
                ctx.lineTo(centerX + 38, centerY - 25);
                ctx.lineTo(centerX + 35, centerY - 40);
                ctx.fill();
                break;
        }
    }
    
    drawEyes(ctx, centerX, centerY) {
        ctx.fillStyle = '#000';
        
        if (this.blinkState > 0) {
            // Eyes closed
            const blinkY = centerY - 38;
            const eyeOffset = 12;
            
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(centerX - eyeOffset - 8, blinkY);
            ctx.lineTo(centerX - eyeOffset + 8, blinkY);
            ctx.moveTo(centerX + eyeOffset - 8, blinkY);
            ctx.lineTo(centerX + eyeOffset + 8, blinkY);
            ctx.stroke();
        } else {
            // Eyes open
            const eyeY = centerY - 38;
            const eyeOffset = 12;
            
            // Dynamic eye shapes based on expression
            let eyeHeight = 8;
            let eyeWidth = 6;
            
            switch (this.expression) {
                case 'shocked':
                    eyeHeight = 12;
                    eyeWidth = 8;
                    break;
                case 'angry':
                    eyeHeight = 5;
                    eyeWidth = 7;
                    break;
                case 'love':
                    eyeHeight = 10;
                    eyeWidth = 5;
                    break;
                default:
                    eyeHeight = 8;
                    eyeWidth = 6;
            }
            
            // Draw left eye
            ctx.beginPath();
            ctx.ellipse(centerX - eyeOffset, eyeY, eyeWidth, eyeHeight, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw right eye
            ctx.beginPath();
            ctx.ellipse(centerX + eyeOffset, eyeY, eyeWidth, eyeHeight, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw pupils (look at target)
            const pupilOffset = 3;
            const targetX = this.targetX;
            const targetY = this.targetY;
            const angle = Math.atan2(targetY - centerY, targetX - centerX);
            const dx = Math.cos(angle) * pupilOffset;
            const dy = Math.sin(angle) * pupilOffset;
            
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(centerX - eyeOffset + dx, eyeY + dy, 2, 0, Math.PI * 2);
            ctx.arc(centerX + eyeOffset + dx, eyeY + dy, 2, 0, Math.PI * 2);
            ctx.fill();
            
            // Add expression eyebrows
            this.drawEyebrows(ctx, centerX, centerY);
        }
    }
    
    drawEyebrows(ctx, centerX, centerY) {
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        
        const browY = centerY - 48;
        const browOffset = 12;
        
        switch (this.expression) {
            case 'happy':
                // Upward curving eyebrows
                ctx.beginPath();
                ctx.moveTo(centerX - browOffset - 10, browY);
                ctx.quadraticCurveTo(centerX - browOffset, browY - 8, centerX - browOffset + 10, browY);
                ctx.moveTo(centerX + browOffset - 10, browY);
                ctx.quadraticCurveTo(centerX + browOffset, browY - 8, centerX + browOffset + 10, browY);
                ctx.stroke();
                break;
                
            case 'angry':
                // Angled inward eyebrows
                ctx.beginPath();
                ctx.moveTo(centerX - browOffset - 10, browY - 5);
                ctx.lineTo(centerX - browOffset + 5, browY + 8);
                ctx.moveTo(centerX + browOffset + 10, browY - 5);
                ctx.lineTo(centerX + browOffset - 5, browY + 8);
                ctx.stroke();
                break;
                
            case 'shocked':
                // Raised eyebrows
                ctx.beginPath();
                ctx.moveTo(centerX - browOffset - 10, browY - 10);
                ctx.lineTo(centerX - browOffset + 10, browY - 10);
                ctx.moveTo(centerX + browOffset - 10, browY - 10);
                ctx.lineTo(centerX + browOffset + 10, browY - 10);
                ctx.stroke();
                break;
                
            case 'love':
                // Soft arched eyebrows
                ctx.beginPath();
                ctx.moveTo(centerX - browOffset - 10, browY);
                ctx.quadraticCurveTo(centerX - browOffset, browY - 5, centerX - browOffset + 10, browY);
                ctx.moveTo(centerX + browOffset - 10, browY);
                ctx.quadraticCurveTo(centerX + browOffset, browY - 5, centerX + browOffset + 10, browY);
                ctx.stroke();
                break;
                
            default:
                // Neutral - slightly angled
                ctx.beginPath();
                ctx.moveTo(centerX - browOffset - 12, browY);
                ctx.lineTo(centerX - browOffset + 8, browY - 2);
                ctx.moveTo(centerX + browOffset + 12, browY);
                ctx.lineTo(centerX + browOffset - 8, browY - 2);
                ctx.stroke();
        }
    }
    
    drawMouth(ctx, centerX, centerY) {
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        ctx.fillStyle = '#ffcccc';
        
        const mouthY = centerY - 15;
        
        switch (this.expression) {
            case 'happy':
                // Happy smile
                ctx.beginPath();
                ctx.arc(centerX, mouthY + 5, 10, 0, Math.PI, false);
                ctx.stroke();
                break;
                
            case 'shocked':
                // Open mouth
                ctx.beginPath();
                ctx.ellipse(centerX, mouthY + 5, 5, 8, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                break;
                
            case 'angry':
                // Angry scowl (downward)
                ctx.beginPath();
                ctx.arc(centerX, mouthY + 5, 10, Math.PI, 0, false);
                ctx.stroke();
                break;
                
            case 'love':
                // Heart-shaped mouth
                ctx.fillStyle = '#ff6b81';
                ctx.beginPath();
                const heartSize = 5;
                const heartX = centerX;
                const heartY = mouthY + 5;
                
                ctx.moveTo(heartX, heartY + heartSize / 2);
                ctx.bezierCurveTo(
                    heartX, heartY, heartX - heartSize, heartY,
                    heartX - heartSize, heartY - heartSize / 2
                );
                ctx.bezierCurveTo(
                    heartX - heartSize, heartY - heartSize * 1.5,
                    heartX, heartY - heartSize * 1.5,
                    heartX, heartY - heartSize * 2
                );
                ctx.bezierCurveTo(
                    heartX, heartY - heartSize * 1.5,
                    heartX + heartSize, heartY - heartSize * 1.5,
                    heartX + heartSize, heartY - heartSize / 2
                );
                ctx.bezierCurveTo(
                    heartX + heartSize, heartY, heartX, heartY,
                    heartX, heartY + heartSize / 2
                );
                ctx.fill();
                break;
                
            default: // neutral
                // Small neutral mouth
                ctx.beginPath();
                ctx.moveTo(centerX - 5, mouthY);
                ctx.lineTo(centerX + 5, mouthY);
                ctx.stroke();
                break;
                
            case 'laugh':
                // Laughing mouth
                ctx.fillStyle = '#ffcccc';
                ctx.beginPath();
                ctx.arc(centerX, mouthY + 8, 12, 0, Math.PI, false);
                ctx.fill();
                ctx.stroke();
                // Tongue
                ctx.fillStyle = '#ff6b81';
                ctx.beginPath();
                ctx.ellipse(centerX, mouthY + 20, 3, 6, 0, 0, Math.PI * 2);
                ctx.fill();
                break;
                
            case 'sad':
                // Sad frown
                ctx.beginPath();
                ctx.arc(centerX, mouthY + 8, 10, Math.PI, 0, false);
                ctx.stroke();
                // Tears
                ctx.fillStyle = '#00aaff';
                ctx.beginPath();
                ctx.arc(centerX - 8, mouthY - 5, 2, 0, Math.PI * 2);
                ctx.arc(centerX + 8, mouthY - 5, 2, 0, Math.PI * 2);
                ctx.fill();
                break;
        }
    }
    
    drawSpeechBubble(ctx, centerX, centerY) {
        const bubbleWidth = Math.max(120, this.speechText.length * 12);
        const bubbleHeight = 60;
        const bubbleX = centerX - bubbleWidth / 2;
        const bubbleY = centerY - 110;
        
        // Bubble background
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        
        ctx.beginPath();
        ctx.roundRect(bubbleX, bubbleY, bubbleWidth, bubbleHeight, 15);
        ctx.fill();
        ctx.stroke();
        
        // Speech bubble tail
        ctx.beginPath();
        ctx.moveTo(centerX - 15, bubbleY + bubbleHeight);
        ctx.lineTo(centerX + 15, bubbleY + bubbleHeight);
        ctx.lineTo(centerX, bubbleY + bubbleHeight + 20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // Text
        ctx.fillStyle = '#000';
        ctx.font = 'bold 14px "Comic Neue", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Wrap text if needed
        const words = this.speechText.split(' ');
        let line = '';
        let y = bubbleY + bubbleHeight / 2;
        
        for (const word of words) {
            const testLine = line + word + ' ';
            const testWidth = ctx.measureText(testLine).width;
            if (testWidth > bubbleWidth - 20 && line !== '') {
                ctx.fillText(line, centerX, y);
                line = word + ' ';
                y += 18;
            } else {
                line = testLine;
            }
        }
        if (line) {
            ctx.fillText(line, centerX, y);
        }
    }
    
    drawThoughtBubble(ctx, centerX, centerY) {
        const bubbleWidth = Math.max(100, this.thoughtText.length * 10);
        const bubbleHeight = 50;
        const bubbleX = centerX - bubbleWidth / 2;
        const bubbleY = centerY - 130;
        
        // Thought bubble (cloud-like)
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 3;
        
        ctx.beginPath();
        // Main bubble part
        ctx.ellipse(centerX, bubbleY + 15, 40, 25, 0, 0, Math.PI * 2);
        // Smaller bubble parts
        ctx.ellipse(centerX - 30, bubbleY + 10, 20, 15, 0, 0, Math.PI * 2);
        ctx.ellipse(centerX - 15, bubbleY, 15, 10, 0, 0, Math.PI * 2);
        ctx.ellipse(centerX + 25, bubbleY + 5, 18, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Thought bubble tail
        ctx.beginPath();
        ctx.moveTo(centerX - 30, bubbleY + 35);
        ctx.lineTo(centerX - 25, bubbleY + 40);
        ctx.lineTo(centerX - 20, bubbleY + 30);
        ctx.fill();
        ctx.stroke();
        
        // Text
        ctx.fillStyle = '#000';
        ctx.font = 'italic 12px "Comic Neue", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.thoughtText, centerX - 15, bubbleY + 15);
    }
    
    /**
     * Check if point is inside character bounds
     */
    contains(x, y) {
        return x >= this.bounds.x && x <= this.bounds.x + this.bounds.width &&
               y >= this.bounds.y && y <= this.bounds.y + this.bounds.height;
    }
    
    /**
     * Serialize character data
     */
    serialize() {
        return {
            id: this.id,
            name: this.name,
            color: this.color,
            style: this.style,
            expression: this.expression,
            x: this.x,
            y: this.y,
            targetX: this.targetX,
            targetY: this.targetY,
            isMoving: this.isMoving,
            isSpeaking: this.isSpeaking,
            speechText: this.speechText
        };
    }
    
    /**
     * Create character from serialized data
     */
    static deserialize(data) {
        const char = new ComicCharacter(
            data.id,
            data.name,
            data.color,
            data.style,
            data.expression
        );
        char.x = data.x;
        char.y = data.y;
        char.targetX = data.targetX;
        char.targetY = data.targetY;
        char.isMoving = data.isMoving || false;
        char.isSpeaking = data.isSpeaking || false;
        char.speechText = data.speechText || '';
        return char;
    }
}
